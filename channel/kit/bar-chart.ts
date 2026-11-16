// barChart(): grouped horizontal bars for 9:16 (one band per group, one row per series), shared scale, negative
// values, drawn on a cue per group, value labels at the bar ends, Thai text through ctx.text.th.
//
// Geometry is computed here (never measured): the chart owns layout, labels and timing; the bar MARKS are a
// pluggable renderer. flatBars() (DOM) is the default; a look may pass a 3D renderer (three.js) that draws the same
// geometry and projects label anchors. The whole chart is ONE setter driven by a 0 -> duration tween, so every
// frame is a pure function of t (seek-safe, events or not), including a WebGL renderer that must redraw per frame.
import { gsap, htmlEl, n3, preroll, tl0, type Box, type Part, type Pt } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface BarSeries {
  id: string;
  label: string;
  /** The series the story is about: full-strength bars and a bold label; the rest are muted. */
  hero?: boolean;
  /** Full-strength bars without the hero's label weight (a second series the story needs at full colour). */
  strong?: boolean;
}

export interface BarGroup {
  id: string;
  /** Band title, e.g. "5 พ.ย.". */
  label: string;
  /** One value per series (bar length). */
  values: number[];
  /** One display label per series, pre-formatted (e.g. "−12.2%"), listed in texts. Never re-derived here. */
  labels: string[];
  /** Sequence time this band starts drawing (and its series labels show). */
  at: number;
  /**
   * Optional per-row draw start (sequence s), one per series: lets each bar land on its own word while the band's
   * labels show at `at`. Default: at + row * stagger.
   */
  rowAt?: number[];
  /** Optional time the band title shows (default: at - 0.25). */
  bandAt?: number;
}

export interface BarChartOpts {
  /** Chart area (world px). Width is used fully; height follows rowH/headH (see `height`). */
  box: Box;
  series: BarSeries[];
  groups: BarGroup[];
  /** Row pitch and band-title height (px). */
  rowH?: number;
  headH?: number;
  /** Gap between bands (px). */
  bandGap?: number;
  /** Series-label column and the space a value label needs (px). */
  labelW?: number;
  valueW?: number;
  /**
   * Where value labels sit. end: beyond each bar's end (space reserved on both sides of the plot).
   * base: just across the zero line on the row's empty side (each row has one bar, so that side is always free),
   * which gives the bars almost the whole width: the default for 9:16.
   */
  values?: "end" | "base";
  /** Gap between a value label and the bar end / zero line (px). */
  valueGap?: number;
  /** Bar thickness as a fraction of rowH. */
  thick?: number;
  /** Value domain (default: data range, always including 0). */
  domain?: [number, number];
  /** Bar growth (s) and stagger between rows of a band (s). */
  drawDur?: number;
  stagger?: number;
  /** How strongly non-hero bars mix toward --ground (0..1). */
  mute?: number;
  renderer?: BarRenderer;
  /** Required: the driver spans [0, duration] (the sequence's ctx.duration). */
  duration: number;
}

/** One bar in world px. `len` is signed: negative bars run left of the zero line. */
export interface BarGeom {
  g: number;
  s: number;
  value: number;
  dir: "up" | "down";
  hero: boolean;
  /** Full colour (hero or strong). */
  full: boolean;
  zeroX: number;
  len: number;
  yc: number;
  thick: number;
}

export interface BarFrame {
  box: Box;
  size: { w: number; h: number };
  zeroX: number;
  /** World y span of the plotted rows (for zero rules / backdrops). */
  rows: { top: number; bottom: number }[];
  mute: number;
  /** The chart's duration (s): renderers that move a camera spread the move over it. */
  duration: number;
}

export interface BarMarks {
  /** Appended by the chart under its labels. */
  el: Element;
  /** Writes the marks for chart time t, given each bar's growth 0..1 (index-aligned with the geometry). Pure. */
  draw(progress: number[], t: number): void;
  /** Screen position of a world point at time t (3D renderers project; flat marks are identity). */
  project?(p: Pt, t: number): Pt;
}

export type BarRenderer = (bars: BarGeom[], frame: BarFrame) => BarMarks;

export interface BarChart extends Part<HTMLDivElement> {
  bars: BarGeom[];
  /** Total height used (px), from box.y. */
  height: number;
  /** World box of series row (g, s): for annotations. */
  rowBox(g: number, s: number): Box;
  /** World box of band g's title row (for a note set beside the band title). */
  headBox(g: number): Box;
  /** World box of bar (g, s) plus the space reserved for its value label (valueW): a marker loop's target. */
  markBox(g: number, s: number): Box;
  /** Zero line x (world px). */
  zeroX: number;
}

