#!/usr/bin/env bun
// S1 step 6: soundbite audio on the winning visual route (B), 30 fps and 23.976 fps sources.
//   sfx-*  (ii)  the clip's audio cut with ffmpeg at the exact media offset (-ss AFTER -i), placed as an sfx-library
//                { path } sound with normalize: false, through renderVideo (narration = fake tone).
//   hfrt-* (i)   HF-native: the sequence creates <audio data-start data-media-start data-duration> (+ data-has-audio
//                semantics), through renderVideo.
//   hfst-* (i')  HF-native static <audio> patched into index.html. renderVideo would rebuild index.html, so this one is a
//                REPLICA of renderVideo's steps (buildNarrationTrack -> finalizeAudio -> renderHyperFrames -> muxVideoAudio),
//                which also shows what HF's own render output (build/video.mp4) carries before our mux.
// For each MP4: flash frames from the picture, beep onsets from the sound -> onset - flash (ms), beep count.
//   bun step6.ts <name>[,<name>...]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildNarrationTrack, finalizeAudio, muxVideoAudio } from "../../../../core/src/audio/mix.ts";
import { renderVideo } from "../../../../core/src/cli/anim.ts";
import { renderHyperFrames } from "../../../../core/src/render/hyperframes.ts";
import { DUR, MS, T0 } from "./common.ts";
import { prepare, stageMedia, writeVariantYaml, type Variant } from "./harness.ts";
import { buildVideo } from "../../../../core/src/cli/anim.ts";

const HERE = import.meta.dir;
const SRC = join(HERE, "src");
const EVENTS = [45, 152, 301];
const F2397 = 24000 / 1001;

const V: Record<string, Variant> = {
  "s6-sfx-30": { name: "s6-sfx-30", route: "b", file: "src30.mp4", srcFps: 30, space: "world", sfxBite: true },
  "s6-sfx-2397": { name: "s6-sfx-2397", route: "b", file: "src2397.mp4", srcFps: F2397, space: "world", sfxBite: true },
  "s6-hfrt-30": { name: "s6-hfrt-30", route: "b", file: "src30.mp4", srcFps: 30, space: "world", hfAudio: "runtime" },
  "s6-hfst-30": { name: "s6-hfst-30", route: "b", file: "src30.mp4", srcFps: 30, space: "world", hfAudio: "static" },
  "s6-hfst-2397": { name: "s6-hfst-2397", route: "b", file: "src2397.mp4", srcFps: F2397, space: "world", hfAudio: "static" },
};

async function sh(cmd: string[]): Promise<string> {
  const p = Bun.spawn(cmd, { stdout: "pipe", stderr: "pipe" });
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  if (code !== 0) throw new Error(`${cmd.join(" ")} (exit ${code})\n${err}`);
  return out;
}

async function cutBite(v: Variant): Promise<string> {
  const out = join(SRC, `bite-${v.file.replace(/\W+/g, "_")}.wav`);
  // -ss AFTER -i: decode from 0 and drop until MS (sample-accurate), keep DUR.
  await sh(["ffmpeg", "-v", "error", "-y", "-i", join(SRC, v.file), "-ss", String(MS), "-t", String(DUR), "-vn",
    "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", out]);
  return out;
}

