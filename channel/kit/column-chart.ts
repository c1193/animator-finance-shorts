// columnPanels(): side-by-side panels of vertical columns on ONE shared scale, for 9:16 "this day vs that day"
// comparisons. Each panel has a ruled header (title + optional sub line, e.g. a date), a row of series labels, a
// zero line, and columns that hang DOWN from it (one-day falls). Every column lands on its own sequence time; its
// value label sits under the column end. Values must be <= 0 (rising columns are not needed yet: it throws).
// Like barChart, the whole chart is ONE setter driven by a 0 -> duration tween (seek-safe), and geometry is computed,
// never measured. Labels are pre-formatted by the caller (never re-derived from the value).
import { BEAT, EASE, gsap, htmlEl, n3, padTo, preroll, tl0, type Box, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface ColumnBar {
  id: string;
  /** Series label above the column (listed in texts). */
  label: string;
  /** Column length (<= 0). */
  value: number;
  /** Value label under the column end, pre-formatted (e.g. "−0.5%"), listed in texts. */
  display: string;
  /** Bold series label (the story's series). */
  hero?: boolean;
  /** Mix the column toward --ground (context series). */
  muted?: boolean;
  /** Sequence time the column starts growing. */
  at: number;
}

export interface ColumnPanel {
  id: string;
  title: string;
  /** Second header line (e.g. a date), in --ink-soft. */
  sub?: string;
  titleAt: number;
  /** Default: titleAt. */
  subAt?: number;
  /** Series labels show at this time (default: titleAt + 0.1). */
  labelsAt?: number;
  /** Width of one column slot (px); the panel is bars.length slots wide. */
  slotW: number;
  bars: ColumnBar[];
}

export interface ColumnPanelsOpts {
  /** Top-left of the first panel's header rule (world px). */
  x: number;
  y: number;
  panels: ColumnPanel[];
  /** Gap between panels (px). Default 40. */
  gap?: number;
  /** Column width (px). Default 84. */
  barW?: number;
  /** Header block (rule + title + sub) and series-label row heights (px). */
  headH?: number;
  labelH?: number;
  /** Column length (px) of the largest |value| (or of `maxAbs`). */
  depth: number;
  maxAbs?: number;
  /** Gap between a column end and its value label (px). Default 8. */
  valueGap?: number;
  /** The empty frame (every panel's header rule and zero line) fades in at this time. Default 0. */
  frameAt?: number;
  drawDur?: number;
  mute?: number;
  duration: number;
}

export interface ColumnPanels extends Part<HTMLDivElement> {
  /** Zero line y (world px). */
  zeroY: number;
  /** Value label box of column (p, b), estimated (centre x, top under the column end, --fs-value line). */
  valueBox(p: number, b: number): Box;
  /** Panel p's x range. */
  panelBox(p: number): Box;
}

/** Every string the chart renders: spread into the sequence's texts. */
export function columnPanelsTexts(panels: { title: string; sub?: string; bars: Pick<ColumnBar, "label" | "display">[] }[]): string[] {
  return panels.flatMap((p) => [p.title, ...(p.sub ? [p.sub] : []), ...p.bars.flatMap((b) => [b.label, b.display])]);
}

export function columnPanels(ctx: Pick<SequenceCtx, "text" | "size">, o: ColumnPanelsOpts): ColumnPanels {
  const gap = o.gap ?? 40;
  const barW = o.barW ?? 84;
  const headH = o.headH ?? 120;
  const labelH = o.labelH ?? 56;
  const vGap = o.valueGap ?? 8;
  const drawDur = o.drawDur ?? 0.75;
  const mute = o.mute ?? 0.5;
  const all = o.panels.flatMap((p) => p.bars.map((b) => b.value));
  if (all.some((v) => v > 0)) throw new Error("columnPanels: values must be <= 0 (hanging columns only)");
  const maxAbs = o.maxAbs ?? Math.max(...all.map(Math.abs));
  if (!(maxAbs > 0)) throw new Error("columnPanels: empty scale");
  const k = o.depth / maxAbs;
  const zeroY = o.y + headH + labelH;
  const valueLH = 32 * 1.65; // --fs-value is 32 px in look B; only used for valueBox estimates

  const { w: W, h: H } = ctx.size;
  const el = htmlEl("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`, "fs-columns");
  el.dataset.own = "columns";

  type Col = { bar: HTMLDivElement; val: HTMLDivElement; at: number; len: number };
  const cols: Col[][] = [];
  // rise: also slide up into place (only on elements whose CSS transform GSAP may own).
  const shows: { el: HTMLElement; at: number; rise: boolean }[] = [];
  const frame: HTMLElement[] = [];
  const boxes: Box[] = [];
  let x = o.x;
  for (const p of o.panels) {
    const pw = p.bars.length * p.slotW;
    boxes.push({ x, y: o.y, w: pw, h: zeroY - o.y + o.depth });
    // The frame: an ink rule over the header and the zero line, both shown from frameAt.
    const rule = htmlEl("div", `position:absolute;left:${n3(x)}px;top:${n3(o.y)}px;width:${n3(pw)}px;height:var(--line);background:var(--ink)`, "fs-col-rule");
    const zero = htmlEl("div", `position:absolute;left:${n3(x)}px;top:${n3(zeroY - 1)}px;width:${n3(pw)}px;height:2px;background:var(--rule)`, "fs-col-zero");
    el.append(rule, zero);
    frame.push(rule, zero);
    // Header: the title, the sub line (under the rule).
    const head = htmlEl("div", `position:absolute;left:${n3(x)}px;top:${n3(o.y)}px;width:${n3(pw)}px;padding-top:9px`, "fs-col-head");
    const title = htmlEl("div", "white-space:nowrap;color:var(--ink);font:var(--fw-display) var(--fs-band)/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-col-title");
    title.dataset.own = `col-title-${p.id}`;
    ctx.text.th(title, p.title, { maxWidth: pw });
    head.append(title);
    el.append(head);
    gsap.set(head, { autoAlpha: 0, y: 14 });
    shows.push({ el: head, at: p.titleAt, rise: true });
    if (p.sub) {
      const sub = htmlEl("div", "white-space:nowrap;color:var(--ink-soft);font:600 var(--fs-axis)/var(--lh-th) var(--font-body)", "fs-col-sub");
      sub.dataset.own = `col-sub-${p.id}`;
      ctx.text.th(sub, p.sub);
      head.append(sub);
      gsap.set(sub, { autoAlpha: 0, y: 10 });
      shows.push({ el: sub, at: p.subAt ?? p.titleAt, rise: true });
    }
    const pcols: Col[] = [];
    p.bars.forEach((b, i) => {
      const cx = x + p.slotW * (i + 0.5);
      const lab = htmlEl("div", `position:absolute;left:${n3(cx)}px;top:${n3(zeroY - labelH / 2 - 4)}px;white-space:nowrap;transform:translate(-50%, -50%);`
        + `color:var(${b.hero ? "--ink" : "--ink-soft"});font:${b.hero ? 700 : 600} var(--fs-axis)/var(--lh-th) var(--font-body)`, "fs-col-label");
      lab.dataset.own = `col-label-${p.id}-${b.id}`;
      ctx.text.th(lab, b.label);
      el.append(lab);
      gsap.set(lab, { autoAlpha: 0 });
      shows.push({ el: lab, at: p.labelsAt ?? p.titleAt + 0.1, rise: false });
      const len = Math.abs(b.value) * k;
      const fill = b.muted ? `color-mix(in oklab, var(--down), var(--ground) ${Math.round(mute * 100)}%)` : "var(--down)";
      const bar = htmlEl("div", `position:absolute;left:${n3(cx - barW / 2)}px;top:${n3(zeroY + 1)}px;width:${n3(barW)}px;height:${n3(Math.max(len, 1))}px;`
        + `background:${fill};border-radius:0 0 var(--radius-bar) var(--radius-bar);transform-origin:50% 0%;transform:scaleY(0)`, "fs-col-bar");
      el.append(bar);
      const val = htmlEl("div", `position:absolute;left:${n3(cx)}px;top:${n3(zeroY + len + vGap)}px;white-space:nowrap;transform:translateX(-50%);`
        + `color:var(--ink);font:${b.hero ? 700 : 600} var(--fs-value)/var(--lh-th) var(--font-num)`, "fs-col-value");
      val.dataset.own = `col-value-${p.id}-${b.id}`;
      ctx.text.th(val, b.display);
      el.append(val);
      pcols.push({ bar, val, at: b.at, len });
    });
    cols.push(pcols);
    x += pw + gap;
  }

  // One driver: columns grow and value labels fade as a pure function of t.
  const ease = gsap.parseEase("power3.out");
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const draw = (t: number) => {
    for (const pc of cols) {
      for (const c of pc) {
        c.bar.style.transform = `scaleY(${n3(ease(clamp01((t - c.at) / drawDur)))})`;
        const a = clamp01((t - c.at - drawDur * 0.7) / 0.25);
        c.val.style.opacity = n3(a);
        c.val.style.visibility = a > 0 ? "visible" : "hidden";
      }
    }
  };
  let cur = 0;
  const drive = { get t() { return cur; }, set t(v: number) { cur = v; draw(v); } };
  draw(0);
  const tl = tl0();
  tl.fromTo(drive, { t: 0 }, { t: o.duration, duration: o.duration, ease: "none", immediateRender: false }, 0);
  for (const s of shows) tl.to(s.el, { autoAlpha: 1, ...(s.rise ? { y: 0 } : {}), duration: BEAT.enter, ease: EASE.enter }, s.at);
  const frameAt = o.frameAt ?? 0;
  if (frameAt > 0) {
    gsap.set(frame, { autoAlpha: 0 });
    tl.to(frame, { autoAlpha: 1, duration: 0.4, ease: "power1.out" }, frameAt);
  }
  padTo(tl, o.duration);
  preroll(tl);

  return {
    el, tl, zeroY,
    valueBox(p, b) {
      const panel = o.panels[p]!;
      const c = cols[p]![b]!;
      const cx = boxes[p]!.x + panel.slotW * (b + 0.5);
      return { x: cx - 48, y: zeroY + c.len + vGap, w: 96, h: valueLH };
    },
    panelBox(p) {
      return boxes[p]!;
    },
  };
}
