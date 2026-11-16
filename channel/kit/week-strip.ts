// weekStrip(): a quarter drawn as a run of equal week blocks. The first `base` blocks are the normal length (muted
// ink); the blocks past it are the extra ones, set apart in --accent and landing on their own cue. A bracket with a
// label sits under the normal run, and a one-line title (parts that land on their own cues) sits above.
// Geometry is computed from the options (never measured), so blockBox() is exact for annotations.
import { BEAT, EASE, gsap, htmlEl, n3, padTo, preroll, tl0, type Box, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface WeekStripPart { text: string; at: number; tone?: "ink" | "accent" }

export interface WeekStripOpts {
  /** Top-left corner and width (world px). Blocks share the width equally. */
  x: number;
  y: number;
  w: number;
  /** Total blocks, and how many of them are the normal run (the rest are the extra ones). */
  count: number;
  base: number;
  /** One title line above the blocks (display face, --fs-card-title); parts join with a space. */
  title?: WeekStripPart[];
  /** Px reserved for the title line. Default 76. */
  titleH?: number;
  blockH?: number;
  gap?: number;
  /** The normal run grows in, left to right, from `at`. */
  at: number;
  /** The extra blocks land (a pop in --accent). */
  extraAt: number;
  /** Text inside each extra block (e.g. its week number), listed in texts. */
  extraText?: string;
  /** Bracket + label under the normal run. */
  baseLabel?: { text: string; at: number };
  stagger?: number;
  exit?: { at: number };
  duration?: number;
}

export interface WeekStrip extends Part<HTMLDivElement> {
  /** World box of block i (0-based). */
  blockBox(i: number): Box;
  /** Total height used from y (px). */
  height: number;
}

/** Every string the strip renders: spread into the sequence's texts. */
export function weekStripTexts(o: Pick<WeekStripOpts, "title" | "baseLabel" | "extraText">): string[] {
  return [...(o.title ?? []).map((p) => p.text), ...(o.baseLabel ? [o.baseLabel.text] : []), ...(o.extraText ? [o.extraText] : [])];
}

export function weekStrip(ctx: Pick<SequenceCtx, "text">, o: WeekStripOpts): WeekStrip {
  const titleH = o.title?.length ? (o.titleH ?? 76) : 0;
  const blockH = o.blockH ?? 72;
  const gap = o.gap ?? 6;
  const bw = (o.w - gap * (o.count - 1)) / o.count;
  const by = o.y + titleH;
  const stagger = o.stagger ?? 0.035;
  const el = htmlEl("div", "position:absolute;left:0;top:0;width:0;height:0", "fs-weeks");
  const tl = tl0();

  if (o.title?.length) {
    const t = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px;white-space:nowrap;`
      + "font:var(--fw-display) var(--fs-card-title)/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display);color:var(--ink)", "fs-weeks-title");
    o.title.forEach((p, i) => {
      const s = htmlEl("span", `display:inline-block;${p.tone === "accent" ? "color:var(--accent)" : ""}`, "fs-weeks-title-part");
      ctx.text.th(s, p.text);
      if (i > 0) t.append(" ");
      t.append(s);
      gsap.set(s, { autoAlpha: 0, y: 14 });
      tl.to(s, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, p.at);
    });
    el.append(t);
  }

  const boxes: Box[] = [];
  for (let i = 0; i < o.count; i++) {
    const box = { x: o.x + i * (bw + gap), y: by, w: bw, h: blockH };
    boxes.push(box);
    const extra = i >= o.base;
    const b = htmlEl("div", `position:absolute;left:${n3(box.x)}px;top:${n3(box.y)}px;width:${n3(box.w)}px;height:${n3(box.h)}px;`
      + `background:${extra ? "var(--accent)" : "color-mix(in oklab, var(--ink), var(--ground) 62%)"};border-radius:var(--radius-bar);`
      + "display:flex;align-items:flex-end;justify-content:center;transform-origin:50% 100%", extra ? "fs-week fs-week-extra" : "fs-week");
    if (extra && o.extraText) {
      const n = htmlEl("span", "color:var(--on-accent);font:700 var(--fs-card-key)/var(--lh-th) var(--font-num);padding-bottom:2px", "fs-week-num");
      ctx.text.th(n, o.extraText);
      b.append(n);
    }
    el.append(b);
    if (!extra) {
      gsap.set(b, { scaleY: 0, autoAlpha: 0 });
      tl.to(b, { autoAlpha: 1, duration: 0.05, ease: "none" }, o.at + i * stagger);
      tl.to(b, { scaleY: 1, duration: 0.4, ease: EASE.enter }, o.at + i * stagger);
    } else {
      gsap.set(b, { scale: 0, autoAlpha: 0, transformOrigin: "50% 100%" });
      const a = o.extraAt + (i - o.base) * 0.08;
      tl.to(b, { autoAlpha: 1, duration: 0.05, ease: "none" }, a);
      tl.to(b, { scale: 1, duration: BEAT.pop, ease: EASE.pop }, a);
    }
  }

  let height = titleH + blockH;
  if (o.baseLabel) {
    const runW = o.base * bw + (o.base - 1) * gap;
    const yb = by + blockH + 10;
    // Bracket: a rule under the normal run with two short end ticks (drawn with borders, wiped left to right).
    const br = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(yb)}px;width:${n3(runW)}px;height:12px;box-sizing:border-box;`
      + "border:var(--line-thin) solid var(--ink-soft);border-top:none", "fs-weeks-bracket");
    const lab = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(yb + 16)}px;white-space:nowrap;`
      + "color:var(--ink-soft);font:600 var(--fs-axis)/var(--lh-th) var(--font-body)", "fs-weeks-label");
    ctx.text.th(lab, o.baseLabel.text);
    el.append(br, lab);
    gsap.set(br, { autoAlpha: 0, scaleX: 0, transformOrigin: "0% 50%" });
    tl.to(br, { autoAlpha: 1, scaleX: 1, duration: BEAT.enter, ease: EASE.enter }, o.baseLabel.at);
    gsap.set(lab, { autoAlpha: 0, y: 10 });
    tl.to(lab, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, o.baseLabel.at + 0.1);
    height = titleH + blockH + 10 + 16 + 48;
  }
  gsap.set(el, { autoAlpha: 1 });
  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, height, blockBox: (i) => boxes[i]! };
}
