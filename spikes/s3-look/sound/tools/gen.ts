// S3 sound packages generator. Strictly serial: at most ONE ElevenLabs request in flight (the account's 3-concurrent
// limit is shared with other agents). Idempotent: an existing output (or sfx cache entry) is never re-requested.
// Key only via core readCredential (never printed).
//
// Usage (from anywhere):
//   bun sound/tools/gen.ts bed <n>     ElevenLabs Music -> <n>/bed.mp3 (+ bed.prompt.json)
//   bun sound/tools/gen.ts sfx <n>     <n>/sfx.yaml -> core prepareSfx (concurrency 1) -> <n>/cache/sfx/<key>.wav + .json
//   bun sound/tools/gen.ts sting <n>   sound generation (1.0 s) -> cache, then trimmed -> <n>/sting.wav (+ sting.prompt.json)
//   bun sound/tools/gen.ts all         every step above for 1..3, in order
import { existsSync } from "node:fs";
import { rename, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { readCredential } from "../../../../../../core/src/credentials.ts";
import { probeDuration, run } from "../../../../../../core/src/audio/probe.ts";
import { getSfxProvider } from "../../../../../../core/src/sfx/elevenlabs.ts";
import { generateSfxCached, prepareSfx, SFX_MODEL } from "../../../../../../core/src/sfx/generate.ts";
import { loadSfxLibrary } from "../../../../../../core/src/sfx/library.ts";
import type { SfxEvent } from "../../../../../../core/src/sfx/types.ts";
import { BED_SECONDS, MOODS, PACKAGES, STING_INFLUENCE, STING_REQUEST_SECONDS, type Pkg } from "./prompts.ts";

const ROOT = resolve(import.meta.dir, "..");
const pkgDir = (n: Pkg) => join(ROOT, n);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (...a: unknown[]) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function genBed(n: Pkg): Promise<void> {
  const out = join(pkgDir(n), "bed.mp3");
  if (existsSync(out)) return log(`bed ${n}: exists, skip`);
  const { apiKey } = readCredential("elevenlabs");
  const req = MOODS[n].requestSeconds;
  const body = { prompt: MOODS[n].bed, music_length_ms: req * 1000, model_id: "music_v1", force_instrumental: true };
  for (let attempt = 0; ; attempt++) {
    const t0 = performance.now();
    let res: Response;
    try {
      res = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", {
        method: "POST", headers: { "xi-api-key": apiKey, "content-type": "application/json" }, body: JSON.stringify(body),
      });
    } catch (e) {
      if (attempt >= 3) throw e;
      log(`bed ${n}: network error (${e instanceof Error ? e.message : e}), retry`);
      await sleep(10_000 * (attempt + 1));
      continue;
    }
    const buf = new Uint8Array(await res.arrayBuffer());
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    log(`bed ${n}: HTTP ${res.status} ${res.headers.get("content-type")} ${buf.length} bytes in ${secs}s`);
    if (res.status === 429 || res.status >= 500) {
      if (attempt >= 4) throw new Error(`bed ${n}: gave up after HTTP ${res.status}`);
      const ra = Number(res.headers.get("retry-after"));
      await sleep(Number.isFinite(ra) && ra > 0 ? Math.min(ra, 60) * 1000 : 15_000 * (attempt + 1));
      continue;
    }
    if (!res.ok || !/audio|mpeg/.test(res.headers.get("content-type") ?? "")) {
      // error bodies never contain the key; cap the length anyway
      throw new Error(`bed ${n}: HTTP ${res.status}: ${new TextDecoder().decode(buf).slice(0, 400).replaceAll(apiKey, "***")}`);
    }
    const tmp = `${out}.tmp.mp3`;
    await Bun.write(tmp, buf);
    const rawDur = await probeDuration(tmp); // throws if ffprobe cannot decode it
    let cut: string | undefined;
    if (req > BED_SECONDS) {
      // keep the raw take; bed.mp3 = its first BED_SECONDS (the model's ending is cut off), 50 ms fade-out against a click
      const raw = join(pkgDir(n), "bed.raw.mp3");
      await rename(tmp, raw);
      cut = `atrim=end=${BED_SECONDS},afade=t=out:st=${BED_SECONDS - 0.05}:d=0.05`;
      await run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", cut, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "44100", tmp]);
    }
    const dur = await probeDuration(tmp);
    await rename(tmp, out);
    await Bun.write(join(pkgDir(n), "bed.prompt.json"), JSON.stringify(
      { ...body, outputFormat: "mp3_44100_192", provider: "elevenlabs music_v1", generatedAt: new Date().toISOString(),
        rawDuration: rawDur, ...(cut ? { raw: "bed.raw.mp3", cut } : {}), probedDuration: dur }, null, 2));
    return log(`bed ${n}: wrote ${out} (${dur.toFixed(2)} s, raw ${rawDur.toFixed(2)} s)`);
  }
}