/** Every string the chart renders: spread into the sequence's texts. */
export function barChartTexts(o: Pick<BarChartOpts, "series" | "groups">): string[] {
  return [...o.series.map((s) => s.label), ...o.groups.flatMap((g) => [g.label, ...g.labels])];
}

/** Default marks: flat DOM bars with a rounded data end, scaled from the zero line. */
export const flatBars: BarRenderer = (bars, frame) => {
  const el = htmlEl("div", `position:absolute;left:0;top:0;width:${frame.size.w}px;height:${frame.size.h}px;pointer-events:none`, "fs-bars-flat");
  for (const r of frame.rows) {
    el.append(htmlEl("div", `position:absolute;left:${n3(frame.zeroX - 1)}px;top:${n3(r.top)}px;width:2px;height:${n3(r.bottom - r.top)}px;background:var(--rule)`, "fs-zero"));
  }
  const marks = bars.map((b) => {
    const x = b.len < 0 ? b.zeroX + b.len : b.zeroX;
    const fill = b.full ? `var(--${b.dir})` : `color-mix(in oklab, var(--${b.dir}), var(--ground) ${Math.round(frame.mute * 100)}%)`;
    const radius = b.len < 0 ? "var(--radius-bar) 0 0 var(--radius-bar)" : "0 var(--radius-bar) var(--radius-bar) 0";
    const m = htmlEl("div", `position:absolute;left:${n3(x)}px;top:${n3(b.yc - b.thick / 2)}px;width:${n3(Math.abs(b.len))}px;height:${n3(b.thick)}px;`
      + `background:${fill};border-radius:${radius};transform-origin:${b.len < 0 ? "100%" : "0%"} 50%;transform:scaleX(0)`, "fs-bar");
    el.append(m);
    return m;
  });
  return {
    el,
    draw(progress) {
      progress.forEach((p, i) => { marks[i]!.style.transform = `scaleX(${n3(p)})`; });
    },
  };
};

