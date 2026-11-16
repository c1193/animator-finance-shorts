// Spike helper: chunk candidate narration lines (one per line of a text file) at several maxGraphemes,
// using the core newmm segmenter and core chunkCaptions. Prints each chunk with its grapheme count and
// flags a chunk boundary that splits a watched pair (English term, number from unit).
import { segmentTexts } from "../../../../../core/src/thai/segment.ts";
import { chunkCaptions } from "../../../../../core/src/captions/chunk.ts";

const file = process.argv[2]!;
const limits = (process.argv[3] ?? "38,34,30,26").split(",").map(Number);
const lines = (await Bun.file(file).text()).split("\n").map((l) => l.trim()).filter(Boolean);
const segs = await segmentTexts(lines, ["core/thai/dict.txt"]);
const g = new Intl.Segmenter("th", { granularity: "grapheme" });
const count = (s: string) => [...g.segment(s)].length;
const WATCH = [["108,000", "ล้านดอลลาร์"], ["data", "center"], ["Jensen", "Huang"], ["74", "%"]];
lines.forEach((l, i) => {
  console.log(`\nL${i + 1} (${count(l)} graphemes) segs=${JSON.stringify(segs[i])}`);
  for (const max of limits) {
    const cues = chunkCaptions([{ start: 0, end: 10, display: l, segments: segs[i]! }], { maxGraphemes: max });
    const bad: string[] = [];
    for (let k = 0; k + 1 < cues.length; k++) {
      const a = cues[k]!.text, b = cues[k + 1]!.text;
      for (const [x, y] of WATCH) if (a.endsWith(x!) && b.startsWith(y!)) bad.push(`${x}|${y}`);
    }
    console.log(`  @${max}: ${cues.map((c) => `[${c.text}](${count(c.text)})`).join(" ")}${bad.length ? `  SPLIT ${bad.join(",")}` : ""}`);
  }
});
