// S3 stills + safe-area check (spike only; core through its exports, never edited).
//   bun tools/stills.ts <video.yaml> <outDir> <name> [t1 t2 ...]
// Builds (TTS cache hits only), opens the composition in the HyperFrames Chrome (the `anim check` path), and for
// each time: seek, core audit, a numeric zone check of every visible text box against the S2 union safe area
// (L-shape: x 120..888 for y 288..840, x 120..780 for y 840..1248) plus overlap with the caption plate, then a PNG.
// Default times: the hero frame of each sequence = its last caption cue's end minus 0.12 s (everything landed,
// caption still up). Writes <outDir>/stills/<name>-<i>.png and <outDir>/stills/zones.json; exits 1 on any issue.
import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { buildVideo } from "../../../../../core/src/cli/anim.ts";
import { openComposition } from "../../../../../core/src/check/run.ts";

const [yaml, outArg, name, ...ts] = process.argv.slice(2);
if (!yaml || !outArg || !name) throw new Error("usage: bun stills.ts <video.yaml> <outDir> <name> [t...]");
const outDir = resolve(outArg);
const b = await buildVideo(yaml, outDir);
const seqs = b.timing.sequences;
const caps = b.captions as { start: number; end: number }[];
const times = ts.length
  ? ts.map(Number)
  : seqs.map((s) => {
    const inSeq = caps.filter((c) => c.start >= s.start && c.end <= s.end + 1e-6);
    const last = inSeq.at(-1);
    return Math.round(((last ? last.end : s.end) - 0.12) * 1000) / 1000;
  });

const dir = join(outDir, "stills");
await mkdir(dir, { recursive: true });
const c = await openComposition(b.build);
const results: { t: number; png: string; audit: unknown[]; zones: string[] }[] = [];
try {
  for (const [i, t] of times.entries()) {
    const r = await c.page.evaluate((at: number) => {
      const h = (window as unknown as { __animtool: { seek(t: number): void; audit(t: number): unknown[] } }).__animtool;
      h.seek(at);
      const audit = h.audit(at);
      const shown = (e: Element) => {
        for (let n: Element | null = e; n; n = n.parentElement) {
          const cs = getComputedStyle(n);
          if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.02) return false;
        }
        return true;
      };
      const out: string[] = [];
      const cap = document.querySelector(".caption");
      const capR = cap && (cap.textContent ?? "").trim() ? cap.getBoundingClientRect() : undefined;
      const fmt = (r: DOMRect) => `[${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`;
      const active = [...document.querySelectorAll(".seq")].filter((s) => getComputedStyle(s).visibility === "visible");
      const scopes: Element[] = [...active, ...(cap ? [cap] : [])];
      // Text-on-text overlap between different parts (chip, stamp, headline, card, each chart label, caption).
      const OWNERS = ".fs-chip,.fs-asof,.fs-headline,.fs-watch,.fs-band-label,.fs-series-label,.fs-value-label,.caption";
      const placed: { owner: Element; r: DOMRect; txt: string }[] = [];
      for (const s of scopes) {
        for (const w of s.querySelectorAll("span.tw")) {
          if (!shown(w)) continue;
          const isCap = !!cap && cap.contains(w);
          const owner = w.closest(OWNERS);
          for (const r of w.getClientRects()) {
            if (r.width <= 0 || r.height <= 0) continue;
            if (owner) {
              for (const q of placed) {
                if (q.owner === owner) continue;
                const ix = Math.min(r.right, q.r.right) - Math.max(r.left, q.r.left);
                const iy = Math.min(r.bottom, q.r.bottom) - Math.max(r.top, q.r.top);
                // Glyph boxes carry the Thai line-height: count only a real overlap (> 6 px both ways).
                if (ix > 6 && iy > 6) out.push(`text-overlap ${JSON.stringify((w.textContent ?? "").slice(0, 16))} ${fmt(r)} x ${q.txt} ${fmt(q.r)}`);
              }
              placed.push({ owner, r, txt: JSON.stringify((w.textContent ?? "").slice(0, 16)) });
            }
            const txt = JSON.stringify((w.textContent ?? "").slice(0, 24));
            const where = `${isCap ? "caption" : "text"} ${txt} ${fmt(r)}`;
            if (r.top < 288 - 1) out.push(`above-safe-top ${where}`);
            if (r.left < 120 - 1) out.push(`left-of-safe ${where}`);
            if (r.right > 888 + 1) out.push(`right-of-safe ${where}`);
            if (r.bottom > 840 && r.right > 780 + 1) out.push(`in-rail ${where}`);
            if (r.bottom > 1248 + 1) out.push(`below-safe-bottom ${where}`);
            if (!isCap && r.bottom > 1056 + 1) out.push(`in-caption-band ${where}`);
            if (!isCap && capR && r.left < capR.right && r.right > capR.left && r.top < capR.bottom && r.bottom > capR.top) out.push(`overlaps-caption ${where}`);
          }
        }
      }
      return { audit, zones: out };
    }, t);
    const png = join(dir, `${name}-${i + 1}.png`) as `${string}.png`;
    await c.page.screenshot({ path: png, type: "png" });
    results.push({ t, png, ...r });
    console.log(`t=${t.toFixed(3)} audit=${r.audit.length} zones=${r.zones.length} -> ${png}`);
    for (const z of r.zones) console.log(`  ${z}`);
    for (const a of r.audit) console.log(`  audit ${JSON.stringify(a)}`);
  }
} finally {
  await c.close();
}
await Bun.write(join(dir, "zones.json"), JSON.stringify(results, null, 2));
process.exit(results.some((r) => r.zones.length || r.audit.length) ? 1 : 0);
