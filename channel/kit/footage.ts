// footageFrame(): a picture slot for footage or a still, in one of three framings, with a slow push and an optional
// ink wash. The picture is either a still URL (`src`, an <img>) or a declared `media:` item drawn by core footage()
// (`media`, a <canvas> at the item's own pixel size: a clip plays from `at` and holds its last frame). Both are cover-
// cropped by CSS object-fit/object-position (a canvas is a replaced element), so no size is ever measured from the
// DOM, and the push scales whichever element it is.
import { BEAT, EASE, channel, footage, gsap, htmlEl, n3, padTo, place, preroll, tl0, type Box, type MediaCtx, type Part } from "../../../../core/src/kit/index.ts";

export type FootageVariant = "bleed" | "window" | "print";

export interface FootageFrameOpts {
  /** A still's URL (a .jpg import). Give this or `media`. */
  src?: string;
  /**
   * A `media:` item of this sequence (video.yaml), drawn by core footage(): a clip plays from sequence time `at`,
   * `offset` s into its window, shows that frame before `at` and holds its last frame after the window. Give this or `src`.
   */
  media?: { ctx: MediaCtx; id: string; at: number; offset?: number };
  /** Frame rect in world px (bleed: usually the whole frame; it may run past the stage). */
  box: Box;
  /** Focal point as fractions of the source (0..1): object-position and the push origin. */
  focus?: { x: number; y: number };
  /**
   * bleed  : edge to edge, no frame.
   * window : hard-edged window, --line-frame in --frame, --radius-frame.
   * print  : a photo print: --frame-pad paper margin in --frame, tilted --frame-rotate, --shadow-hard.
   */
  variant?: FootageVariant;
  /** A --line-accent rule in --accent along the bottom edge (the window's sill). */
  sill?: boolean;
  /** Flat --footage-tint layer over the picture (overlay legibility). Default true for bleed. */
  tint?: boolean;
  /** Slow push on the picture inside the frame: scale from -> to over [at, at + dur] (sequence s). */
  push?: { at: number; dur: number; from?: number; to?: number };
  /** cut: visible from `at`; wipe: revealed downward; drop: a print laid onto the table. */
  enter?: { at: number; kind?: "cut" | "wipe" | "drop" };
  /** fade (default): BEAT.exit fade; cut: gone at `at`. */
  exit?: { at: number; kind?: "fade" | "cut" };
  /**
   * Ink wash over the picture (inside the frame, not the print margin), for cards laid over footage. A step at
   * at <= 0 sets the starting opacity; each later step tweens from the previous value to `to` (0..1) over `dur` s
   * (default 0.6). Default: no wash.
   */
  dim?: { at: number; to: number; dur?: number }[];
  duration?: number;
}

export interface FootageFrame extends Part<HTMLDivElement> {
  box: Box;
  /** The picture element (an <img> for `src`, a <canvas> for `media`). */
  img: HTMLImageElement | HTMLCanvasElement;
}

export function footageFrame(o: FootageFrameOpts): FootageFrame {
  const v = o.variant ?? "bleed";
  const fx = n3((o.focus?.x ?? 0.5) * 100);
  const fy = n3((o.focus?.y ?? 0.4) * 100);
  const frameCss = {
    bleed: "",
    window: "border:var(--line-frame) solid var(--frame);border-radius:var(--radius-frame);box-sizing:border-box;",
    print: "padding:var(--frame-pad);background:var(--frame);box-shadow:var(--shadow-hard);rotate:var(--frame-rotate);box-sizing:border-box;",
  }[v];
  const el = htmlEl("div", `position:absolute;left:${n3(o.box.x)}px;top:${n3(o.box.y)}px;width:${n3(o.box.w)}px;height:${n3(o.box.h)}px;${frameCss}`, `fs-footage fs-footage-${v}`);
  const win = htmlEl("div", `position:relative;width:100%;height:100%;overflow:hidden;${v === "window" ? "border-radius:calc(var(--radius-frame) - var(--line-frame));" : ""}`, "fs-footage-win");
  if (!o.src === !o.media) throw new Error("footageFrame: give exactly one of src and media");
  const fit = `position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:${fx}% ${fy}%;transform-origin:${fx}% ${fy}%`;
  let img: HTMLImageElement | HTMLCanvasElement;
  let clip: Part<HTMLCanvasElement> | undefined;
  if (o.media) {
    const m = o.media.ctx.media[o.media.id];
    if (!m) throw new Error(`footageFrame: no media "${o.media.id}" in this sequence`);
    // Canvas at the item's own pixel size (cover == exact there); CSS does the crop, like the <img>.
    clip = footage(o.media.ctx, o.media.id, { at: o.media.at, offset: o.media.offset, w: m.w, h: m.h });
    img = clip.el;
    img.style.cssText = fit;
    img.classList.add("fs-footage-media");
  } else {
    const im = htmlEl("img", fit, "fs-footage-media");
    im.src = o.src!;
    im.alt = "";
    im.decoding = "sync";
    img = im;
  }
  win.append(img);
  if (o.tint ?? v === "bleed") win.append(htmlEl("div", "position:absolute;inset:0;background:var(--footage-tint)", "fs-footage-tint"));
  const wash = o.dim?.length ? htmlEl("div", "position:absolute;inset:0;background:var(--ink);opacity:0", "fs-footage-dim") : undefined;
  if (wash) win.append(wash);
  el.append(win);
  if (o.sill) el.append(htmlEl("div", "position:absolute;left:0;right:0;bottom:0;height:var(--line-accent);background:var(--accent)", "fs-footage-sill"));

  const tl = tl0();
  if (clip) place(tl, clip, 0);
  // Baselines: GSAP owns every property it tweens, from mount.
  const p = o.push;
  gsap.set(img, { scale: p?.from ?? 1 });
  gsap.set(el, { autoAlpha: 1, y: 0, scale: 1 });
  if (p) tl.to(img, { scale: p.to ?? 1.08, duration: p.dur, ease: "sine.inOut" }, p.at);
  if (wash) {
    // Steps at t <= 0 set the starting wash (no tween, so frame 0 is already dimmed); later steps tween from there.
    const steps = [...o.dim!].sort((a, b) => a.at - b.at);
    const base = steps.filter((d) => d.at <= 0).at(-1)?.to ?? 0;
    gsap.set(wash, { opacity: base });
    for (const d of steps) if (d.at > 0) tl.to(wash, { opacity: d.to, duration: d.dur ?? 0.6, ease: "power1.inOut" }, d.at);
  }

  const enter = o.enter ?? { at: 0, kind: "cut" as const };
  const kind = enter.kind ?? "cut";
  if (kind === "cut") {
    if (enter.at > 0) {
      gsap.set(el, { autoAlpha: 0 });
      tl.set(el, { autoAlpha: 1 }, enter.at);
    }
  } else if (kind === "wipe") {
    const clip = channel(0, (q) => { el.style.clipPath = `inset(0 0 ${n3((1 - q) * 100)}% 0)`; });
    tl.to(clip, { v: 1, duration: BEAT.enter + 0.2, ease: EASE.enter }, enter.at);
  } else {
    gsap.set(el, { autoAlpha: 0, y: -40, scale: 1.04 });
    tl.to(el, { autoAlpha: 1, duration: 0.12, ease: "none" }, enter.at);
    tl.to(el, { y: 0, scale: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, enter.at);
  }
  if (o.exit) {
    if (o.exit.kind === "cut") tl.set(el, { autoAlpha: 0 }, o.exit.at);
    else tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  }
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, box: o.box, img };
}
