// moveColumns(): one chart of side-by-side day panels for 9:16 "same day, two series" comparisons (storyboard-v2
// s04: Nvidia vs the chip index on 5, 9 and 12 Nov). Every panel shares ONE zero line and ONE scale; columns rise
// (--up) or hang (--down) from it, so a gain and a fall on the same day read at a glance. Unlike columnPanels (falls
// only), values may have either sign.
// Labels sit at the BASE (STYLE §4): each column's series name and value stack just across the zero line on the
// column's empty side (above it for a fall, below it for a gain). So every label stays near the zero line, which keeps
// the right-hand panel's text out of the platforms' button column when the zero line is at or above y 840.
// Each panel lands on its own cue (header rule + date + zero line); each column has its own draw, name and value
// times, so bars draw on the word that names them. The whole chart is ONE setter driven by a 0 -> duration tween
// (seek-safe); geometry is computed, never measured. Labels are pre-formatted by the caller (never re-derived).
import { BEAT, EASE, gsap, htmlEl, n3, padTo, preroll, tl0, type Box, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface MoveColumn {
  id: string;
  /** Series name at the base (in texts). */
  name: string;
  /** Signed column length in data units (e.g. the ledger's % move). */
  value: number;
  /** Value label, pre-formatted at the script's rounding (e.g. "−12.2%", "+6.9%"), in texts. */
  display: string;
  /** Full colour and bold labels (the story's series); otherwise mixed toward --ground by `mute`. */
  hero?: boolean;
  /** The column starts growing (sequence s). */
  at: number;
  /** The name shows (default at - 0.1) and the value shows (default at + 0.55). */
  nameAt?: number;
  valueAt?: number;
}

export interface MovePanel {
  id: string;
  /** Header (a date), centred over the panel, in texts. */
  title: string;
  /** The panel's frame (rule, zero line) and header land. */
  at: number;
  columns: MoveColumn[];
}

export interface MoveColumnsOpts {
  /** Top-left of the first panel's header rule, and the chart width (panels share it equally). */
  x: number;
  y: number;
  w: number;
  panels: MovePanel[];
  /** Gap between panels (px). Default 20. */
  gap?: number;
  /** Column width (px). Default 84. */
  barW?: number;
  /** Header block height (rule + title) (px). Default 84. */
  headH?: number;
  /** Zero line y (world px) and px per data unit. */
  zeroY: number;
  k: number;
  /** Type sizes (px): header, base value, base name. Defaults 44 / 40 / 28. */
  titlePx?: number;
  valuePx?: number;
  namePx?: number;
  /** Gap between the zero line and a base label block (px). Default 10. */
  baseGap?: number;
  drawDur?: number;
  /** How strongly non-hero columns mix toward --ground (0..1). Default 0.55. */
  mute?: number;
  duration: number;
}

export interface MoveColumns extends Part<HTMLDivElement> {
  zeroY: number;
  /** Panel p's box: header rule top to its deepest column end. */
  panelBox(p: number): Box;
  /** Column (p, c) as drawn (full length). */
  colBox(p: number, c: number): Box;
  /** Column (p, c) plus its base label block: a marker loop's target. */
  markBox(p: number, c: number): Box;
  /** Centre x of panel p. */
  panelX(p: number): number;
}

/** Every string the chart renders: spread into the sequence's texts. */
export function moveColumnsTexts(panels: { title: string; columns: Pick<MoveColumn, "name" | "display">[] }[]): string[] {
  return panels.flatMap((p) => [p.title, ...p.columns.flatMap((c) => [c.name, c.display])]);
}

export function moveColumns(ctx: Pick<SequenceCtx, "text" | "size">, o: MoveColumnsOpts): MoveColumns {
  const gap = o.gap ?? 20;
  const barW = o.barW ?? 84;
  const headH = o.headH ?? 84;
  const titlePx = o.titlePx ?? 44;
  const valuePx = o.valuePx ?? 40;
  const namePx = o.namePx ?? 28;
  const baseGap = o.baseGap ?? 10;
  const drawDur = o.drawDur ?? 0.75;
  const mute = o.mute ?? 0.55;
  const n = o.panels.length;
  const pw = (o.w - gap * (n - 1)) / n;
  const z = o.zeroY;
  if (z - o.y < headH) throw new Error("moveColumns: zero line inside the header");
  const nameH = namePx * 1.65;
  const valueH = valuePx * 1.3;
  const baseH = nameH + valueH;

  const { w: W, h: H } = ctx.size;
  const el = htmlEl("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`, "fs-movecols");
  el.dataset.own = "movecols";

  type Col = { bar: HTMLDivElement; name: HTMLDivElement; val: HTMLDivElement; c: MoveColumn; len: number; cx: number };
  const cols: Col[][] = [];
  const boxes: Box[] = [];
  const frames: { els: HTMLElement[]; at: number }[] = [];
  const heads: { el: HTMLElement; at: number }[] = [];

  o.panels.forEach((p, pi) => {
    const x = o.x + pi * (pw + gap);
    const slot = pw / p.columns.length;
    const deepest = Math.max(0, ...p.columns.map((c) => (c.value < 0 ? -c.value * o.k : 0)));
    boxes.push({ x, y: o.y, w: pw, h: z + deepest - o.y });
    const rule = htmlEl("div", `position:absolute;left:${n3(x)}px;top:${n3(o.y)}px;width:${n3(pw)}px;height:var(--line);background:var(--ink);transform-origin:0 50%`, "fs-mc-rule");
    const zero = htmlEl("div", `position:absolute;left:${n3(x)}px;top:${n3(z - 1)}px;width:${n3(pw)}px;height:2px;background:var(--ink-soft);transform-origin:0 50%`, "fs-mc-zero");
    el.append(rule, zero);
    frames.push({ els: [rule, zero], at: p.at });
    const head = htmlEl("div", `position:absolute;left:${n3(x)}px;top:${n3(o.y + 8)}px;width:${n3(pw)}px;text-align:center;white-space:nowrap;`
      + `color:var(--ink);font:var(--fw-display) ${n3(titlePx)}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-mc-title");
    head.dataset.own = `mc-title-${p.id}`;
    ctx.text.th(head, p.title, { maxWidth: pw });
    el.append(head);
    heads.push({ el: head, at: p.at + 0.12 });

    const pc: Col[] = [];
    p.columns.forEach((c, ci) => {
      const cx = x + slot * (ci + 0.5);
      const up = c.value > 0;
      const len = Math.abs(c.value) * o.k;
      const tone = up ? "--up" : "--down";
      const fill = c.hero ? `var(${tone})` : `color-mix(in oklab, var(${tone}), var(--ground) ${Math.round(mute * 100)}%)`;
      const bar = htmlEl("div", `position:absolute;left:${n3(cx - barW / 2)}px;top:${n3(up ? z - len : z + 1)}px;width:${n3(barW)}px;height:${n3(Math.max(len, 1))}px;`
        + `background:${fill};transform-origin:50% ${up ? "100%" : "0%"};transform:scaleY(0)`, "fs-mc-bar");
      el.append(bar);
      // Base label block: on the column's empty side of the zero line. A fall: name over value, above the line.
      // A gain: value over name, below it. Each line is a one-line box (its height = its line height), the text
      // centred on the slot (nothing measured). Block + text-align, not flex: flex would drop the word spaces.
      const lineBox = (h: number, top: number) => htmlEl("div", `position:absolute;left:${n3(cx - slot)}px;top:${n3(top)}px;width:${n3(slot * 2)}px;height:${n3(h)}px;`
        + "text-align:center;white-space:nowrap", "fs-mc-line");
      const nameTop = up ? z + baseGap + valueH : z - baseGap - baseH;
      const valTop = up ? z + baseGap : z - baseGap - valueH;
      const name = lineBox(nameH, nameTop);
      name.style.cssText += `;color:var(${c.hero ? "--ink" : "--ink-soft"});font:${c.hero ? 700 : 600} ${n3(namePx)}px/var(--lh-th) var(--font-body)`;
      name.dataset.own = `mc-name-${p.id}-${c.id}`;
      ctx.text.th(name, c.name);
      const val = lineBox(valueH, valTop);
      val.style.cssText += `;color:var(--ink);font:var(--fw-display) ${n3(valuePx)}px/1.3 var(--font-num)`;
      val.dataset.own = `mc-value-${p.id}-${c.id}`;
      ctx.text.th(val, c.display);
      el.append(name, val);
      pc.push({ bar, name, val, c, len, cx });
    });
    cols.push(pc);
  });

  // One driver: columns grow, names and values fade, all as pure functions of t.
  const ease = gsap.parseEase("power3.out");
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const show = (e: HTMLElement, a: number) => {
    e.style.opacity = n3(a);
    e.style.visibility = a > 0 ? "visible" : "hidden";
  };
  const draw = (t: number) => {
    for (const pc of cols) {
      for (const k of pc) {
        k.bar.style.transform = `scaleY(${n3(ease(clamp01((t - k.c.at) / drawDur)))})`;
        show(k.name, clamp01((t - (k.c.nameAt ?? k.c.at - 0.1)) / 0.25));
        show(k.val, clamp01((t - (k.c.valueAt ?? k.c.at + 0.55)) / 0.25));
      }
    }
  };
  let cur = 0;
  const drive = { get t() { return cur; }, set t(v: number) { cur = v; draw(v); } };
  draw(0);
  const tl = tl0();
  tl.fromTo(drive, { t: 0 }, { t: o.duration, duration: o.duration, ease: "none", immediateRender: false }, 0);
  for (const f of frames) {
    gsap.set(f.els, { scaleX: 0 });
    tl.to(f.els, { scaleX: 1, duration: 0.5, ease: EASE.move }, f.at);
  }
  for (const h of heads) {
    gsap.set(h.el, { autoAlpha: 0, y: 14 });
    tl.to(h.el, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, h.at);
  }
  padTo(tl, o.duration);
  preroll(tl);

  const colBox = (p: number, c: number): Box => {
    const k = cols[p]![c]!;
    const up = k.c.value > 0;
    return { x: k.cx - barW / 2, y: up ? z - k.len : z, w: barW, h: k.len };
  };
  return {
    el, tl, zeroY: z,
    panelBox: (p) => boxes[p]!,
    colBox,
    markBox(p, c) {
      const b = colBox(p, c);
      const up = cols[p]![c]!.c.value > 0;
      const slot = pw / o.panels[p]!.columns.length;
      const x = cols[p]![c]!.cx - slot / 2 + 8;
      return up
        ? { x, y: b.y, w: slot - 16, h: z + baseGap + baseH - b.y }
        : { x, y: z - baseGap - baseH, w: slot - 16, h: b.y + b.h - (z - baseGap - baseH) };
    },
    panelX: (p) => o.x + p * (pw + gap) + pw / 2,
  };
}
