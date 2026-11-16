// S2 measurement harness (spike only). Uses core through its exports; never edits core.
//   bun tools/measure.ts <video.yaml> <outDir> <label>
// A) At every `anim check` time of <outDir>/check/report.json: the caption plate and each [data-s2] text box,
//    their rects, caption line count, crossings of each platform's UI zones (safe-zones.md), and caption/box overlaps.
// B) Caption sweep: the narration's sentences, segmented by the core newmm segmenter (not rejoined from cues:
//    chunk edges drop blanks), chunked by core chunkCaptions at 38/34/30/26 (+22) graphemes. Each cue is laid out in
//    the composition page itself (bundled fonts, real tokens) on three plates and measured: lines, plate width,
//    one-line text width. Also flags cue boundaries that split a watched pair (English term, number|unit).
// Writes <outDir>/measure-<label>.json and prints a summary.
import { join, resolve } from "node:path";
import { buildVideo } from "../../../../../core/src/cli/anim.ts";
import { openComposition } from "../../../../../core/src/check/run.ts";
import { segmentTexts } from "../../../../../core/src/thai/segment.ts";
import { chunkCaptions } from "../../../../../core/src/captions/chunk.ts";

type R = [number, number, number, number]; // x0, y0, x1, y1
// UI zones at 1080x1920 (safe-zones.md). Fractions rounded outward (ceil of the zone).
const ZONES: Record<string, Record<string, R>> = {
  tiktok: { top: [0, 0, 1080, 240], bottom: [0, 1260, 1080, 1920], left: [0, 0, 120, 1920], right: [960, 0, 1080, 1920], rail: [780, 840, 1080, 1920] },
  reels: { top: [0, 0, 1080, 269], bottom: [0, 1248, 1080, 1920], left: [0, 0, 65, 1920], right: [1015, 0, 1080, 1920] },
  shorts: { top: [0, 0, 1080, 288], bottom: [0, 1248, 1080, 1920], left: [0, 0, 48, 1920], right: [888, 0, 1080, 1920] },
};
const hit = (a: R, b: R) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const crossings = (r: R) =>
  Object.entries(ZONES).flatMap(([p, zs]) => Object.entries(zs).filter(([, z]) => hit(r, z)).map(([n]) => `${p}.${n}`));

const [yaml, outArg, label] = process.argv.slice(2);
if (!yaml || !outArg || !label) throw new Error("usage: bun measure.ts <video.yaml> <outDir> <label>");
const outDir = resolve(outArg);
const report = JSON.parse(await Bun.file(join(outDir, "check", "report.json")).text()) as { times: number[] };

const b = await buildVideo(yaml, outDir); // TTS cache hits only
const displays = b.timing.sentences.map((s) => s.display);
const segs = await segmentTexts(displays, b.loaded.dictPaths);
const LIMITS = [38, 34, 30, 26, 22];
const WATCH: [string, string][] = [["108,000", "ล้านดอลลาร์"], ["108,000", "ล้าน"], ["ล้าน", "ดอลลาร์"], ["data", "center"], ["Jensen", "Huang"], ["74", "%"]];
const g = new Intl.Segmenter("th", { granularity: "grapheme" });
const graphemes = (s: string) => [...g.segment(s)].length;

const sweep = LIMITS.map((max) => {
  const cues = displays.flatMap((d, i) =>
    chunkCaptions([{ start: 0, end: 1, display: d, segments: segs[i]! }], { maxGraphemes: max }).map((c, k, all) => ({
      sentence: i + 1, text: c.text, segments: c.segments, graphemes: graphemes(c.text),
      boundaryAfter: k + 1 < all.length ? `${c.segments.at(-1)}|${all[k + 1]!.segments[0]}` : undefined,
    })));
  const badSplits = cues.flatMap((c) => {
    if (!c.boundaryAfter) return [];
    const [a, z] = c.boundaryAfter.split("|");
    return WATCH.filter(([x, y]) => a === x && z === y).map(([x, y]) => `S${c.sentence}: ${x}|${y}`);
  });
  return { max, cues, badSplits };
});

const PLATES = {
  proposed: { left: 120, right: 300, maxW: 660 }, // centred in the rail band x 120..780
  centred480: { left: 300, right: 300, maxW: 480 }, // frame-centred, clear of the rail
  stock: { left: 0, right: 0, maxW: 920 }, // core 9:16 tokens today
};