async function genSfx(n: Pkg): Promise<void> {
  const libraryPath = join(pkgDir(n), "sfx.yaml");
  const library = loadSfxLibrary(libraryPath); // validates the library in full
  const events: SfxEvent[] = Object.keys(library).map((id, i) => ({ id: `probe.sfx[${i}]`, sound: id, t: 0, gainDb: 0 }));
  const files = await prepareSfx({ libraryPath, library, busGainDb: -8 }, events, join(pkgDir(n), "cache", "sfx"), getSfxProvider(), { concurrency: 1 });
  for (const [id, a] of files) log(`sfx ${n}/${id}: ${a.path.split("/").at(-1)} peak ${a.peakDb} dBFS`);
}

async function genSting(n: Pkg): Promise<void> {
  const out = join(pkgDir(n), "sting.wav");
  if (existsSync(out)) return log(`sting ${n}: exists, skip`);
  const req = { model: SFX_MODEL, prompt: MOODS[n].sting, duration: STING_REQUEST_SECONDS, influence: STING_INFLUENCE };
  const raw = await generateSfxCached(getSfxProvider(), req, join(pkgDir(n), "cache", "sfx"), {});
  // Brand mark, not an intro: drop leading silence, hard cap at 1.000 s, 80 ms fade-out so the cut never clicks.
  const tmp = `${out}.tmp.wav`;
  try {
    await run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
      "silenceremove=start_periods=1:start_threshold=-50dB,atrim=end=1.0,afade=t=out:st=0.92:d=0.08",
      "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", tmp]);
    const dur = await probeDuration(tmp);
    if (!(dur <= 1.0005)) throw new Error(`sting ${n}: ${dur} s after trim`);
    await rename(tmp, out);
    await Bun.write(join(pkgDir(n), "sting.prompt.json"), JSON.stringify(
      { ...req, provider: "elevenlabs sound generation", rawCache: raw.slice(ROOT.length + 1), trim: "silenceremove -50dB start, atrim end=1.0, afade out 0.92+0.08", generatedAt: new Date().toISOString(), duration: dur }, null, 2));
    log(`sting ${n}: wrote ${out} (${dur.toFixed(3)} s; raw ${(await probeDuration(raw)).toFixed(3)} s)`);
  } finally {
    await rm(tmp, { force: true });
  }
}

const [step, arg] = process.argv.slice(2);
const pkgs = (arg ? [arg] : [...PACKAGES]) as Pkg[];
if (!pkgs.every((p) => (PACKAGES as readonly string[]).includes(p))) throw new Error(`unknown package ${arg}`);
if (step === "bed") for (const p of pkgs) await genBed(p);
else if (step === "sfx") for (const p of pkgs) await genSfx(p);
else if (step === "sting") for (const p of pkgs) await genSting(p);
else if (step === "all") {
  for (const p of pkgs) await genBed(p);
  for (const p of pkgs) await genSfx(p);
  for (const p of pkgs) await genSting(p);
} else {
  console.error("usage: gen.ts bed|sfx|sting|all [n]");
  process.exit(2);
}
