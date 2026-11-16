// s04-days (storyboard-v2 row s04-days; script v5.1 b09-b12): Part 2's three days, in date order (5 -> 9 -> 12 พ.ย.).
// Zones (R19, channel/kit/tokens.ts ZONE):
//   TOP     y 240..420  the Part 2 date rail (5 · 9 · 12 พ.ย., "ตามเวลาสหรัฐฯ"). It lands on 12 พ.ย. (where Part 1
//           ended) and jumps BACK to 5 พ.ย. on "ย้อนไป", with a marker-pen back arrow; then it moves per line, and dims
//           for the summary (b12). Its stops sit exactly over the chart's panel centres (x 220 / 540 / 860).
//   STAGE   y 440..1290 ONE chart for the whole sequence (channel/kit/move-columns.ts): a panel per date, each with
//           Nvidia (hero, full colour) vs the labelled chip index "หุ้นชิป (SOX)" (muted), one zero line (y 840) and
//           one scale for all three. Columns rise (--up) or hang (--down); names and values sit at the base (STYLE §4),
//           so the 12 พ.ย. panel's labels stay above y 840, clear of the button column. Panels land on their date's
//           cue and each column on the word that names it. The free space beside the chart carries each line's notes,
//           each with its source directly under it:
//             b09  "ตลาดกลัวการลงทุน AI ชะลอ" (c-driver-midterms) where panels 9-12 will be.
//             b10  the Nov 9 guard "วันนั้นทั้งตลาดเด้งแรง (น้ำมันลง)" (c-nov9-context) where panel 12 will be, next to
//                  the +6.9% column, up from just after "วันที่ 9" to the line's end (factcheck-v5 build check); and
//                  "ตัวเดียวในกลุ่มที่ร่วง" (c-nov9-only-decliner) directly under Nvidia's 9 พ.ย. column.
//             b12  the chart stays; "ข่าวเงินลงทุน AI → ลงด้วยกัน" lands over panel 5 (a marker loop round its two
//                  columns, down together) and "ข่าวของ Nvidia เอง → ลงตัวเดียว" lands under panels 9 and 12 (a marker
//                  loop round Nvidia's column on each day, down alone).
//   CAPTION y 1308..1440 engine captions only; nothing is drawn there.
// Every number carries its ledger claim id; labels use the script's rounding at 1 dp, with U+2212 and an explicit +.
import { BEAT, EASE, gsap, htmlEl, n3, padTo, place, preroll, svgLayer, tl0, drawPath, type Box, type Part, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { dateTrack, dateTrackTexts, markerLoop, sourceChip, sticker, stickerHeight, stickerTexts, type StickerLine } from "../../channel/kit/index.ts";
import { moveColumns, moveColumnsTexts } from "../../channel/kit/move-columns.ts";
import { BASE_TEXTS, setup } from "./common.ts";

// ---- TOP: the Part 2 date rail (US trading days; script v5.1 guard "ตามเวลาสหรัฐฯ").
const RAIL = { stops: ["5 พ.ย.", "9 พ.ย.", "12 พ.ย."], label: "ตามเวลาสหรัฐฯ" };

// ---- The chart (research/ledger.yaml). Column length = the ledger value; the label is the script's 1-dp rounding,
// hard-coded (never re-derived: toFixed would print 12.25 as "12.3" and 6.85 as "6.8").
const NVDA = "Nvidia";
const SOX = "หุ้นชิป (SOX)"; // PHLX Semiconductor index: one index per comparison, labelled (factcheck-v5)
const DAYS = [
  { id: "d5", title: "5 พ.ย.", nvda: { v: -9.26, s: "−9.3%" }, sox: { v: -12.25, s: "−12.2%" } }, // c-nov5-nvda, c-nov5-sox (−12.246% from Yahoo closes)
  { id: "d9", title: "9 พ.ย.", nvda: { v: -4.27, s: "−4.3%" }, sox: { v: 6.85, s: "+6.9%" } }, //    c-nov9-nvda, c-nov9-sox (+6.855% from Yahoo closes)
  { id: "d12", title: "12 พ.ย.", nvda: { v: -4.34, s: "−4.3%" }, sox: { v: -0.54, s: "−0.5%" } }, // c-nov12-nvda, c-nov12-sox
] as const;
// Every chart number is in Yahoo Finance (NVDA 5 and 9 พ.ย., SOX all three days) or StockAnalysis (NVDA 5 and 12 พ.ย.).
const SRC_CHART = ["Yahoo Finance ·", "StockAnalysis"]; // two lines: it sits under panel 5 only

// ---- Notes beside the chart.
const FEAR: StickerLine[] = ["ตลาดกลัว", "การลงทุน AI ชะลอ"]; // c-driver-midterms (CNBC 5 Nov: "the AI buildout is poised to slow")
const SRC_FEAR = "CNBC";
const GUARD = ["วันนั้นทั้งตลาด", "เด้งแรง", "(น้ำมันลง)"]; // c-nov9-context (NST wire: stocks rallied as oil fell)
const SRC_GUARD = "NST · 24/7 Wall St.";
const ALONE: StickerLine[] = ["ตัวเดียว", "ในกลุ่มที่ร่วง"]; // c-nov9-only-decliner ("Nvidia was the only stock in that index to fall")
const SRC_ALONE = "24/7 Wall St. · NST";
// ---- b12: the summary (analysis over c-nov5-sox, c-nov9-only-decliner, c-nov12-sox; no new figures).
const TOGETHER: StickerLine[] = ["→ ลงด้วยกัน"];
const TOGETHER_TAB = { who: "ข่าวเงินลงทุน AI" };
const ALONE_SUM: StickerLine[] = ["→ ลงตัวเดียว"];
const ALONE_SUM_TAB = { who: "ข่าวของ Nvidia เอง" };

export const texts = [
  ...BASE_TEXTS,
  ...dateTrackTexts(RAIL),
  ...moveColumnsTexts(DAYS.map((d) => ({ title: d.title, columns: [{ name: NVDA, display: d.nvda.s }, { name: SOX, display: d.sox.s }] }))),
  ...SRC_CHART,
  ...stickerTexts(FEAR), SRC_FEAR,
  ...GUARD, SRC_GUARD,
  ...stickerTexts(ALONE), SRC_ALONE,
  ...stickerTexts(TOGETHER, { tab: TOGETHER_TAB }),
  ...stickerTexts(ALONE_SUM, { tab: ALONE_SUM_TAB }),
];

/**
 * A context note: lines of display type on one paper card (hard shadow, a slight tilt), smaller than a sticker. It
 * carries an on-screen-only guard next to the number it qualifies. Lines are explicit (never wrapped).
 */
function contextNote(ctx: Pick<SequenceCtx, "text">, lines: string[], o: { x: number; y: number; w: number; size: number; at: number; exit?: { at: number }; duration: number }): Part<HTMLDivElement> & { h: number } {
  const padY = 14, padX = 16;
  const h = lines.length * o.size * 1.65 + 2 * padY;
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px;height:${n3(h)}px;box-sizing:border-box;`
    + `padding:${padY}px ${padX}px;background:var(--surface);box-shadow:var(--shadow-hard);rotate:1.2deg;transform-origin:0 0`, "fs-note");
  el.dataset.own = "note";
  for (const l of lines) {
    const e = htmlEl("div", `white-space:nowrap;color:var(--on-surface);font:var(--fw-display) ${n3(o.size)}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-note-line");
    ctx.text.th(e, l);
    el.append(e);
  }
  const tl = tl0();
  gsap.set(el, { autoAlpha: 0, y: -18 });
  tl.to(el, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, o.at);
  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration);
  preroll(tl);
  return { el, tl, h };
}

