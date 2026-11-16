// logoMark() / logoChip(): a company or outlet logo, never recoloured (SKILL §7: logos identify, as supplied).
//   logoMark: the bare mark at a given height, from SVG markup (imported .svg text, drawn with a trimmed viewBox:
//             logo files carry clear-space padding) or from a declared `media:` raster (a PNG with alpha, drawn by
//             core footage()).
//   logoChip: the mark on a chip with an optional short label under it. tone "light" (--surface) for dark or
//             colour marks (NVIDIA, NYT, CNBC); tone "ink" for white marks (Megaspeed). The chip hugs its content.
import { BEAT, EASE, footage, gsap, htmlEl, n3, padTo, place, preroll, svgEl, tl0, type MediaCtx, type Part, type Timeline } from "../../../../core/src/kit/index.ts";
import { parseSvg } from "../../../../core/src/kit/art.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

/** A logo source: SVG markup with the viewBox to draw (the mark's own bounds), or a declared media raster. */
export type LogoSource =
  | { svg: string; viewBox: string }
  | { media: { ctx: MediaCtx; id: string } };

/** Width/height ratio of a logo source. */
export function logoAspect(src: LogoSource): number {
  if ("svg" in src) {
    const [, , w, h] = src.viewBox.trim().split(/[\s,]+/).map(Number);
    if (!(w! > 0 && h! > 0)) throw new Error(`logo: bad viewBox ${src.viewBox}`);
    return w! / h!;
  }
  const m = src.media.ctx.media[src.media.id];
  if (!m) throw new Error(`logo: no media "${src.media.id}" in this sequence`);
  return m.w / m.h;
}

/** The mark at height `h` px (width follows its aspect). `tl` is the raster's (empty) timeline, if any. */
export function logoMark(src: LogoSource, h: number): { el: HTMLElement | SVGSVGElement; w: number; tl?: Timeline } {
  const w = h * logoAspect(src);
  if ("svg" in src) {
    const art = parseSvg(src.svg);
    const s = svgEl("svg", { width: n3(w), height: n3(h), viewBox: src.viewBox });
    s.style.cssText = "display:block;flex:none;overflow:visible";
    for (const node of art.nodes) s.append(node);
    return { el: s, w };
  }
  const m = src.media.ctx.media[src.media.id]!;
  const part = footage(src.media.ctx, src.media.id, { at: 0, w: m.w, h: m.h, fit: "contain" });
  part.el.style.cssText = `display:block;flex:none;width:${n3(w)}px;height:${n3(h)}px`;
  return { el: part.el, w, tl: part.tl };
}

export interface LogoChipOpts {
  /** Top-left corner (world px). */
  x: number;
  y: number;
  logo: LogoSource;
  /** Drawn logo height px. */
  logoH: number;
  tone: "light" | "ink";
  /** Short label lines under the logo (each in texts; body face, never wrapped). */
  label?: string[];
  /** Label size px (default 30). */
  labelSize?: number;
  /** Chip padding px (default 18). */
  pad?: number;
  at: number;
  /** Label lands (default at + 0.3) and leaves (default: with the chip). */
  labelAt?: number;
  labelExit?: number;
  exit?: { at: number; kind?: "fade" | "cut" };
  duration?: number;
}

export interface LogoChip extends Part<HTMLDivElement> {
  /** Chip width and height (px), from the options. */
  w: number;
  h: number;
}

export function logoChip(ctx: Pick<SequenceCtx, "text">, o: LogoChipOpts): LogoChip {
  const pad = o.pad ?? 18;
  const ls = o.labelSize ?? 30;
  const ink = o.tone === "ink";
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px`, "fs-logochip");
  const chip = htmlEl("div", `display:inline-flex;flex-direction:column;align-items:flex-start;gap:6px;padding:${n3(pad)}px ${n3(pad + 4)}px;`
    + `background:var(${ink ? "--ink" : "--surface"});box-shadow:var(--shadow-hard)`, "fs-logochip-body");
  const mark = logoMark(o.logo, o.logoH);
  chip.append(mark.el);
  const label = o.label?.length ? htmlEl("div", `display:flex;flex-direction:column;font:600 ${n3(ls)}px/var(--lh-th) var(--font-body);`
    + `color:var(${ink ? "--surface" : "--on-surface"})`, "fs-logochip-label") : undefined;
  for (const line of o.label ?? []) {
    const l = htmlEl("div", "white-space:nowrap", "fs-logochip-line");
    ctx.text.th(l, line);
    label!.append(l);
  }
  if (label) chip.append(label);
  el.append(chip);

  const tl = tl0();
  if (mark.tl) place(tl, mark.tl, 0);
  gsap.set(chip, { autoAlpha: 0, y: 26 });
  tl.to(chip, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.at);
  tl.to(chip, { y: 0, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.at);
  if (label) {
    gsap.set(label, { autoAlpha: 0, x: -12 });
    tl.to(label, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, o.labelAt ?? o.at + 0.3);
    if (o.labelExit !== undefined) tl.to(label, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.labelExit);
  }
  if (o.exit) {
    if (o.exit.kind === "cut") tl.set(el, { autoAlpha: 0 }, o.exit.at);
    else tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  }
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  const lines = o.label?.length ?? 0;
  return { el, tl, w: mark.w + 2 * (pad + 4), h: 2 * pad + o.logoH + (lines ? 6 + lines * ls * 1.65 : 0) };
}
