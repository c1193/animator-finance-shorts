// Shot 2: the thesis chart. One-day moves on Nov 5 and Nov 9 (ledger c-nov5-*, c-nov9-*), NVDA as the hero row.
// The 9 พ.ย. band (narrated in shot 1) draws as the shot opens; the 5 พ.ย. band draws on its cue. Look B adds a
// felt-marker loop round the 5 พ.ย. Nvidia row. No as-of stamp here: the chart's dates carry its time, and the
// height goes to the bars (the stamp opens shot 1 and returns on the watch card).
import { place, preroll, svgLayer } from "../../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";
import { barChart, barChartTexts, headline, markerLoop, sourceChip } from "../../../channel/kit/index.ts";
import { CHART_GROUPS, CHART_SERIES, CHART_SOURCE, CHART_TITLE } from "../data.ts";
import { BASE_TEXTS, POS, setup } from "./common.ts";

export const texts = [...BASE_TEXTS, CHART_TITLE, CHART_SOURCE, ...barChartTexts({ series: CHART_SERIES, groups: CHART_GROUPS.map((g) => ({ ...g, at: 0 })) })];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { look, tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const at: Record<string, number> = { nov5: c("nov5"), nov9: 0.45 };

  const title = headline(ctx, CHART_TITLE, { x: POS.stamp.x, y: look.chart.titleY, w: POS.colW, size: "title", enter: { at: 0.15 }, duration: D });
  const chart = barChart(ctx, {
    box: { x: POS.stamp.x, y: look.chart.y, w: POS.colWRail, h: 0 },
    series: CHART_SERIES,
    groups: CHART_GROUPS.map((g) => ({ ...g, at: at[g.id]! })),
    rowH: 57, headH: 60, bandGap: 22,
    mute: look.chart.mute,
    valueGap: look.chart.valueGap,
    renderer: look.chart.renderer,
    duration: D,
  });
  const chip = sourceChip(ctx, CHART_SOURCE, { ...POS.chip, kind: "data", enter: { at: 0.8 }, duration: D });
  const parts = [chart, title, chip];
  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }
  if (look.chart.marker) {
    const fx = svgLayer(root, ctx.size, "fs-fx");
    const r = chart.rowBox(0, 0);
    const loop = markerLoop({ x: r.x - 4, y: r.y + 2, w: r.w + 8, h: r.h - 4 }, { at: Math.min(at.nov5! + 0.55, D - 0.6), dur: 0.5, duration: D });
    fx.append(loop.el);
    place(tl, loop, 0);
  }
  return preroll(tl);
}
