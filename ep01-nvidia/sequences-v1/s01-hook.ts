// s01-hook: opens straight on the 9 พ.ย. chart (no intro, sting at t = 0). S&P 500 and Nasdaq-100 draw muted as
// context, the chip index (SOX) lands on "พุ่งเกือบ 7%", and Nvidia (the hero row) lands red on "คือ Nvidia" with
// B's felt-marker loop and the note "ตัวเดียวในดัชนีหุ้นชิปที่ร่วง". On b02 the chart steps down and the question
// headline lands above it on "Nvidia ตัวเดียว…".
// Numbers: research/ledger.yaml. Bar length = the ledger `value`; the label is the script's 1-dp rounding,
// hard-coded (never re-derived from the 2-dp value).
import { gsap, htmlEl, place, preroll, svgLayer } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { asOfStamp, barChart, barChartTexts, headline, markerLoop, sourceChip, type BarSeries } from "../../channel/kit/index.ts";
import { BASE_TEXTS, POS, STAMP_TEXT, setup } from "./common.ts";

/** Series order is the same in every ep01 bar chart: Nvidia, the chip index, then the broad indices. */
const SERIES: BarSeries[] = [
  { id: "nvda", label: "Nvidia", hero: true },
  { id: "sox", label: "หุ้นชิป (SOX)", strong: true },
  { id: "ndx", label: "Nasdaq-100" },
  { id: "spx", label: "S&P 500" },
];
const NOV9 = {
  id: "nov9",
  label: "จันทร์ 9 พ.ย.",
  values: [-4.27, 6.85, 3.4, 2.35], // c-nov9-nvda, c-nov9-sox, c-nov9-ndx, c-nov9-spx (ledger value, bar length only)
  labels: ["−4.3%", "+6.9%", "+3.4%", "+2.3%"], // c-nov9-nvda, c-nov9-sox, c-nov9-ndx, c-nov9-spx (as rounded in the script)
};
const NOTE = "ตัวเดียวในดัชนีหุ้นชิปที่ร่วง"; // c-nov9-only-decliner
const QUESTION = "Nvidia ตัวเดียวลากทั้งตลาดได้จริงไหม"; // title 1 (RULINGS R11), no figures
const SOURCE = "Yahoo Finance · 24/7 Wall St."; // c-nov9-* closes: Yahoo Finance chart API; only-decliner: 24/7 Wall St.

export const texts = [...BASE_TEXTS, NOTE, QUESTION, SOURCE, ...barChartTexts({ series: SERIES, groups: [{ ...NOV9, at: 0 }] })];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { look, tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const at = { sox: c("sox"), nvda: c("nvda"), ask: c("ask") };

  // Layout (world px = screen px; no camera). The question takes two 78 px lines under the stamp; the chart sits
  // under it from b02 on, and is centred in the free space before that (it steps down as the question lands).
  const qY = POS.stamp.y + 60;
  const qH = 2 * 78 * 1.65;
  const chartTop = qY + qH + 12;
  const rowH = 72;
  const headH = 66;
  const chartH = headH + SERIES.length * rowH;
  const chipTop = POS.chip.y - 46;
  const startTop = Math.round((POS.stamp.y + 50 + chipTop) / 2 - chartH / 2);
  const shift = chartTop - startTop;

  // The chart group: bars, labels, the marker loop and the note move together.
  const group = htmlEl("div", `position:absolute;left:0;top:0;width:${ctx.size.w}px;height:${ctx.size.h}px`, "fs-s01-group");
  root.append(group);
  const chart = barChart(ctx, {
    // Full column width: every label sits by the zero line, so only bar ends (marks) can reach the rail zone.
    box: { x: POS.stamp.x, y: chartTop, w: POS.colW, h: 0 },
    series: SERIES,
    // at -0.6: every label has finished fading in by frame 0 (the clip opens on a solid chart); bars use rowAt.
    groups: [{ ...NOV9, at: -0.6, rowAt: [at.nvda, at.sox - 0.05, 0.45, 0.6] }],
    rowH, headH, labelW: 170,
    mute: look.chart.mute,
    valueGap: look.chart.valueGap,
    duration: D,
  });
  group.append(chart.el);
  place(tl, chart, 0);

  const fx = svgLayer(group, ctx.size, "fs-fx");
  // Round Nvidia's bar and its value (not the series label: a wide loop's curve would cut through it).
  const r = chart.markBox(0, 0);
  const loop = markerLoop({ x: r.x - 4, y: r.y + 8, w: r.w + 4, h: r.h - 16 }, { at: at.nvda + 0.45, dur: 0.5, duration: D });
  fx.append(loop.el);
  place(tl, loop, 0);

  const hb = chart.headBox(0);
  const note = htmlEl("div", `position:absolute;left:${hb.x + hb.w}px;top:${hb.y + hb.h / 2}px;white-space:nowrap;`
    + "color:var(--marker);font:600 var(--fs-axis)/var(--lh-th) var(--font-body)", "fs-s01-note");
  note.dataset.own = "note";
  ctx.text.th(note, NOTE);
  group.append(note);
  gsap.set(note, { xPercent: -100, yPercent: -50, autoAlpha: 0, x: 10 });
  tl.to(note, { autoAlpha: 1, x: 0, duration: 0.4, ease: "power3.out" }, at.nvda + 0.75);

  // b01 framing: the group starts centred, and steps down to its b02 place as the question lands.
  gsap.set(group, { y: -shift });
  tl.to(group, { y: 0, duration: 0.6, ease: "power2.inOut" }, at.ask - 0.5);

  // w 690 breaks the question after "ลาก" ("Nvidia ตัวเดียวลาก / ทั้งตลาดได้จริงไหม"), not inside "ทั้งตลาด".
  const q = headline(ctx, QUESTION, { x: POS.stamp.x, y: qY, w: 690, plate: "none", enter: { at: at.ask - 0.05 }, duration: D });
  const stamp = asOfStamp(ctx, STAMP_TEXT, { ...POS.stamp, enter: { at: 0.25, kind: look.stamp }, duration: D });
  const chip = sourceChip(ctx, SOURCE, { ...POS.chip, kind: "data", enter: { at: 0.7 }, duration: D });
  for (const p of [q, stamp, chip]) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
