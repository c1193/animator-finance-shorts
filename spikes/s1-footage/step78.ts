#!/usr/bin/env bun
// S1 steps 7-8 (throwaway).
//   s7-real-b   real NVIDIA footage (AV1 720p webm, see REPORT) on route B in the world under the 1.5x push, renderVideo
//               --quality draft; 3 frames pulled mid-move for an eye check; per-frame mean luma (black frames); PSNR of
//               the static part (1.0-3.0 s, zoom 1) against the extracted frames.
//   s7-real-a1  same footage on route A1 (raw AV1 file, static <video>), render only: does HF's ffmpeg path take AV1?
//   s8-*        10 s footage compositions for render cost (wall s per output s), draft and looks, route B vs A1, with
//               peak RSS of the render process tree. s8-b-60s: 60 s of 1080p frames (route B memory/preload limit).
//   bun step78.ts <name>[,<name>...] [--quality draft|looks] [--workers N]
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { buildVideo, renderVideo } from "../../../../core/src/cli/anim.ts";
import { openComposition } from "../../../../core/src/check/run.ts";
import { renderHyperFrames } from "../../../../core/src/render/hyperframes.ts";
import { prepare, stageMedia, writeVariantYaml, type Variant } from "./harness.ts";

const HERE = import.meta.dir;
const RAW_DIR = join(HERE, "real", "raw");
const RAW = join(RAW_DIR, readdirSync(RAW_DIR).find((f) => f.endsWith(".webm"))!);
const NARR_30S = "ทดสอบ".repeat(74); // fake TTS: 80 ms per grapheme -> 29.6 s

const V: Record<string, Variant> = {
  "s7-real-b": { name: "s7-real-b", route: "b", file: "real.webm", srcPath: RAW, srcFps: 30, space: "world", upscale: true },
  "s7-real-a1": { name: "s7-real-a1", route: "a1", file: "real.webm", srcPath: RAW, srcFps: 30, space: "screen" },
  "s8-b-10s": { name: "s8-b-10s", route: "b", file: "real.webm", srcPath: RAW, srcFps: 30, space: "world", upscale: true,
    clip: { t0: 0, ms: 0.5, dur: 10 }, noStill: true, tail: 9.1 },
  "s8-a1-10s": { name: "s8-a1-10s", route: "a1", file: "real.webm", srcPath: RAW, srcFps: 30, space: "screen",
    clip: { t0: 0, ms: 0.5, dur: 10 }, noStill: true, tail: 9.1 },
  "s8-b-60s": { name: "s8-b-60s", route: "b", file: "real.webm", srcPath: RAW, srcFps: 30, space: "world", upscale: true,
    clip: { t0: 0, ms: 0.5, dur: 59 }, noStill: true, tail: 29.5, narration: NARR_30S, loops: 3 },
};

async function sh(cmd: string[]): Promise<string> {
  const p = Bun.spawn(cmd, { stdout: "pipe", stderr: "pipe" });
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  if (code !== 0) throw new Error(`${cmd.join(" ")} (exit ${code})\n${err}`);
  return out;
}

/** Samples the summed RSS (MB) of chrome-headless-shell, ffmpeg and hyperframes node processes every 250 ms. */
function rssSampler() {
  let peak = 0;
  let peakChrome = 0;
  const tick = () => {
    const o = Bun.spawnSync(["ps", "-eo", "rss=,args="]).stdout.toString();
    let sum = 0;
    let chrome = 0;
    for (const line of o.split("\n")) {
      const m = line.trim().match(/^(\d+)\s+(.*)$/);
      if (!m) continue;
      const kb = Number(m[1]);
      const a = m[2]!;
      if (/chrome-headless-shell/.test(a)) { sum += kb; chrome += kb; } else if (/^ffmpeg|\/ffmpeg |hyperframes/.test(a)) sum += kb;
    }
    peak = Math.max(peak, sum / 1024);
    peakChrome = Math.max(peakChrome, chrome / 1024);
  };
  const id = setInterval(tick, 250);
  return { stop: () => { clearInterval(id); tick(); return { peakMB: Math.round(peak), peakChromeMB: Math.round(peakChrome) }; } };
}

