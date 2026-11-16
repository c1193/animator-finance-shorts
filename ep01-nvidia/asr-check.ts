/**
 * ASR check of the narration takes (plan Task 9 step 2): transcribe every sentence wav of the last build with Gemini
 * and print what was heard next to what was written, so misread numbers / English terms stand out.
 *   bun project/finance-shorts/ep01-nvidia/asr-check.ts [outDir]
 * Writes <outDir>/asr-check.json. Reads timing.json for the sentence wavs (the TTS cache).
 */
import { join } from "node:path";
import { transcribe } from "../../tts-bakeoff/lib.ts";
import { cer } from "../../../core/src/eval/cer.ts";

const DIR = import.meta.dir;
const outDir = process.argv[2] ?? join(DIR, "out");
const MODEL = "gemini-3.8-flash";
const PROMPT = "ถอดเสียงภาษาไทยตามที่ได้ยินแบบคำต่อคำ ตัวเลขให้เขียนเป็นตัวเลขอารบิก คำภาษาอังกฤษให้เขียนเป็นภาษาอังกฤษ ห้ามแก้คำ ห้ามเติมคำ ตอบเป็นข้อความล้วน";

const timing = (await Bun.file(join(outDir, "timing.json")).json()) as { sentences: { id: string; display: string; wavPath: string }[] };
const strip = (s: string) => s.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, "").replace(/[,.]/g, "");
const rows: { id: string; written: string; heard: string; cer: number }[] = [];
for (const s of timing.sentences) {
  const heard = (await transcribe(new Uint8Array(await Bun.file(s.wavPath).arrayBuffer()), "audio/wav", MODEL, PROMPT, 0, join(DIR, "cache", "asr"))).trim();
  const written = s.display.replace(/^\[[^\]]*\]\s*/, "");
  rows.push({ id: s.id, written, heard, cer: cer(strip(written), strip(heard)) });
}
await Bun.write(join(outDir, "asr-check.json"), JSON.stringify(rows, null, 2));
for (const r of rows) console.log(`${r.id} CER ${(r.cer * 100).toFixed(1)}%\n  W: ${r.written}\n  H: ${r.heard}`);
