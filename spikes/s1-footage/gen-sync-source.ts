#!/usr/bin/env bun
// S1 ground-truth sources (throwaway spike). Writes into ./src/:
//   src30.mp4    1920x1080 30 fps H.264 + AAC, 14 s
//   src30.webm   same picture/sound, VP9 + Opus
//   src2397.mp4  1920x1080 24000/1001 fps H.264 + AAC, 14 s
//   still.png    1920x1080 known pattern (barcode = STILL_INDEX, 4 px grating)
// Every frame carries its source frame index as a 16-cell barcode (cells 64x96 px, white = 1):
//   bits 0..11 = index, bits 12..15 = index mod 13 (checksum). The strip is centred on the frame
//   centre (448..1472 x 492..588) on a mid-gray plate (400..1520 x 440..700) that is never flashed,
//   so a camera push centred on (960,540) keeps it centred and decodable. Digits are printed below.
// At source frames 45, 152, 301 the background outside the plate is white for exactly one frame and a
// 1 kHz beep of one frame's length starts on that frame's start time.
// Deviation from the plan (12 s): 14 s, so frame 301 exists at 23.976 fps with a 0.5 s media-start trim.
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

export const EVENTS = [45, 152, 301];
export const DURATION = 14;
export const STILL_INDEX = 1234;
const OUT = resolve(import.meta.dir, "src");
const FONT = resolve(import.meta.dir, "../../../../core/fonts/IBMPlexSansThai-Bold.ttf");

const STRIP = { x: 448, y: 492, cell: 64, h: 96 };
const PLATE = { x: 400, y: 440, w: 1120, h: 260 };
const BG = "0x5a5a5a"; // luma ~90
const PLATE_C = "0x808080"; // luma 128

async function sh(cmd: string[]) {
  const p = Bun.spawn(cmd, { stdout: "pipe", stderr: "pipe" });
  const [, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  if (code !== 0) throw new Error(`${cmd.join(" ")}\n${err}`);
}

/** Video filter for one source. `bit(k)` is an ffmpeg expression for bit k of the 16-bit word of frame n. */
function videoFilter(withFlash: boolean, fixedIndex?: number): string {
  const f: string[] = [];
  const word = (k: number) => k < 12
    ? (fixedIndex === undefined ? `mod(floor(n/${2 ** k})\\,2)` : String((fixedIndex >> k) & 1))
    : (fixedIndex === undefined ? `mod(floor(mod(n\\,13)/${2 ** (k - 12)})\\,2)` : String(((fixedIndex % 13) >> (k - 12)) & 1));
  if (withFlash) {
    const en = EVENTS.map((e) => `eq(n\\,${e})`).join("+");
    f.push(`drawbox=x=0:y=0:w=iw:h=ih:color=white:t=fill:enable='${en}'`);
  }
  f.push(`drawbox=x=${PLATE.x}:y=${PLATE.y}:w=${PLATE.w}:h=${PLATE.h}:color=${PLATE_C}:t=fill`);
  f.push(`drawbox=x=${STRIP.x}:y=${STRIP.y}:w=${16 * STRIP.cell}:h=${STRIP.h}:color=black:t=fill`);
  for (let k = 0; k < 16; k++) {
    const x = STRIP.x + k * STRIP.cell;
    if (fixedIndex === undefined) {
      f.push(`drawbox=x=${x}:y=${STRIP.y}:w=${STRIP.cell}:h=${STRIP.h}:color=white:t=fill:enable='${word(k)}'`);
    } else if (word(k) === "1") {
      f.push(`drawbox=x=${x}:y=${STRIP.y}:w=${STRIP.cell}:h=${STRIP.h}:color=white:t=fill`);
    }
  }
  const text = fixedIndex === undefined ? "%{n}" : `STILL ${fixedIndex}`;
  f.push(`drawtext=fontfile=${FONT}:text='${text}':fontsize=72:fontcolor=black:x=(w-tw)/2:y=${STRIP.y + STRIP.h + 14}`);
  if (fixedIndex !== undefined) {
    // 4 px on / 4 px off vertical grating for the sharpness metric: 400x120 at (760,180)
    f.push(`drawbox=x=752:y=172:w=416:h=136:color=white:t=fill`);
    for (let i = 0; i < 50; i++) f.push(`drawbox=x=${760 + i * 8}:y=180:w=4:h=120:color=black:t=fill`);
  }
  return f.join(",");
}

function beepExpr(fps: number): string {
  const frame = 1 / fps;
  const parts = EVENTS.map((e) => {
    const a = e / fps;
    return `between(t\\,${a.toFixed(9)}\\,${(a + frame).toFixed(9)})`;
  });
  return `0.5*sin(2*PI*1000*t)*(${parts.join("+")})`;
}

async function makeClip(name: string, rate: string, fps: number, codec: "h264" | "vp9") {
  const out = join(OUT, name);
  const v = ["-f", "lavfi", "-i", `color=c=${BG}:s=1920x1080:r=${rate}:d=${DURATION},format=yuv420p,${videoFilter(true)}`];
  const a = ["-f", "lavfi", "-i", `aevalsrc='${beepExpr(fps)}':s=48000:c=mono:d=${DURATION}`];
  const enc = codec === "h264"
    ? ["-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"]
    : ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "24", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4", "-pix_fmt", "yuv420p", "-c:a", "libopus", "-b:a", "128k"];
  await sh(["ffmpeg", "-v", "error", "-y", ...v, ...a, "-map", "0:v", "-map", "1:a", ...enc, "-t", String(DURATION), out]);
  console.log(`wrote ${out}`);
}

if (import.meta.main) {
  mkdirSync(OUT, { recursive: true });
  await Promise.all([
    makeClip("src30.mp4", "30", 30, "h264"),
    makeClip("src30.webm", "30", 30, "vp9"),
    makeClip("src2397.mp4", "24000/1001", 24000 / 1001, "h264"),
    sh(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", `color=c=${BG}:s=1920x1080:d=1,format=rgb24,${videoFilter(false, STILL_INDEX)}`,
      "-frames:v", "1", join(OUT, "still.png")]).then(() => console.log(`wrote ${join(OUT, "still.png")}`)),
  ]);
}