export function barChart(ctx: Pick<SequenceCtx, "text" | "size">, o: BarChartOpts): BarChart {
  const rowH = o.rowH ?? 54;
  const headH = o.headH ?? 60;
  const bandGap = o.bandGap ?? 26;
  const labelW = o.labelW ?? 168;
  const valueW = o.valueW ?? 112;
  const thick = rowH * (o.thick ?? 0.58);
  const drawDur = o.drawDur ?? 0.75;
  const stagger = o.stagger ?? 0.09;
  const mute = o.mute ?? 0.5;
  const all = o.groups.flatMap((g) => g.values);
  const [lo, hi] = o.domain ?? [Math.min(0, ...all), Math.max(0, ...all)];
  if (!(hi > lo)) throw new Error("barChart: empty domain");
  for (const g of o.groups) {
    if (g.values.length !== o.series.length || g.labels.length !== o.series.length) {
      throw new Error(`barChart: group ${g.id} needs ${o.series.length} values and labels`);
    }
    if (g.rowAt && g.rowAt.length !== o.series.length) throw new Error(`barChart: group ${g.id} rowAt needs ${o.series.length} times`);
  }

  const { x: bx, y: by, w: bw } = o.box;
  const gutter = 14;
  const atBase = (o.values ?? "base") === "base";
  const plotX0 = bx + labelW + gutter + (!atBase && lo < 0 ? valueW : 0);
  const plotX1 = bx + bw - (!atBase && hi > 0 ? valueW : 0);
  // Base labels need valueW on the far side of zero from each bar: widen the domain until both sides fit.
  let dLo = lo, dHi = hi;
  if (atBase) {
    for (let i = 0; i < 4; i++) {
      const kk = (plotX1 - plotX0) / (dHi - dLo);
      if (all.some((v) => v > 0)) dLo = Math.min(dLo, -valueW / kk);
      if (all.some((v) => v < 0)) dHi = Math.max(dHi, valueW / kk);
    }
  }
  const k = (plotX1 - plotX0) / (dHi - dLo);
  const zeroX = plotX0 - dLo * k;

  const bars: BarGeom[] = [];
  const rows: { top: number; bottom: number }[] = [];
  const heads: number[] = [];
  let y = by;
  o.groups.forEach((g, gi) => {
    heads.push(y);
    const top = y + headH;
    rows.push({ top: top + 2, bottom: top + o.series.length * rowH - 2 });
    o.series.forEach((s, si) => {
      const v = g.values[si]!;
      bars.push({ g: gi, s: si, value: v, dir: v < 0 ? "down" : "up", hero: !!s.hero, full: !!(s.hero || s.strong), zeroX, len: v * k, yc: top + si * rowH + rowH / 2, thick });
    });
    y = top + o.series.length * rowH + (gi < o.groups.length - 1 ? bandGap : 0);
  });
  const height = y - by;

  const { w: W, h: H } = ctx.size;
  const el = htmlEl("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`, "fs-bar-chart");
  const marks = (o.renderer ?? flatBars)(bars, { box: o.box, size: ctx.size, zeroX, rows, mute, duration: o.duration });
  el.append(marks.el);
  const labels = htmlEl("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px`, "fs-bar-labels");
  el.append(labels);

  // Labels are positioned by an anchor point + a translate, so a projecting renderer can move them each frame.
  // `column` labels (band and series names) are a flat HUD column: their x stays on the box edge and only their
  // y follows the row (projected at the zero line), so a 3D camera never pushes them out of the safe area.
  type Lab = { el: HTMLDivElement; at: Pt; ax: number; ay: number; show: number; column: boolean };
  const labs: Lab[] = [];
  const addLab = (text: string, css: string, cls: string, at: Pt, ax: number, ay: number, show: number, column = false) => {
    const e = htmlEl("div", `position:absolute;left:0;top:0;white-space:nowrap;line-height:var(--lh-th);${css}`, cls);
    ctx.text.th(e, text);
    labels.append(e);
    labs.push({ el: e, at, ax, ay, show, column });
  };
  const rowStart = (g: BarGroup, si: number) => g.rowAt?.[si] ?? g.at + si * stagger;
  o.groups.forEach((g, gi) => {
    const hy = heads[gi]!;
    addLab(g.label, "color:var(--ink);font:var(--fw-display) var(--fs-band)/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)",
      "fs-band-label", { x: bx, y: hy + headH / 2 }, 0, -50, g.bandAt ?? g.at - 0.25, true);
    o.series.forEach((s, si) => {
      const b = bars[gi * o.series.length + si]!;
      addLab(s.label, `color:var(${s.hero ? "--ink" : "--ink-soft"});font:${s.hero ? 700 : 600} var(--fs-axis)/var(--lh-th) var(--font-body)`,
        "fs-series-label", { x: bx, y: b.yc }, 0, -50, g.at - 0.1 + si * stagger, true);
      const neg = b.len < 0;
      const gap = o.valueGap ?? 12;
      const anchor = atBase ? { x: b.zeroX + (neg ? gap : -gap), y: b.yc } : { x: b.zeroX + b.len + (neg ? -gap : gap), y: b.yc };
      const ax = atBase ? (neg ? 0 : -100) : (neg ? -100 : 0);
      addLab(g.labels[si]!, `color:var(--ink);font:${s.hero ? 700 : 600} var(--fs-value)/var(--lh-th) var(--font-num)`,
        "fs-value-label", anchor, ax, -50, rowStart(g, si) + drawDur * 0.7);
    });
  });

  const ease = gsap.parseEase("power3.out");
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const draw = (t: number) => {
    const prog = bars.map((b, i) => {
      const g = o.groups[b.g]!;
      return ease(clamp01((t - rowStart(g, i % o.series.length)) / drawDur));
    });
    marks.draw(prog, t);
    for (const l of labs) {
      let p = l.at;
      if (marks.project) p = l.column ? { x: l.at.x, y: marks.project({ x: zeroX, y: l.at.y }, t).y } : marks.project(l.at, t);
      const a = clamp01((t - l.show) / 0.25);
      l.el.style.transform = `translate(${n3(p.x)}px, ${n3(p.y)}px) translate(${l.ax}%, ${l.ay}%)`;
      l.el.style.opacity = n3(a);
      l.el.style.visibility = a > 0 ? "visible" : "hidden";
    }
  };
  let cur = 0;
  const drive = { get t() { return cur; }, set t(v: number) { cur = v; draw(v); } };
  draw(0);
  const tl = tl0();
  tl.fromTo(drive, { t: 0 }, { t: o.duration, duration: o.duration, ease: "none", immediateRender: false }, 0);
  preroll(tl);

  return {
    el, tl, bars, height, zeroX,
    headBox(g) {
      return { x: bx, y: heads[g]!, w: bw, h: headH };
    },
    markBox(g, s) {
      const b = bars[g * o.series.length + s]!;
      const gap = o.valueGap ?? 12;
      const barX0 = Math.min(b.zeroX, b.zeroX + b.len);
      const barX1 = Math.max(b.zeroX, b.zeroX + b.len);
      const neg = b.len < 0;
      const labX0 = atBase ? (neg ? b.zeroX + gap : b.zeroX - gap - valueW) : (neg ? barX0 - gap - valueW : barX1 + gap);
      const labX1 = labX0 + valueW;
      const x0 = Math.min(barX0, labX0);
      const x1 = Math.max(barX1, labX1);
      return { x: x0, y: b.yc - rowH / 2, w: x1 - x0, h: rowH };
    },
    rowBox(g, s) {
      const b = bars[g * o.series.length + s]!;
      return { x: bx, y: b.yc - rowH / 2, w: bw, h: rowH };
    },
  };
}
