// s04-nov5: b08 = the 5 พ.ย. one-day bars. S&P 500 and Nasdaq-100 fall (muted) on "ร่วงหนัก", Nvidia lands on
// "Nvidia ลง", and the chip index (SOX) lands on "ลงหนักกว่า", visibly longer than Nvidia's bar, with B's marker
// loop on "ถึง 12%". The point: the whole group fell, and more than Nvidia.
// b09 = data-center b-roll as a B photo print, then pasted paper strips: the label on "โหวตค้าน", "40" on "40" and
// "/41" on "41" (Ballotpedia via CNBC).
// Footage: register fx-04, live window 4.53-6.27 s (s04-nov5.extra.yaml `media`): the dark DGX aisle, between the
// source's cuts at 4.500 and 6.300. It plays as the print drops, then holds its last frame under the push.
// Numbers: research/ledger.yaml. Bar length = the ledger `value`; labels are the script's 1-dp rounding, hard-coded.
import { gsap, htmlEl, place, preroll, svgLayer } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { bigFigure, bigFigureTexts } from "../../channel/kit/big-figure.ts";
import { barChart, barChartTexts, footageFrame, headline, markerLoop, sourceChip, type BarSeries } from "../../channel/kit/index.ts";
import { BASE_TEXTS, POS, setup } from "./common.ts";

/** Same series order as every ep01 bar chart. */
const SERIES: BarSeries[] = [
  { id: "nvda", label: "Nvidia", hero: true },
  { id: "sox", label: "หุ้นชิป (SOX)", strong: true },
  { id: "ndx", label: "Nasdaq-100" },
  { id: "spx", label: "S&P 500" },
];
const NOV5 = {
  id: "nov5",
  label: "5 พ.ย.",
  values: [-9.26, -12.25, -6.36, -4.36], // c-nov5-nvda, c-nov5-sox, c-nov5-ndx, c-nov5-spx (ledger value, bar length only)
  labels: ["−9.3%", "−12.2%", "−6.4%", "−4.4%"], // c-nov5-nvda, c-nov5-sox, c-nov5-ndx, c-nov5-spx (1 dp; script says "12%")
};
const CHART_SOURCE = "Yahoo Finance · CNBC"; // c-nov5-*: Yahoo Finance chart API closes; CNBC (Nov 5) corroborates NVDA
// The spoken "Nasdaq ร่วงแรงสุดตั้งแต่เมษายน 2025" is the Nasdaq Composite, not the Nasdaq-100 row: a secondary line
// under the chart names it. c-nov5-nasdaq: −5.5%, worst day since April 2025 (CNBC; Yahoo ^IXIC closes, same chip).
const COMPOSITE = "Nasdaq Composite −5.5% · แย่สุดตั้งแต่ เม.ย. 2025";

const BALLOT_LABEL = "ประชามติท้องถิ่นที่โหวตค้าน data center"; // c-ballot-measures
const FIGURE = [{ text: "40" }, { text: "/41" }]; // c-ballot-measures: 40 of 41 local measures went against data centers
const BALLOT_SOURCE = "Ballotpedia (via CNBC)"; // c-ballot-measures: CNBC citing Ballotpedia
const FOOTAGE_CREDIT = "NVIDIA · 10 Years of NVIDIA DGX"; // register fx-04 credit