/** Route B preload cost in one page (the anim check path's browser): window.__s1 = { preloadMs, frames }. */
async function preloadCost(build: Awaited<ReturnType<typeof buildVideo>>["build"]) {
  const c = await openComposition(build);
  try {
    return await c.page.evaluate(() => (window as unknown as { __s1?: unknown }).__s1 ?? null);
  } finally {
    await c.close();
  }
}

const others = () => Bun.spawnSync(["pgrep", "-fa", "[h]yperframes render"]).stdout.toString().split("\n")
  .filter((l) => l && !l.includes("/s1-footage/")).length;
const load = () => Bun.spawnSync(["cat", "/proc/loadavg"]).stdout.toString().trim();

async function run(v: Variant, quality: "draft" | "looks", workers?: number) {
  const out = join(HERE, "out", v.name);
  const result: Record<string, unknown> = { variant: { ...v, narration: v.narration ? `${v.narration.length} chars` : undefined }, quality, workers: workers ?? "auto" };
  if (v.route === "b") {
    const yaml = writeVariantYaml(v);
    const pre = await buildVideo(yaml, out);
    result.media = await stageMedia(v, pre.build);
    result.preload = await preloadCost(pre.build).catch((e) => ({ error: String(e).slice(0, 500) }));
    result.before = { otherRenders: others(), loadavg: load() };
    const s = rssSampler();
    const t0 = performance.now();
    try {
      const mp4 = await renderVideo(yaml, out, { quality, workers });
      result.wallSeconds = Math.round((performance.now() - t0) / 10) / 100;
      result.mp4 = mp4;
      result.report = JSON.parse(await Bun.file(join(out, "report.json")).text());
    } catch (e) {
      result.error = String(e).slice(0, 3000);
    }
    result.rss = s.stop();
    result.after = { otherRenders: others(), loadavg: load() };
  } else {
    const { built } = await prepare(v, out);
    result.before = { otherRenders: others(), loadavg: load() };
    const s = rssSampler();
    const mp4 = join(out, "render.mp4");
    try {
      const r = await renderHyperFrames(built.build, mp4, { quality, workers });
      result.hfSeconds = Math.round(r.seconds * 100) / 100;
      result.outputSeconds = built.timing.duration;
      result.ratio = Math.round((r.seconds / built.timing.duration) * 1000) / 1000;
      result.mp4 = mp4;
    } catch (e) {
      result.error = String(e).slice(0, 3000);
    }
    result.rss = s.stop();
    result.after = { otherRenders: others(), loadavg: load() };
  }
  const mp4 = result.mp4 as string | undefined;
  if (mp4 && v.name.startsWith("s7")) {
    // 3 frames mid camera move (push 3.0 -> 6.0 s) for the eye check, and per-frame mean luma over the clip window
    const pulls: string[] = [];
    for (const t of [3.75, 4.5, 5.25]) {
      const png = join(out, `mid-${t}s.png`);
      await sh(["ffmpeg", "-v", "error", "-y", "-ss", String(t), "-i", mp4, "-frames:v", "1", png]);
      pulls.push(png);
    }
    result.midMovePulls = pulls;
    const yavg = await sh(["ffprobe", "-v", "error", "-f", "lavfi", "-i", `movie=${mp4},select=between(t\\,1.0\\,13.49),signalstats`,
      "-show_entries", "frame_tags=lavfi.signalstats.YAVG", "-of", "csv=p=0"]);
    const lum = yavg.trim().split("\n").map(Number).filter((x) => !Number.isNaN(x));
    result.clipLuma = { frames: lum.length, min: Math.min(...lum), blackFrames: lum.filter((x) => x < 16).length };
  }
  mkdirSync(join(HERE, "results"), { recursive: true });
  writeFileSync(join(HERE, "results", `${v.name}-${quality}.json`), JSON.stringify(result, null, 1));
  return result;
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({ args: Bun.argv.slice(2), allowPositionals: true,
    options: { quality: { type: "string" }, workers: { type: "string" } } });
  const quality = (values.quality ?? "draft") as "draft" | "looks";
  const workers = values.workers ? Number(values.workers) : undefined;
  for (const n of positionals.flatMap((a) => a.split(","))) {
    const v = V[n];
    if (!v) throw new Error(`unknown ${n}; known ${Object.keys(V).join(", ")}`);
    console.error(`== ${n} (${quality})`);
    const r = await run(v, quality, workers);
    console.log(JSON.stringify(r, (k, val) => (k === "loudness" || k === "voice" ? undefined : val), 1));
  }
}
