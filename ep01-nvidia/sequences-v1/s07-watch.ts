// s07-watch: the watch point (storyboard row s07). Beats b15 (when / what), b16 (guidance vs consensus), b17 (the
// 14-week Q4). The watch card holds the top of the frame for the whole sequence; the panel under it changes per beat:
// b16 a zero-based pair of bars (108.0 vs 108.9 really are almost the same length: no truncated axis, no derived gap
// figure), b17 the week strip (13 normal weeks + the extra one).
// Ledger: c-earnings-thai-time, c-q3fy27-period (card rows); c-q3-rev-guide, c-consensus-rev-lseg (pair);
// c-fy27-53wk-q4-14wk (strip).
import { BEAT, EASE, gsap, htmlEl, n3, padTo, place, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { asOfStamp, sourceChip, watchCard, watchCardTexts, type WatchRow } from "../../channel/kit/index.ts";
import { weekStrip, weekStripTexts } from "../../channel/kit/week-strip.ts";
import { BASE_TEXTS, POS, STAMP_TEXT, setup } from "./common.ts";

const ROWS: Omit<WatchRow, "at">[] = [
  // Narration order: when, then what (the card keeps its tab, keys and rules; rows read top-down as spoken).
  { key: "when", value: "เช้ามืดพุธ 18 พ.ย. ~04:20 น. (เวลาไทย)" }, // c-earnings-thai-time
  { key: "what", value: "งบไตรมาส 3 ปีงบ 2027 (ราว ส.ค.–ต.ค. 2026)" }, // c-q3fy27-period
];

/** b16 pair. value = ledger `value` (USD bn, bar length only); figure = the on-screen label, never re-derived. */
const PAIR = [
  { label: "guidance ของ Nvidia", figure: "108,000 ล้านดอลลาร์", value: 108, hero: true }, // c-q3-rev-guide
  { label: "ค่าเฉลี่ยนักวิเคราะห์ (LSEG)", figure: "108,900 ล้านดอลลาร์", value: 108.9, hero: false }, // c-consensus-rev-lseg
] as const;

// c-fy27-53wk-q4-14wk: Q4 FY2027 = 14 weeks vs 13 for a normal quarter.
const STRIP = {
  title: ["ไตรมาส 4", "= 14 สัปดาห์"],
  extraText: "14",
  baseLabel: "ปกติ 13 สัปดาห์",
} as const;

/** Source chips, one per beat (ledger publishers). */
const SRC = {
  b15: "NVIDIA", // c-earnings-thai-time (NVIDIA 8-K ex. 99.1), c-q3fy27-period (NVIDIA)
  b16: "NVIDIA · CNBC (LSEG)", // c-q3-rev-guide (NVIDIA), c-consensus-rev-lseg (CNBC citing LSEG)
  b17: "NVIDIA · SEC EDGAR (10-Q)", // c-fy27-53wk-q4-14wk (NVIDIA / SEC EDGAR)
} as const;

export const texts = [
  ...BASE_TEXTS,
  ...watchCardTexts(ROWS),
  ...PAIR.flatMap((p) => [p.label, p.figure]),
  ...weekStripTexts({ title: STRIP.title.map((t) => ({ text: t, at: 0 })), baseLabel: { text: STRIP.baseLabel, at: 0 }, extraText: STRIP.extraText }),
  ...Object.values(SRC),
];

/** Zero-based horizontal pair: label line, then a bar with its figure inside. Bars share one scale. */
function pairBars(ctx: Pick<SequenceCtx, "text">, o: {
  x: number; y: number; w: number; rows: { label: string; figure: string; value: number; hero: boolean; labelAt: number; at: number }[];
  exit: number; duration: number;
}): Part<HTMLDivElement> & { height: number } {
  const labelH = 44;
  const barH = 58;
  const rowGap = 16;
  const max = Math.max(...o.rows.map((r) => r.value));
  const el = htmlEl("div", "position:absolute;left:0;top:0;width:0;height:0", "fs-pair");
  const tl = tl0();
  gsap.set(el, { autoAlpha: 1 });
  let y = o.y;
  const barsTop = o.y + labelH;
  for (const r of o.rows) {
    const lab = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(y)}px;white-space:nowrap;`
      + `color:var(${r.hero ? "--ink" : "--ink-soft"});font:${r.hero ? 700 : 600} var(--fs-axis)/var(--lh-th) var(--font-body)`, "fs-pair-label");
    ctx.text.th(lab, r.label);
    const len = (o.w * r.value) / max;
    const bar = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(y + labelH)}px;width:${n3(len)}px;height:${barH}px;`
      + `background:${r.hero ? "var(--accent)" : "color-mix(in oklab, var(--ink), var(--ground) 28%)"};border-radius:0 var(--radius-bar) var(--radius-bar) 0;transform-origin:0% 50%`, "fs-pair-bar");
    const fig = htmlEl("div", `position:absolute;left:${n3(o.x + 20)}px;top:${n3(y + labelH)}px;height:${barH}px;display:flex;align-items:center;white-space:nowrap;`
      + `color:var(${r.hero ? "--on-accent" : "--surface"});font:700 var(--fs-card-body)/1 var(--font-num)`, "fs-pair-figure");
    const figT = htmlEl("span", "line-height:var(--lh-th)", "");
    ctx.text.th(figT, r.figure);
    fig.append(figT);
    el.append(lab, bar, fig);
    gsap.set(lab, { autoAlpha: 0, x: -14 });
    tl.to(lab, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, r.labelAt);
    gsap.set(bar, { scaleX: 0 });
    tl.to(bar, { scaleX: 1, duration: 0.8, ease: "power3.out" }, r.at);
    gsap.set(fig, { autoAlpha: 0 });
    tl.to(fig, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, r.at + 0.45);
    y += labelH + barH + rowGap;
  }
  const bottom = y - rowGap;
  // Zero line: both bars start on it (the scale is honest), drawn with the first label.
  const zero = htmlEl("div", `position:absolute;left:${n3(o.x - 1)}px;top:${n3(barsTop - 6)}px;width:3px;height:${n3(bottom - barsTop + 12)}px;background:var(--ink)`, "fs-pair-zero");
  el.prepend(zero);
  gsap.set(zero, { autoAlpha: 0 });
  tl.to(zero, { autoAlpha: 1, duration: 0.25, ease: "none" }, o.rows[0]!.labelAt);
  tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit);
  padTo(tl, o.duration);
  preroll(tl);
  return { el, tl, height: bottom - o.y };
}

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  const b15 = beat("b15"), b16 = beat("b16"), b17 = beat("b17");
  const PANEL_Y = 766;

  const stamp = asOfStamp(ctx, STAMP_TEXT, { ...POS.stamp, enter: { at: 0.1, kind: "fade" }, duration: D });
  const card = watchCard(ctx, {
    x: POS.stamp.x, y: 448, w: POS.colW,
    rows: [{ ...ROWS[0]!, at: b15.start + 0.3 }, { ...ROWS[1]!, at: c("what") }],
    enter: { at: Math.max(0.05, b15.start - 0.1) },
    duration: D,
  });

  const pair = pairBars(ctx, {
    x: POS.stamp.x, y: PANEL_Y, w: POS.colWRail,
    rows: [
      { ...PAIR[0], labelAt: b16.start + 0.1, at: c("guide") },
      { ...PAIR[1], labelAt: c("analysts"), at: c("cons") },
    ],
    exit: b17.start - 0.1,
    duration: D,
  });

  const strip = weekStrip(ctx, {
    x: POS.stamp.x, y: PANEL_Y, w: POS.colWRail,
    count: 14, base: 13, titleH: 68, blockH: 64,
    title: [{ text: STRIP.title[0], at: b17.start + 0.25 }, { text: STRIP.title[1], at: c("w14"), tone: "accent" }],
    at: c("q4"), extraAt: c("w14"), extraText: STRIP.extraText,
    baseLabel: { text: STRIP.baseLabel, at: c("normal") },
    duration: D,
  });

  const chip15 = sourceChip(ctx, SRC.b15, { ...POS.chip, kind: "data", enter: { at: b15.start + 0.9 }, exit: { at: c("guide") - 0.1 }, duration: D });
  const chip16 = sourceChip(ctx, SRC.b16, { ...POS.chip, kind: "data", enter: { at: c("guide") + 0.2 }, exit: { at: b17.start - 0.15 }, duration: D });
  const chip17 = sourceChip(ctx, SRC.b17, { ...POS.chip, kind: "data", enter: { at: c("q4") + 0.3 }, duration: D });

  for (const p of [card, stamp, pair, strip, chip15, chip16, chip17]) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