export const texts = [
  ...BASE_TEXTS, CHART_SOURCE, COMPOSITE, BALLOT_LABEL, BALLOT_SOURCE, FOOTAGE_CREDIT, ...bigFigureTexts(FIGURE),
  ...barChartTexts({ series: SERIES, groups: [{ ...NOV5, at: 0 }] }),
];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { look, tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  const at = { mkt: c("mkt"), nv: c("nv"), sox: c("sox"), sox12: c("sox12"), nasdaq: c("nasdaq"), dc: c("dc"), n40: c("n40"), n41: c("n41") };
  const b09 = beat("b09").start;

  // ---- b08: the chart, centred in the free column between the top of the safe area and the chip.
  const rowH = 76;
  const headH = 66;
  const chartH = headH + SERIES.length * rowH;
  const top = Math.round((POS.stamp.y + POS.chip.y - 46) / 2 - chartH / 2);
  const chart = barChart(ctx, {
    box: { x: POS.stamp.x, y: top, w: POS.colW, h: 0 },
    series: SERIES,
    groups: [{ ...NOV5, at: 0.3, rowAt: [at.nv, at.sox, at.mkt - 0.05, at.mkt + 0.07] }],
    rowH, headH, labelW: 170, valueW: 136, // "−12.2%" is ~117 px at --fs-value
    mute: look.chart.mute,
    valueGap: look.chart.valueGap,
    duration: D,
  });
  const chip = sourceChip(ctx, CHART_SOURCE, { ...POS.chip, kind: "data", enter: { at: 0.6 }, duration: D });
  root.append(chart.el, chip.el);
  const fx = svgLayer(root, ctx.size, "fs-fx");
  // Round the SOX bar (it starts left of Nvidia's) and its value; not the series label.
  const r = chart.markBox(0, 1);
  const loop = markerLoop({ x: r.x - 4, y: r.y + 8, w: r.w + 4, h: r.h - 16 }, { at: at.sox12 + 0.1, dur: 0.5, seed: 5, duration: D });
  fx.append(loop.el);
  for (const p of [chart, loop, chip]) place(tl, p, 0);
  // Secondary line under the chart (row-label size or less, --ink-soft), on the spoken "Nasdaq". Below y 840, so it
  // stays inside the narrow rail column.
  const comp = htmlEl("div", `position:absolute;left:${POS.stamp.x}px;top:${top + chartH + 14}px;width:${POS.colWRail}px;white-space:nowrap;`
    + "color:var(--ink-soft);font:600 26px/var(--lh-th) var(--font-body)", "fs-s04-composite");
  comp.dataset.own = "composite";
  ctx.text.th(comp, COMPOSITE);
  root.append(comp);
  gsap.set(comp, { autoAlpha: 0, y: 10 });
  tl.to(comp, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, at.nasdaq - 0.05);
  // The print covers the chart; fade the chart a beat earlier so nothing peeks past the tilted print.
  const out = b09 - 0.5;
  tl.to([chart.el, fx, comp], { autoAlpha: 0, duration: 0.3, ease: "power2.in" }, out);
  chip.out(tl, out);

  // ---- b09: the photo print drops in, then the strips land on their words.
  const f = look.footage;
  const pic = footageFrame({
    media: { ctx, id: "fx-04", at: Math.max(0, b09 - 0.3) },
    box: f.box, focus: { x: 0.5, y: 0.45 }, variant: f.variant, sill: f.sill,
    push: { at: b09 - 0.3, dur: D - (b09 - 0.3), from: f.push.from, to: f.push.to },
    enter: { at: b09 - 0.3, kind: f.enter }, duration: D,
  });
  const credit = sourceChip(ctx, FOOTAGE_CREDIT, { x: POS.stamp.x + 16, y: f.box.y + 36, anchor: "top-left", kind: "media", enter: { at: b09 + 0.4 }, duration: D });
  // Bottom-up stack above the data chip: the label (two 44 px lines, the narrow rail column), then the figure.
  const labelY = POS.chip.y - 46 - 16 - 2 * 44 * 1.65 - 14;
  // w 590 breaks after "โหวตค้าน", keeping "data center" on one line (761 px in all).
  const label = headline(ctx, BALLOT_LABEL, { x: POS.stamp.x, y: labelY, w: 590, size: "title", plate: "surface", enter: { at: at.dc - 0.05 }, duration: D });
  const figSize = 168;
  const fig = bigFigure(ctx, [{ ...FIGURE[0]!, at: at.n40 - 0.05 }, { ...FIGURE[1]!, at: at.n41 - 0.05 }],
    { x: POS.stamp.x, y: labelY - figSize * 1.3 - 18, size: figSize, plate: "surface", duration: D });
  const src = sourceChip(ctx, BALLOT_SOURCE, { ...POS.chip, kind: "data", enter: { at: at.dc + 0.3 }, duration: D });
  for (const p of [pic, credit, fig, label, src]) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