async function streams(mp4: string): Promise<string[]> {
  const o = await sh(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,start_time", "-of", "compact=p=0", mp4]);
  return o.trim().split("\n");
}

/** Picture flash frames + sound beeps of one MP4, paired with the expected events. */
async function measure(v: Variant, mp4: string) {
  const args = ["--t0", String(T0), "--ms", String(MS), "--sf", String(v.srcFps), "--dur", String(DUR), "--cf", "30"];
  const pic = JSON.parse(await sh(["python3", "-I", join(HERE, "decode.py"), "video", mp4, ...args]));
  const snd = JSON.parse(await sh(["python3", "-I", join(HERE, "decode.py"), "audio", mp4]));
  const flashes: { t: number; idx: number | null }[] = pic.flashFrames;
  const beeps: { onsetMs: number; lengthMs: number; freqHz: number; peakDb: number }[] = snd.beeps;
  const events = EVENTS.map((e) => {
    const expected = T0 + e / v.srcFps - MS; // composition time the source frame starts
    const flash = flashes.find((f) => f.idx === e);
    const near = beeps.filter((b) => Math.abs(b.onsetMs / 1000 - expected) < 0.25);
    return {
      event: e,
      expectedMs: Math.round(expected * 100000) / 100,
      flashMs: flash ? Math.round(flash.t * 100000) / 100 : null,
      beepOnsetsMs: near.map((b) => b.onsetMs),
      beepLengthsMs: near.map((b) => b.lengthMs),
      onsetMinusFlashMs: flash && near.length ? Math.round((near[0]!.onsetMs - flash.t * 1000) * 100) / 100 : null,
      onsetMinusSourceEventMs: near.length ? Math.round((near[0]!.onsetMs - expected * 1000) * 100) / 100 : null,
    };
  });
  return {
    streams: await streams(mp4),
    picture: { exact: pic.exact, clipFrames: pic.clipFrames, offMoreThan1: pic.offMoreThan1, blank: pic.blankOrUndecodable },
    beepCount: beeps.length,
    allBursts: snd.bursts.length,
    events,
    pass: events.every((e) => e.beepOnsetsMs.length === 1 && e.onsetMinusFlashMs !== null && Math.abs(e.onsetMinusFlashMs) <= 33.4) && beeps.length === EVENTS.length,
  };
}

async function run(v: Variant) {
  const out = join(HERE, "out", v.name);
  const result: Record<string, unknown> = { variant: v };
  if (v.sfxBite || v.hfAudio === "runtime") {
    if (v.sfxBite) {
      const bite = await cutBite(v);
      const yaml = writeVariantYaml(v);
      writeFileSync(join(HERE, "variants", v.name, "sfx.yaml"), `bite: { path: ${bite}, normalize: false }\n`);
      result.bite = bite;
      void yaml;
    }
    const yaml = writeVariantYaml(v);
    // Stage media first: renderVideo -> buildVideo rewrites build/index.html + bundle.js but never wipes build/.
    const pre = await buildVideo(yaml, out);
    await stageMedia(v, pre.build);
    const t0 = performance.now();
    const mp4 = await renderVideo(yaml, out, { quality: "draft" });
    result.renderVideoSeconds = Math.round((performance.now() - t0) / 10) / 100;
    result.final = await measure(v, mp4);
    result.hfOwn = { streams: await streams(join(out, "build", "video.mp4")) };
  } else {
    const { built } = await prepare(v, out);
    const b = built.build;
    const narration = join(b.dir, "narration.wav");
    const mix = join(b.dir, "mix.wav");
    await buildNarrationTrack(built.timing, narration);
    await finalizeAudio(narration, mix, { targetLufs: -14, truePeak: -1.5 });
    const silent = join(b.dir, "video.mp4");
    await renderHyperFrames(b, silent, { quality: "draft" });
    const final = join(out, "final.mp4");
    await muxVideoAudio(silent, mix, final);
    result.hfOwn = await measure(v, silent);
    result.final = await measure(v, final);
  }
  mkdirSync(join(HERE, "results"), { recursive: true });
  writeFileSync(join(HERE, "results", `${v.name}.json`), JSON.stringify(result, null, 1));
  return result;
}

if (import.meta.main) {
  for (const n of Bun.argv.slice(2).flatMap((a) => a.split(","))) {
    const v = V[n];
    if (!v) throw new Error(`unknown ${n}; known ${Object.keys(V).join(", ")}`);
    console.error(`== ${n}`);
    const r = await run(v);
    console.log(JSON.stringify({ name: n, final: r.final, hfOwn: r.hfOwn }, null, 1));
  }
}
