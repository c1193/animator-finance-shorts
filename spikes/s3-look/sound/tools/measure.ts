// S3 sound packages: build each reel.mp3, measure every file with ffmpeg, write measurements.json + README.md.
// No API calls. Usage: bun sound/tools/measure.ts
import { readFileSync, existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { run, probeDuration } from "../../../../../../core/src/audio/probe.ts";
import { SFX_MODEL, sfxCacheKey, measureSfx } from "../../../../../../core/src/sfx/generate.ts";
import { loadSfxLibrary } from "../../../../../../core/src/sfx/library.ts";
import type { SfxPromptSound } from "../../../../../../core/src/sfx/types.ts";
import { BED_SECONDS, MOODS, PACKAGES, type Pkg } from "./prompts.ts";

const ROOT = resolve(import.meta.dir, "..");
const REPO = resolve(ROOT, "../../../../..");
const SPEECH_REF = join(REPO, "project/voice-casting/out/round2/2-zie-expressive.wav");
const BAND = "highpass=f=1000,highpass=f=1000,lowpass=f=4000,lowpass=f=4000"; // 2 x 2-pole Butterworth per edge
const HI300 = "highpass=f=300,highpass=f=300"; // 2 x 2-pole Butterworth: "above ~300 Hz" (phone-speaker proxy)
const GAP_LUFS = -35;
const MONO = "aresample=48000,pan=mono|c0=0.5*c0+0.5*c1";
const REEL = { gap: 0.6, bedSeconds: 20, bedLufs: -20, bedFadeIn: 0.02, bedFadeOut: 1.0, peakDb: -6 };

const ff = async (args: string[]) => (await run(["ffmpeg", "-hide_banner", "-nostats", ...args])).stderr;
const num = (s: string, re: RegExp) => { const m = s.match(re); return m ? Number(m[1]) : NaN; };

interface Loud { duration: number; lufs: number; truePeak: number; lra: number; mean: number; max: number }

async function loud(file: string): Promise<Loud> {
  const e = await ff(["-i", file, "-af", "aresample=48000,ebur128=peak=true", "-f", "null", "-"]);
  const summary = e.slice(e.lastIndexOf("Summary:"));
  const v = await ff(["-i", file, "-af", "aresample=48000,volumedetect", "-f", "null", "-"]);
  return {
    duration: await probeDuration(file),
    lufs: num(summary, /I:\s+(-?[\d.]+) LUFS/),
    lra: num(summary, /LRA:\s+(-?[\d.]+) LU/),
    truePeak: num(summary.slice(summary.indexOf("True peak:")), /Peak:\s+(-?[\d.inf]+) dBFS/),
    mean: num(v, /mean_volume: (-?[\d.]+) dB/),
    max: num(v, /max_volume: (-?[\d.]+) dB/),
  };
}

/** RMS (volumedetect mean) of the 1–4 kHz band vs the full band, mono, in dB; plus that band's share of the energy. */
async function band(file: string, trim = "") {
  const full = num(await ff(["-i", file, "-af", `${MONO}${trim},volumedetect`, "-f", "null", "-"]), /mean_volume: (-?[\d.]+) dB/);
  const b = num(await ff(["-i", file, "-af", `${MONO}${trim},${BAND},volumedetect`, "-f", "null", "-"]), /mean_volume: (-?[\d.]+) dB/);
  const hi = num(await ff(["-i", file, "-af", `${MONO}${trim},${HI300},volumedetect`, "-f", "null", "-"]), /mean_volume: (-?[\d.]+) dB/);
  return { fullDb: full, bandDb: b, relDb: b - full, sharePct: 100 * 10 ** ((b - full) / 10), above300RelDb: hi - full };
}

/** Short-term (3 s window) loudness, min and max over every 100 ms frame from t = 3 s (a full window) to the end. */
async function shortTerm(file: string) {
  const e = await ff(["-i", file, "-af", "aresample=48000,ebur128", "-f", "null", "-"]);
  const pts = [...e.matchAll(/t:\s*([\d.]+).*?S:\s*(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const).filter(([t]) => t >= 3);
  const lo = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  // window END time of the quietest 3 s window (the dip itself is within the 3 s before it)
  // near-silent gaps: runs of 400 ms momentary loudness under GAP_LUFS (start = first frame's window start)
  const mom = [...e.matchAll(/t:\s*([\d.]+).*?M:\s*(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const).filter(([t]) => t >= 0.5);
  const gaps: string[] = [];
  let g0: number | undefined, g1 = 0;
  for (const [t, m] of mom) {
    if (m < GAP_LUFS) { g0 ??= t - 0.4; g1 = t; } else if (g0 !== undefined) { gaps.push(`${g0.toFixed(1)}–${g1.toFixed(1)}`); g0 = undefined; }
  }
  if (g0 !== undefined) gaps.push(`${g0.toFixed(1)}–${g1.toFixed(1)}`);
  return { min: lo[1], minAt: lo[0], max: Math.max(...pts.map((p) => p[1])), gaps };
}

const rmsOf = async (file: string, af: string) =>
  num(await ff(["-i", file, "-af", `${MONO},${af},volumedetect`, "-f", "null", "-"]), /mean_volume: (-?[\d.]+) dB/);

function sfxFiles(n: Pkg): { id: string; prompt: string; duration?: number; influence: number; wav: string }[] {
  const lib = loadSfxLibrary(join(ROOT, n, "sfx.yaml"));
  return Object.entries(lib).map(([id, s]) => {
    const p = s as SfxPromptSound;
    const key = sfxCacheKey({ model: SFX_MODEL, prompt: p.prompt, duration: p.duration, influence: p.influence });
    return { id, prompt: p.prompt, duration: p.duration, influence: p.influence, wav: join(ROOT, n, "cache", "sfx", `${key}.wav`) };
  });
}

async function buildReel(n: Pkg, tmp: string): Promise<{ parts: string[]; gains: Record<string, number> }> {
  const dir = join(tmp, n);
  await run(["mkdir", "-p", dir]);
  const enc = ["-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2"];
  const gains: Record<string, number> = {};
  const peakTo = async (src: string, name: string) => {
    const g = REEL.peakDb - (await measureSfx(src)).peakDb;
    gains[name] = Number(g.toFixed(2));
    const out = join(dir, `${name}.wav`);
    await run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", `aresample=48000,volume=${g.toFixed(3)}dB`, ...enc, out]);
    return out;
  };
  const gap = join(dir, "gap.wav");
  await run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", `anullsrc=r=48000:cl=stereo`, "-t", String(REEL.gap), ...enc, gap]);
  const sting = await peakTo(join(ROOT, n, "sting.wav"), "sting");
  // bed: first 20 s, static gain to -20 LUFS integrated (measured on the excerpt), short fade-in, 1 s fade-out
  const cut = join(dir, "bed-cut.wav");
  await run(["ffmpeg", "-v", "error", "-y", "-i", join(ROOT, n, "bed.mp3"), "-t", String(REEL.bedSeconds), "-af", "aresample=48000", ...enc, cut]);
  const g = REEL.bedLufs - (await loud(cut)).lufs;
  gains.bed = Number(g.toFixed(2));
  const bed = join(dir, "bed.wav");
  await run(["ffmpeg", "-v", "error", "-y", "-i", cut, "-af",
    `volume=${g.toFixed(3)}dB,afade=t=in:d=${REEL.bedFadeIn},afade=t=out:st=${REEL.bedSeconds - REEL.bedFadeOut}:d=${REEL.bedFadeOut}`, ...enc, bed]);
  const parts = [sting, gap, bed, gap];
  for (const s of sfxFiles(n)) parts.push(await peakTo(s.wav, `sfx-${s.id}`), gap);
  parts.push(sting);
  const list = join(dir, "list.txt");
  await Bun.write(list, parts.map((p) => `file '${p}'`).join("\n"));
  await run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "48000", join(ROOT, n, "reel.mp3")]);
  return { parts: parts.map((p) => p.split("/").at(-1)!), gains };
}

const tmp = await mkdtemp(join(tmpdir(), "s3-reel-"));
const results: Record<string, unknown> = {};
try {
  for (const n of PACKAGES) {
    const reel = await buildReel(n, tmp);
    const bedFile = join(ROOT, n, "bed.mp3");
    const bed = await loud(bedFile);
    const bedDur = bed.duration;
    results[n] = {
      mood: MOODS[n].name,
      bed: {
        ...bed,
        band: await band(bedFile),
        shortTerm: await shortTerm(bedFile),
        loop: { first3sDb: await rmsOf(bedFile, "atrim=0:3"), last3sDb: await rmsOf(bedFile, `atrim=${(bedDur - 3).toFixed(3)}`) },
      },
      take1: existsSync(join(ROOT, n, "take1", "bed.mp3")) ? await (async () => {
        const f = join(ROOT, n, "take1", "bed.mp3");
        const l = await loud(f);
        return { ...l, band: await band(f), shortTerm: await shortTerm(f), loop: { first3sDb: await rmsOf(f, "atrim=0:3"), last3sDb: await rmsOf(f, `atrim=${(l.duration - 3).toFixed(3)}`) } };
      })() : null,
      sting: await loud(join(ROOT, n, "sting.wav")),
      sfx: Object.fromEntries(await Promise.all(sfxFiles(n).map(async (s) => [s.id, { file: s.wav.slice(ROOT.length + 1), ...(await loud(s.wav)) }]))),
      reel: { ...(await loud(join(ROOT, n, "reel.mp3"))), gainsDb: reel.gains },
    };
    console.log(`package ${n} measured`);
  }
  results.reference = {
    speech: existsSync(SPEECH_REF) ? { file: SPEECH_REF.slice(REPO.length + 1), band: await band(SPEECH_REF) } : null,
    pinkNoise: await (async () => {
      const f = join(tmp, "pink.wav");
      await run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anoisesrc=color=pink:r=48000:a=0.3:seed=1", "-t", "30", f]);
      return band(f);
    })(),
  };
} finally {
  await rm(tmp, { recursive: true, force: true });
}
await Bun.write(join(ROOT, "measurements.json"), JSON.stringify(results, null, 2));

// ---------- README ----------
type R = { mood: string; bed: Loud & { band: ReturnType<typeof band> extends Promise<infer B> ? B : never; loop: { first3sDb: number; last3sDb: number }; shortTerm: { min: number; minAt: number; max: number; gaps: string[] } };
  sting: Loud; sfx: Record<string, Loud & { file: string }>; reel: Loud & { gainsDb: Record<string, number> } };
const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : String(x));
const pct = (x: number) => (x >= 1 ? x.toFixed(1) : x.toPrecision(2));
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : String(x));
const P = (n: Pkg) => results[n] as R;
const ref = results.reference as { speech: { file: string; band: { relDb: number; sharePct: number; above300RelDb: number } } | null; pinkNoise: { relDb: number; sharePct: number; above300RelDb: number } };
const L: string[] = [];
L.push("# S3 sound packages (measured, not listened to)", "",
  "Generated 2026-11-16 by `tools/gen.ts` (strictly one ElevenLabs request at a time); measured and reels built by `tools/measure.ts`",
  "(numbers below are copied from `measurements.json` by that script). Nothing here has been listened to: numbers only.", "",
  "| package | mood | folder |", "|---|---|---|");
for (const n of PACKAGES) L.push(`| ${n} | ${MOODS[n].name} | \`sound/${n}/\`: bed.mp3, sfx.yaml (+ cache/sfx), sting.wav, reel.mp3 |`);
L.push("", "## Beds (ElevenLabs Music `music_v1`, `force_instrumental: true`, mp3 44.1 kHz 192 kb/s; bed 1 requested 75 s, beds 2–3 requested 80 s and cut to 75 s)", "",
  "| pkg | duration s | integrated LUFS | true peak dBTP | LRA LU | sample peak dBFS | RMS dBFS | 1–4 kHz vs full band dB | 1–4 kHz energy share % | above 300 Hz vs full band dB | RMS first 3 s / last 3 s dB | short-term LUFS min (window end t) / max, t ≥ 3 s | gaps: momentary < −35 LUFS, s |",
  "|---|---|---|---|---|---|---|---|---|---|---|---|---|");
for (const n of PACKAGES) {
  const b = P(n).bed;
  L.push(`| ${n} | ${f2(b.duration)} | ${f1(b.lufs)} | ${f1(b.truePeak)} | ${f1(b.lra)} | ${f1(b.max)} | ${f1(b.mean)} | ${f1(b.band.relDb)} | ${pct(b.band.sharePct)} | ${f1(b.band.above300RelDb)} | ${f1(b.loop.first3sDb)} / ${f1(b.loop.last3sDb)} | ${f1(b.shortTerm.min)} (${f1(b.shortTerm.minAt)} s) / ${f1(b.shortTerm.max)} | ${b.shortTerm.gaps.join(", ") || "none"} |`);
}
L.push("", "Beds 2 and 3 are take 2. Take 1 (kept in `<pkg>/take1/`) ended with a level drop in its last 2–4 s, and bed 2 take 1 also",
  "rose for its first ~8 s, so neither had a loop-friendly ending. Take 2 asked for 80 s with an extra \"starts at full groove\" line,",
  "and `bed.mp3` is its first 75 s (`atrim=end=75`, 50 ms fade-out); the raw 80 s take is `bed.raw.mp3`. Bed 1 is its 75 s take 1 as generated.", "",
  "| pkg take 1 (replaced) | duration s | integrated LUFS | true peak dBTP | LRA LU | 1–4 kHz vs full band dB | RMS first 3 s / last 3 s dB | gaps: momentary < −35 LUFS, s |", "|---|---|---|---|---|---|---|---|");
for (const n of PACKAGES) {
  const t = (results[n] as { take1: (Loud & { band: { relDb: number }; shortTerm: { gaps: string[] }; loop: { first3sDb: number; last3sDb: number } }) | null }).take1;
  if (t) L.push(`| ${n} | ${f2(t.duration)} | ${f1(t.lufs)} | ${f1(t.truePeak)} | ${f1(t.lra)} | ${f1(t.band.relDb)} | ${f1(t.loop.first3sDb)} / ${f1(t.loop.last3sDb)} | ${t.shortTerm.gaps.join(", ") || "none"} |`);
}
L.push("", "Speech-band proxy: both channels averaged to mono at 48 kHz; RMS (`volumedetect` mean) of the signal through",
  `\`${BAND}\` (two 2-pole Butterworth sections per edge) minus the full-band RMS; share % = 10^(dB/10).`,
  "The filter skirts let some energy outside 1–4 kHz through, so compare the numbers with each other and with these references through the same chain.",
  `"Above 300 Hz" is the same RMS difference through \`${HI300}\`: how much of the bed survives a small phone speaker (energy below ~300 Hz is mostly lost there).`, "",
  `- pink noise (30 s, \`anoisesrc color=pink seed=1\`): 1–4 kHz ${f1(ref.pinkNoise.relDb)} dB (${pct(ref.pinkNoise.sharePct)} %), above 300 Hz ${f1(ref.pinkNoise.above300RelDb)} dB`,
  ref.speech ? `- Zie narration (\`${ref.speech.file}\`, the round-2 voice-casting take): 1–4 kHz ${f1(ref.speech.band.relDb)} dB (${pct(ref.speech.band.sharePct)} %), above 300 Hz ${f1(ref.speech.band.above300RelDb)} dB` : "- Zie narration reference: file not found",
  "", "Loop proxy: RMS of the first and last 3 s (mono). The bed is not checked for a sample-accurate seamless loop point.", "");
L.push("## Stings (ElevenLabs sound generation `eleven_text_to_sound_v2`, requested 1.0 s, influence 0.6)", "",
  "Raw output cached in `cache/sfx/`; `sting.wav` = leading silence removed (−50 dB), hard cut at 1.000 s, 80 ms fade-out, 48 kHz stereo s16.", "",
  "| pkg | duration s | integrated LUFS | true peak dBTP | sample peak dBFS | RMS dBFS |", "|---|---|---|---|---|---|");
for (const n of PACKAGES) { const s = P(n).sting; L.push(`| ${n} | ${s.duration.toFixed(3)} | ${f1(s.lufs)} | ${f1(s.truePeak)} | ${f1(s.max)} | ${f1(s.mean)} |`); }
L.push("", "## SFX (core `prepareSfx`, concurrency 1, `eleven_text_to_sound_v2`; raw files in `<pkg>/cache/sfx/<key>.wav`)", "",
  "Raw levels as generated. At mix time core brings every sound to a −6 dBFS sample peak, then applies placement gain and the bus gain (default −8 dB).",
  "Integrated LUFS on files near 0.5 s rests on one or two 400 ms gating blocks; −70 or `-inf` means the gate rejected everything.", "",
  "| pkg | id | duration s | integrated LUFS | true peak dBTP | sample peak dBFS | RMS dBFS | gain to −6 dBFS peak dB |", "|---|---|---|---|---|---|---|---|");
for (const n of PACKAGES) for (const [id, s] of Object.entries(P(n).sfx)) {
  L.push(`| ${n} | ${id} | ${f2(s.duration)} | ${f1(s.lufs)} | ${f1(s.truePeak)} | ${f1(s.max)} | ${f1(s.mean)} | ${f1(P(n).reel.gainsDb[`sfx-${id}`]!)} |`);
}
L.push("", "## Reels (`<pkg>/reel.mp3`, libmp3lame 192 kb/s, 48 kHz)", "",
  `Order: sting, ${REEL.gap} s gap, bed 0–${REEL.bedSeconds} s, gap, then each SFX in sfx.yaml order with a ${REEL.gap} s gap after it, then the sting again.`,
  `Static gains so packages compare at equal level: bed excerpt to ${REEL.bedLufs} LUFS integrated (${REEL.bedFadeIn * 1000} ms fade-in, ${REEL.bedFadeOut} s fade-out),`,
  `sting and every SFX to a ${REEL.peakDb} dBFS sample peak (core's mix-time rule). No compression or limiting.`, "",
  "| pkg | duration s | integrated LUFS | true peak dBTP | bed gain dB | sting gain dB |", "|---|---|---|---|---|---|");
for (const n of PACKAGES) { const r = P(n).reel; L.push(`| ${n} | ${f2(r.duration)} | ${f1(r.lufs)} | ${f1(r.truePeak)} | ${f1(r.gainsDb.bed!)} | ${f1(r.gainsDb.sting!)} |`); }
L.push("", "## Prompts", "");
for (const n of PACKAGES) {
  L.push(`### ${n}: ${MOODS[n].name}`, "", `Bed (${BED_SECONDS} s):`, "", "> " + MOODS[n].bed, "", "Sting:", "", "> " + MOODS[n].sting, "",
    "SFX (`sfx.yaml`):", "", "| id | duration s | influence | prompt |", "|---|---|---|---|");
  for (const s of sfxFiles(n)) L.push(`| ${s.id} | ${s.duration} | ${s.influence} | ${s.prompt} |`);
  L.push("");
}
L.push("## Using a package in a look (no new API calls)", "",
  "A video loads ONE sfx library (`meta.sfx.library`, default `sfx.yaml` next to `video.yaml`), so:", "",
  "1. Copy `sound/<n>/sfx.yaml` into the look folder (next to its `video.yaml`) and append the sting as a path sound:",
  "   `sting: { path: <rel from the look folder>/sound/<n>/sting.wav }`.",
  "2. Copy `sound/<n>/cache/sfx/*.wav` and `*.json` into `<look folder>/cache/sfx/`. `anim render` only looks there; the keys",
  "   (model, prompt, duration, influence) are unchanged by the copy, so nothing is generated. Skip this and render pays for",
  "   the six sounds again and gets different takes.",
  "3. Bed: `meta.music: { path: <rel>/sound/<n>/bed.mp3 }` (default gain −18 dB, ducked under the narration). The engine plays it",
  "   from 0 s, trims it at the narration end and only loops it (hard seam) past 75 s.",
  "4. Sting at the very start: a beat starts at its first sentence, after the 0.5 s lead-in, so place it on the first beat with",
  "   `{ sound: sting, offset: -0.5 }` (times clamp at 0). Peak-normalised to −6 dBFS like every SFX, then the bus gain.", "");
await Bun.write(join(ROOT, "README.md"), L.join("\n"));
console.log("wrote measurements.json, README.md, reels");
