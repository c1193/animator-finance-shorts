/**
 * G-script read-through (plan Task 9): the narration of the LAST build (same TTS cache the clip uses, so Shin hears the
 * exact takes that will ship), with the soundbite's original audio spliced in after its lead-in line.
 *   bun project/finance-shorts/ep01-nvidia/read-through.ts   ->  out/script-read.mp3
 * Gaps between lines = the build's own timing; the soundbite gets 0.3 s either side. Loudness-normalised to -16 LUFS.
 */
import { join } from "node:path";
import { mkdir } from "node:fs/promises";
import { run } from "../../../core/src/audio/probe.ts";

const DIR = import.meta.dir;
const OUT = join(DIR, "out");
const TMP = join(OUT, "read-through-tmp");
await mkdir(TMP, { recursive: true });
const WAV = ["-c:a", "pcm_s16le", "-ar", "24000", "-ac", "1"];

const timing = (await Bun.file(join(OUT, "timing.json")).json()) as { sentences: { id: string; start: number; end: number; wavPath: string; display: string }[] };
const register = Bun.YAML.parse(await Bun.file(join(DIR, "media/register.yaml")).text()) as { id: string; file: string; fileIn: number; fileOut: number }[];
const script = await Bun.file(join(DIR, "script.md")).text();

// Which sentence leads into which soundbite: the script line right before the `> SOUNDBITE` line.
const lines = script.split("\n").map((l) => l.trim());
const biteAfter = new Map<string, string>(); // display text (no tag) -> register id
lines.forEach((l, i) => {
  const m = /^> SOUNDBITE\s+(\S+)/.exec(l);
  if (!m) return;
  const prev = lines.slice(0, i).reverse().find((x) => x.startsWith("- ["))!;
  biteAfter.set(/^-\s+\[[^\]]*\]\s*(.*?)\s*(\{[^}]*\})?$/.exec(prev)![1]!, m[1]!);
});

const silence = async (sec: number, name: string) => {
  const p = join(TMP, `${name}.wav`);
  await run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", sec.toFixed(3), ...WAV, p]);
  return p;
};

// Once core has soundbite beats (T5), the soundbite is already a timed sentence (its wav lives in cache/soundbite):
// use the build's own order and gaps, and splice nothing.
const builtIn = timing.sentences.some((s) => s.wavPath.includes("/cache/soundbite/"));
if (builtIn) biteAfter.clear();
const parts: string[] = [await silence(0.4, "lead")];
for (let i = 0; i < timing.sentences.length; i++) {
  const s = timing.sentences[i]!;
  parts.push(s.wavPath);
  const bite = biteAfter.get(s.display.replace(/^\[[^\]]*\]\s*/, ""));
  if (bite) {
    const r = register.find((x) => x.id === bite)!;
    const cut = join(TMP, `${bite}.wav`);
    await run(["ffmpeg", "-v", "error", "-y", "-i", join(DIR, r.file), "-ss", String(r.fileIn), "-t", String(r.fileOut - r.fileIn),
      "-vn", "-af", "loudnorm=I=-18:TP=-2:LRA=11", ...WAV, cut]);
    parts.push(await silence(0.3, `pre-${bite}`), cut, await silence(0.3, `post-${bite}`));
  }
  const next = timing.sentences[i + 1];
  if (next) parts.push(await silence(Math.max(0.15, next.start - s.end), `gap-${i}`));
}
const list = join(TMP, "list.txt");
await Bun.write(list, parts.map((p) => `file '${p}'`).join("\n"));
const joined = join(TMP, "joined.wav");
await run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, ...WAV, joined]);
const mp3 = join(OUT, "script-read.mp3");
await run(["ffmpeg", "-v", "error", "-y", "-i", joined, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "160k", mp3]);
console.log(`wrote ${mp3} (${parts.length} parts; soundbites: ${[...biteAfter.values()].join(", ") || "none"})`);
