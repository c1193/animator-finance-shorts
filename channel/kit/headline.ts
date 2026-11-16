// headline(): a short on-screen title in the display face at --fs-headline, wrapping by words inside `w`,
// straight on the ground or on a --surface plate (one plate per line, so the block hugs its text).
import { BEAT, EASE, gsap, htmlEl, n3, padTo, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface HeadlineOpts {
  /** Top-left corner and wrap width (world px). */
  x: number;
  y: number;
  w: number;
  /** "surface": text on a --surface plate (over footage); "none": straight on the ground in --ink. */
  plate?: "surface" | "none";
  /** headline: --fs-headline (hooks); title: --fs-card-title (a chart's or panel's title). */
  size?: "headline" | "title";
  enter?: { at: number };
  exit?: { at: number };
  duration?: number;
}

export function headline(ctx: Pick<SequenceCtx, "text">, text: string, o: HeadlineOpts): Part<HTMLDivElement> {
  const plate = o.plate ?? "none";
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px`, "fs-headline");
  // box-decoration-break: clone gives each wrapped line its own plate (padding and radius per line).
  const t = htmlEl("span", "font-family:var(--font-display);font-weight:var(--fw-display);font-stretch:var(--fstretch-display);"
    + `font-size:var(${o.size === "title" ? "--fs-card-title" : "--fs-headline"});line-height:var(--lh-th);`
    + (plate === "surface"
      ? "background:var(--surface);color:var(--on-surface);padding:0.04em 0.3em 0.1em;border-radius:var(--radius-plate);"
        + "-webkit-box-decoration-break:clone;box-decoration-break:clone"
      : "color:var(--ink)"), "fs-headline-text");
  ctx.text.th(t, text, { maxWidth: o.w });
  el.append(t);

  const tl = tl0();
  gsap.set(el, { autoAlpha: 1, y: 0 });
  if (o.enter) {
    gsap.set(el, { autoAlpha: 0, y: 22 });
    tl.to(el, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, o.enter.at);
  }
  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}