const union = (a: Box, b: Box): Box => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const t = {
    back: c("back"), d5: c("d5"), fear: c("fear"), nv5: c("nv5"), nv5v: c("nv5v"), sox5: c("sox5"), harder: c("harder"), sox5v: c("sox5v"),
    d9: c("d9"), flip: c("flip"), sox9: c("sox9"), jump: c("jump"), sox9v: c("sox9v"), nv9: c("nv9"), alone: c("alone"),
    d12: c("d12"), resign: c("resign"), sox12: c("sox12"), sox12v: c("sox12v"),
    sum: c("sum"), ai: c("ai"), together: c("together"), own: c("own"),
  };
  const parts: { el: Element; tl: Timeline }[] = [];
  const add = <P extends { el: Element; tl: Timeline }>(p: P): P => { parts.push(p); return p; };

  // ---- TOP: the rail. Lands on 12 พ.ย. (Part 1's last day), then rewinds to 5 พ.ย. ("ย้อนไป").
  const RAIL_X = 70, RAIL_W = 940, RAIL_INSET = 150; // stops at x 220 / 540 / 860 = the panel centres below
  const rewind = t.d5 + 0.35;
  const rail = add(dateTrack(ctx, {
    x: RAIL_X, y: 244, w: RAIL_W, stops: RAIL.stops, label: RAIL.label, inset: RAIL_INSET, at: 0.02,
    steps: [{ stop: 2, at: 0.02 }, { stop: 0, at: rewind }, { stop: 1, at: t.d9 }, { stop: 2, at: t.d12 }],
    duration: D,
  }));

  // ---- STAGE: the chart. Zero line y 840; 27 px per percentage point (−12.25 -> 331 px; +6.85 -> 185 px).
  const ZERO = 840, K = 27;
  const chart = add(moveColumns(ctx, {
    x: 70, y: 452, w: 940, gap: 20, zeroY: ZERO, k: K, barW: 84, baseGap: 16,
    panels: [
      {
        id: "d5", title: DAYS[0].title, at: t.d5 + 0.35,
        columns: [
          { id: "nvda", name: NVDA, value: DAYS[0].nvda.v, display: DAYS[0].nvda.s, hero: true, at: t.nv5, valueAt: t.nv5v },
          { id: "sox", name: SOX, value: DAYS[0].sox.v, display: DAYS[0].sox.s, at: t.harder - 0.1, nameAt: t.sox5, valueAt: t.sox5v },
        ],
      },
      {
        id: "d9", title: DAYS[1].title, at: t.d9 + 0.25,
        columns: [
          { id: "nvda", name: NVDA, value: DAYS[1].nvda.v, display: DAYS[1].nvda.s, hero: true, at: t.nv9 + 0.05, valueAt: t.nv9 + 0.65 },
          { id: "sox", name: SOX, value: DAYS[1].sox.v, display: DAYS[1].sox.s, at: t.jump - 0.1, nameAt: t.sox9, valueAt: t.sox9v + 0.05 },
        ],
      },
      {
        id: "d12", title: DAYS[2].title, at: t.d12 + 0.25,
        columns: [
          { id: "nvda", name: NVDA, value: DAYS[2].nvda.v, display: DAYS[2].nvda.s, hero: true, at: t.resign, valueAt: t.resign + 0.6 },
          { id: "sox", name: SOX, value: DAYS[2].sox.v, display: DAYS[2].sox.s, at: t.sox12 + 0.35, nameAt: t.sox12, valueAt: t.sox12v },
        ],
      },
    ],
    duration: D,
  }));
  // The chart's source, directly under its deepest column (5 พ.ย.), once the first panel's numbers are in.
  const p5 = chart.panelBox(0);
  add(sourceChip(ctx, SRC_CHART, { x: 74, y: p5.y + p5.h + 30, anchor: "top-left", kind: "data", enter: { at: t.sox5v + 0.5 }, duration: D }));

  // ---- b09: the day's fear, where panels 9 and 12 will land (it leaves before they do).
  const FEAR_X = 420, FEAR_Y = 548;
  const fearH = stickerHeight(FEAR, { size: 64 });
  const fearOut = t.d9 - 0.35;
  add(sticker(ctx, FEAR, { x: FEAR_X, y: FEAR_Y, size: 64, at: t.fear + 0.1, exit: { at: fearOut }, duration: D }));
  add(sourceChip(ctx, SRC_FEAR, { x: FEAR_X + 4, y: FEAR_Y + fearH + 12, anchor: "top-left", kind: "data", enter: { at: t.fear + 0.7 }, exit: { at: fearOut }, duration: D }));

  // ---- b10: the guard, where panel 12 will land, right of the +6.9% column. It lands right after panel 9's header
  // ("พอวันที่ 9") and stays to the line's end, so it is up for the whole of the line's claim (factcheck-v5).
  const guardIn = t.d9 + 0.55, guardOut = t.d12 - 0.3;
  const GUARD_X = 706, GUARD_Y = 470;
  const note = add(contextNote(ctx, GUARD, { x: GUARD_X, y: GUARD_Y, w: 300, size: 44, at: guardIn, exit: { at: guardOut }, duration: D }));
  add(sourceChip(ctx, SRC_GUARD, { x: GUARD_X + 4, y: GUARD_Y + note.h + 16, anchor: "top-left", kind: "data", enter: { at: guardIn + 0.6 }, exit: { at: guardOut }, duration: D }));
  // "The only one that fell", directly under Nvidia's 9 พ.ย. column; it stays through 12 พ.ย.
  const aloneOut = t.sum - 0.15;
  const LOW_X = 404, LOW_Y = 978; // under Nvidia's 9 พ.ย. column (it ends at y ~955)
  const aloneH = stickerHeight(ALONE, { size: 64 });
  add(sticker(ctx, ALONE, { x: LOW_X, y: LOW_Y, size: 64, at: t.alone, exit: { at: aloneOut }, duration: D }));
  add(sourceChip(ctx, SRC_ALONE, { x: LOW_X + 4, y: LOW_Y + aloneH + 10, anchor: "top-left", kind: "data", enter: { at: t.alone + 0.6 }, exit: { at: aloneOut }, duration: D }));

  // ---- b12: the summary. The rail dims; the two stickers land, each with its marker loops.
  tl.to(rail.el, { opacity: 0.4, duration: 0.5, ease: "power1.inOut" }, t.sum);
  add(sticker(ctx, TOGETHER, { x: 70, y: 546, size: 64, tab: TOGETHER_TAB, at: t.ai + 0.15, tabAt: t.ai - 0.05, duration: D }));
  add(sticker(ctx, ALONE_SUM, { x: 450, y: 1000, size: 64, tab: ALONE_SUM_TAB, at: t.own + 0.15, tabAt: t.own - 0.05, duration: D }));

  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }

  // ---- fx: the back arrow over the rail ("ย้อนไป"), and the summary's marker loops (columns only, labels clear).
  const fx = svgLayer(root, ctx.size, "fs-fx");
  const lineY = 244 + 46 + 34; // dateTrack: label row 46 px, line 34 px under it
  const back = drawPath(`M${n3(RAIL_X + RAIL_W - RAIL_INSET - 10)} ${n3(lineY - 26)} Q${n3(RAIL_X + RAIL_W / 2)} ${n3(lineY - 92)} ${n3(RAIL_X + RAIL_INSET + 18)} ${n3(lineY - 22)}`, {
    color: "--marker", width: 6, head: true, at: rewind - 0.1, dur: 0.75, ease: "power2.inOut", out: { at: rewind + 1.6, dur: 0.45 }, duration: D,
  });
  const colOnly = (b: Box): Box => ({ x: b.x, y: b.y + 6, w: b.w, h: b.h - 6 });
  const loopA = markerLoop(colOnly(union(chart.colBox(0, 0), chart.colBox(0, 1))), { at: t.together, dur: 0.7, seed: 5, duration: D });
  const loopB1 = markerLoop(colOnly(chart.colBox(1, 0)), { at: t.own + 0.55, dur: 0.5, seed: 9, duration: D });
  const loopB2 = markerLoop(colOnly(chart.colBox(2, 0)), { at: t.own + 0.85, dur: 0.5, seed: 12, duration: D });
  for (const p of [back, loopA, loopB1, loopB2]) {
    fx.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
