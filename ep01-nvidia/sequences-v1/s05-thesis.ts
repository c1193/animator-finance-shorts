// s05-thesis: two panels side by side on one shared scale. Left: "ข่าวเงินลงทุน AI · 5 พ.ย." (Nvidia and the chip
// index both fall hard, the chips harder). Right: "ข่าวของ Nvidia เอง · 12 พ.ย." (Nvidia falls, the chip index and
// the Nasdaq-100 barely move). b10 lands the left panel on "เงินลงทุน AI" / "หุ้นชิปร่วง" and the right header on
// "ข่าวของ Nvidia"; b11 lands each 12 พ.ย. number on its words, with B's marker under "แค่" 0.5% and 0.3%.
// A small, secondary on-screen-only footnote: the Nvidia close pair Oct 6 -> Nov 13 (not spoken).
// Numbers: research/ledger.yaml. Column length = the ledger `value`; every label is hard-coded at 1 dp as the
// script rounds it (never re-derived from the 2-dp value).
import { htmlEl, gsap, place, preroll, svgLayer } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { columnPanels, columnPanelsTexts, type ColumnPanel } from "../../channel/kit/column-chart.ts";
import { markerUnderline, sourceChip } from "../../channel/kit/index.ts";
import { BASE_TEXTS, POS, setup } from "./common.ts";

type PanelData = Omit<ColumnPanel, "titleAt" | "bars"> & { bars: Omit<ColumnPanel["bars"][number], "at">[] };
const AI_DAY: PanelData = {
  id: "ai", title: "ข่าวเงินลงทุน AI", sub: "5 พ.ย.", slotW: 126,
  bars: [
    { id: "nvda", label: "Nvidia", value: -9.26, display: "−9.3%", hero: true }, // c-nov5-nvda
    { id: "sox", label: "หุ้นชิป", value: -12.25, display: "−12.2%" }, // c-nov5-sox
  ],
};
const OWN_NEWS: PanelData = {
  id: "own", title: "ข่าวของ Nvidia เอง", sub: "12 พ.ย.", slotW: 156,
  bars: [
    { id: "nvda", label: "Nvidia", value: -4.34, display: "−4.3%", hero: true }, // c-nov12-nvda
    { id: "sox", label: "หุ้นชิป", value: -0.54, display: "−0.5%" }, // c-nov12-sox
    { id: "ndx", label: "Nasdaq-100", value: -0.3, display: "−0.3%" }, // c-nov12-ndx-close
  ],
};
// On screen only (script.md comment): c-peak $239.24 (Oct 6 close), c-close-1113 $162.85 (Nov 13 close),
// c-drawdown −31.93% -> "≈ −32%".
const PRICE_KEY = "ราคาปิด Nvidia";
const PRICE_PAIR = "$239.24 (6 ต.ค.) → $162.85 (13 พ.ย.) ≈ −32%";
// c-nov5-*: Yahoo Finance (+ StockAnalysis for NVDA); c-nov12-sox/ndx: Investing.com + Yahoo; c-nov12-nvda,
// c-peak, c-close-1113: StockAnalysis + Yahoo.
const SOURCE = "Yahoo Finance · Investing.com · StockAnalysis";

export const texts = [...BASE_TEXTS, PRICE_KEY, PRICE_PAIR, SOURCE, ...columnPanelsTexts([AI_DAY, OWN_NEWS])];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c, beat, look } = setup(root, ctx);
  const D = ctx.duration;
  const at = { ai: c("ai"), fall: c("fall"), own: c("own"), quit: c("quit"), nv12: c("nv12"), sox05: c("sox05"), ndx03: c("ndx03") };
  const b11 = beat("b11").start;

  // Layout: headers from y 300; columns hang from the shared zero line; the footnote and the chip sit under them.
  // The left panel's deepest column (−12.2%) and its label end above the footnote (and left of the rail).
  const chart = columnPanels(ctx, {
    x: POS.stamp.x, y: 300, gap: 40, barW: 84, headH: 120, labelH: 56, depth: 330, mute: look.chart.mute,
    frameAt: 0.25, // the empty two-panel frame shows on "ดูจากตัวเลข"; each title lands on its own words
    panels: [
      { ...AI_DAY, titleAt: at.ai, bars: AI_DAY.bars.map((b, i) => ({ ...b, at: at.fall - 0.05 + i * 0.12 })) },
      {
        ...OWN_NEWS, titleAt: at.own, subAt: at.quit,
        bars: OWN_NEWS.bars.map((b, i) => ({ ...b, at: [at.nv12, at.sox05 - 0.3, at.ndx03 - 0.3][i]! })),
      },
    ],
    duration: D,
  });
  root.append(chart.el);
  place(tl, chart, 0);

  const fx = svgLayer(root, ctx.size, "fs-fx");
  const u1 = markerUnderline(chart.valueBox(1, 1), { at: at.sox05 + 0.5, dur: 0.4, seed: 13, duration: D });
  const u2 = markerUnderline(chart.valueBox(1, 2), { at: at.ndx03 + 0.5, dur: 0.4, seed: 17, duration: D });
  fx.append(u1.el, u2.el);
  place(tl, u1, 0);
  place(tl, u2, 0);

  // Footnote: small and secondary, lands in the pause between b10 and b11, stays to the end.
  const foot = htmlEl("div", `position:absolute;left:${POS.stamp.x}px;top:${880}px;width:${POS.colWRail}px`, "fs-s05-foot");
  foot.dataset.own = "foot";
  const key = htmlEl("div", "white-space:nowrap;color:var(--ink-soft);font:600 var(--fs-chip)/var(--lh-th) var(--font-body)");
  ctx.text.th(key, PRICE_KEY);
  const pair = htmlEl("div", "white-space:nowrap;color:var(--ink);font:600 26px/var(--lh-th) var(--font-num)");
  ctx.text.th(pair, PRICE_PAIR);
  foot.append(key, pair);
  root.append(foot);
  gsap.set(foot, { autoAlpha: 0, y: 10 });
  tl.to(foot, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, b11 - 0.25);

  const chip = sourceChip(ctx, SOURCE, { ...POS.chip, kind: "data", enter: { at: 0.6 }, duration: D });
  root.append(chip.el);
  place(tl, chip, 0);
  return preroll(tl);
}