const c = await openComposition(b.build);
try {
  // A) check times
  const atTimes = [];
  for (const t of report.times) {
    const frame = await c.page.evaluate((at: number) => {
      const h = (window as unknown as { __animtool: { seek(t: number): void } }).__animtool;
      h.seek(at);
      const box = (e: Element) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10); };
      const shown = (e: Element) => {
        for (let n: Element | null = e; n; n = n.parentElement) {
          const cs = getComputedStyle(n);
          if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.01) return false;
        }
        return true;
      };
      const lines = (e: Element) => new Set([...e.querySelectorAll("span.tw")].flatMap((s) => [...s.getClientRects()].map((r) => Math.round(r.top)))).size;
      const wraps = (e: Element) => {
        const sp = [...e.querySelectorAll("span.tw")];
        const out: string[] = [];
        for (let i = 1; i < sp.length; i++) {
          if (Math.round(sp[i]!.getClientRects()[0]!.top) > Math.round(sp[i - 1]!.getClientRects()[0]!.top)) out.push(`${sp[i - 1]!.textContent}/${sp[i]!.textContent}`);
        }
        return out;
      };
      const textBox = (e: Element) => {
        const rs = [...e.querySelectorAll("span.tw")].flatMap((s) => [...s.getClientRects()]);
        if (!rs.length) return undefined;
        return [Math.min(...rs.map((r) => r.left)), Math.min(...rs.map((r) => r.top)), Math.max(...rs.map((r) => r.right)), Math.max(...rs.map((r) => r.bottom))].map((v) => Math.round(v * 10) / 10);
      };
      const cap = document.querySelector(".caption")!;
      const caption = cap.textContent?.trim() && shown(cap) ? { text: cap.textContent, plate: box(cap), textBox: textBox(cap), lines: lines(cap), wraps: wraps(cap) } : undefined;
      const boxes = [...document.querySelectorAll("[data-s2]")].filter(shown).map((e) => ({
        key: (e as HTMLElement).dataset.s2!, box: box(e), textBox: textBox(e), lines: lines(e), wraps: wraps(e),
      }));
      return { caption, boxes };
    }, t);
    const capCross = frame.caption ? crossings(frame.caption.plate as R) : [];
    const boxes = frame.boxes.map((x) => ({ ...x, crossings: crossings((x.key === "headline" ? x.textBox : x.box) as R) }));
    const overlaps = frame.caption
      ? boxes.filter((x) => hit(frame.caption!.plate as R, x.box as R)).map((x) => x.key)
      : [];
    atTimes.push({ t, caption: frame.caption && { ...frame.caption, crossings: capCross }, boxes, captionOverlaps: overlaps });
  }

  // B) sweep: lay each cue out on each plate inside the page (probe element, not the live .caption).
  const measured = [];
  for (const s of sweep) {
    const rows = await c.page.evaluate((cues: { segments: string[] }[], plates: typeof PLATES) => {
      const cap = document.querySelector(".caption") as HTMLElement;
      const probe = document.createElement("div");
      probe.style.cssText = cap.style.cssText;
      probe.style.visibility = "hidden";
      cap.parentElement!.append(probe);
      const one = document.createElement("div");
      one.style.cssText = cap.style.cssText + ";white-space:nowrap;max-width:none;left:0;right:auto;margin:0;visibility:hidden";
      cap.parentElement!.append(one);
      const fill = (el: HTMLElement, segments: string[]) => {
        el.replaceChildren();
        for (const seg of segments) {
          if (seg.trim() === "") { el.append(document.createTextNode(seg)); continue; }
          const sp = document.createElement("span");
          sp.className = "tw"; sp.style.whiteSpace = "nowrap"; sp.textContent = seg; el.append(sp);
        }
      };
      const out = cues.map((cue) => {
        fill(one, cue.segments);
        const cs = getComputedStyle(one);
        const textW = one.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const per: Record<string, { lines: number; plateW: number; plateH: number; brokenWord: boolean; wraps: string[] }> = {};
        for (const [name, p] of Object.entries(plates)) {
          probe.style.left = `${p.left}px`; probe.style.right = `${p.right}px`; probe.style.maxWidth = `${p.maxW}px`;
          fill(probe, cue.segments);
          const spans = [...probe.querySelectorAll("span.tw")];
          const tops = new Set(spans.flatMap((sp) => [...sp.getClientRects()].map((r) => Math.round(r.top))));
          const r = probe.getBoundingClientRect();
          const wr: string[] = [];
          for (let i = 1; i < spans.length; i++) {
            if (Math.round(spans[i]!.getClientRects()[0]!.top) > Math.round(spans[i - 1]!.getClientRects()[0]!.top)) wr.push(`${spans[i - 1]!.textContent}/${spans[i]!.textContent}`);
          }
          per[name] = { lines: tops.size, plateW: Math.round(r.width), plateH: Math.round(r.height), brokenWord: spans.some((sp) => sp.getClientRects().length > 1), wraps: wr };
        }
        return { oneLineTextW: Math.round(textW), per };
      });
      probe.remove(); one.remove();
      return out;
    }, s.cues.map((x) => ({ segments: x.segments })), PLATES);
    measured.push({ ...s, cues: s.cues.map((x, i) => ({ ...x, ...rows[i]! })) });
  }

  const result = { label, yaml, at: new Date().toISOString(), checkTimes: atTimes, sweep: measured };
  const path = join(outDir, `measure-${label}.json`);
  await Bun.write(path, `${JSON.stringify(result, null, 2)}\n`);

  // Summary
  console.log(`== ${label}: ${atTimes.length} check times`);
  for (const a of atTimes) {
    const cap = a.caption ? `cap ${a.caption.lines}L plate[${a.caption.plate.join(",")}] x:${a.caption.crossings.join("+") || "-"}` : "cap -";
    const bx = a.boxes.map((x) => `${x.key}${x.crossings.length ? `x:${x.crossings.join("+")}` : ""}`).join(" ");
    console.log(`t=${a.t.toFixed(3)} ${cap} | ${bx}${a.captionOverlaps.length ? ` | OVERLAP ${a.captionOverlaps.join(",")}` : ""}`);
  }
  for (const s of measured) {
    const dist = (p: string) => {
      const d: Record<number, number> = {};
      for (const x of s.cues) d[x.per[p]!.lines] = (d[x.per[p]!.lines] ?? 0) + 1;
      return Object.entries(d).map(([k, v]) => `${k}L:${v}`).join(" ");
    };
    const widest = s.cues.reduce((m, x) => (x.oneLineTextW > m.oneLineTextW ? x : m));
    console.log(`@${s.max}: ${s.cues.length} cues | proposed ${dist("proposed")} | centred480 ${dist("centred480")} | stock ${dist("stock")} | widest 1-line text ${widest.oneLineTextW}px (${widest.graphemes}g) "${widest.text}" | splits: ${s.badSplits.join("; ") || "none"}`);
  }
  console.log(`-> ${path}`);
} finally {
  await c.close();
}
