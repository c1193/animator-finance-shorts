// photoPrint(): a still as a look-B print (STYLE §2, §3): a declared `media:` still drawn by core footage() inside a
// white paper margin, tilted, with a hard shadow. Everything that belongs to the picture travels with it, inside the
// tilted frame:
//   - its credit: one small line in the print's bottom paper margin, left-aligned under the picture, as a caption
//     under a print (STYLE §3; Shin 2026-11-16: never over the picture). The margin is widened to hold it;
//   - an optional label strip: who this is (kicker + name), pasted over the top edge, the right edge, or inside;
//   - optional tags: small paper tags pinned to points of the picture (e.g. "Jensen Huang" on a reframed photo).
// Cropping is in SOURCE pixels: `crop` names the region to frame; it grows to the window's aspect around its centre
// and stays inside the picture. `reframe` steps tween to later crops; `resize` steps tween the print's box (a print
// that steps back for the next item). Both are functions of tweened channels, so any seek order gives the same frame.
// The canvas is placed with CSS from the crop maths; only the credit's natural width is measured, once (creditLine).
import { BEAT, EASE, channel, clamp, footage, gsap, htmlEl, lerp, n3, padTo, place, preroll, tl0, type Box, type MediaCtx, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { CREDIT_PX, creditLine } from "./source-chip.ts";

/**
 * A print's bottom paper margin when it has a credit: one --lh-th (1.65) line of CREDIT_PX type plus 6 px of air.
 * The box stays the outer box, so the picture is this much shorter than with an even margin.
 */
export const PRINT_CREDIT_MARGIN = Math.ceil(CREDIT_PX * 1.65) + 6;

export interface Crop { x: number; y: number; w: number; h: number }

export interface PrintLabel {
  /** Small line over the name (in texts), e.g. "หญิงที่ Reuters ระบุว่าเป็น". */
  kicker?: string;
  /** The name line, display face (in texts). */
  name: string;
  /** Name size px (default 52). */
  size?: number;
  /**
   * top: straddles the top edge from the left corner; right: straddles the right edge near the top (it extends
   * to the right of the print); below: under the print, left-aligned with it; inside: inside the top-left corner.
   */
  place?: "top" | "right" | "below" | "inside";
  /** Strip lands (default: the print's enter + 0.35) and leaves (default: with the print). */
  at?: number;
  exit?: number;
}

export interface PrintTag {
  text: string;
  /** Point of the window (0..1 of its width and height) the tag's top-left corner sits on. */
  x: number;
  y: number;
  at: number;
  exit?: number;
}

export interface PhotoPrintOpts {
  /** A still declared in this sequence's `media:` (register row id). */
  media: { ctx: MediaCtx; id: string };
  /** The print's outer box (paper margin included), world px. */
  box: Box;
  /** Paper margin px (default 16). With a credit the bottom margin is PRINT_CREDIT_MARGIN (if larger). */
  pad?: number;
  /** Region of the source to frame (source px). Default: the whole picture, cover-cropped around `focus`. */
  crop?: Crop;
  /** Without `crop`: the source point (0..1) to centre. Default 0.5, 0.4. */
  focus?: { x: number; y: number };
  /** Later crops (source px), tweened from the previous one. */
  reframe?: { at: number; crop: Crop; dur?: number }[];
  /** Later boxes (world px), tweened from the previous one: the crop keeps its centre and refits. */
  resize?: { at: number; box: Box; dur?: number }[];
  /** Tilt in degrees (default -1.6, look B's --frame-rotate). */
  tilt?: number;
  /**
   * The credit (register `credit` through mediaCredit()), or its parts (credit first, then e.g. "ไทเป 22 พ.ค. 2025"):
   * one line in the bottom margin, parts joined with " · ". Too wide for the picture, it shrinks to CREDIT_MIN_PX,
   * then drops trailing parts (never the first). Lands at `at` (default enter + 0.5).
   */
  credit?: { text: string | string[]; at?: number };
  label?: PrintLabel;
  tags?: PrintTag[];
  /** drop: laid onto the table; cut: there at `at`; slide: slides in from the left. */
  enter: { at: number; kind?: "drop" | "cut" | "slide" };
  exit?: { at: number; kind?: "fade" | "cut" | "lift" };
  /** Ink wash steps over the picture (0..1), as footageFrame's. */
  dim?: { at: number; to: number; dur?: number }[];
  /** Slow push on the picture (scale around the window centre). */
  push?: { at: number; dur: number; from?: number; to?: number };
  duration?: number;
}

export interface PhotoPrint extends Part<HTMLDivElement> {
  box: Box;
}

/** Every string the print renders besides its credit: spread into texts (the credit goes in too). */
export function photoPrintTexts(o: Pick<PhotoPrintOpts, "label" | "tags" | "credit">): string[] {
  const c = o.credit ? (typeof o.credit.text === "string" ? [o.credit.text] : o.credit.text) : [];
  return [...c, ...(o.label?.kicker ? [o.label.kicker] : []), ...(o.label ? [o.label.name] : []), ...(o.tags ?? []).map((t) => t.text)];
}

/** `c` grown to aspect `a` (w/h) around its centre, shrunk to fit a mw x mh picture, kept inside it. */
export function fitCrop(c: Crop, a: number, mw: number, mh: number): Crop {
  let w = c.w, h = c.h;
  if (w / h < a) w = h * a;
  else h = w / a;
  if (w > mw) { w = mw; h = w / a; }
  if (h > mh) { h = mh; w = h * a; }
  const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
  return { x: clamp(cx - w / 2, 0, mw - w), y: clamp(cy - h / 2, 0, mh - h), w, h };
}

export function photoPrint(ctx: Pick<SequenceCtx, "text">, o: PhotoPrintOpts): PhotoPrint {
  const m = o.media.ctx.media[o.media.id];
  if (!m) throw new Error(`photoPrint: no media "${o.media.id}" in this sequence`);
  if (m.kind !== "still") throw new Error(`photoPrint: "${o.media.id}" is a ${m.kind}, not a still (use footageFrame for video)`);
  const pad = o.pad ?? 16;
  const padB = o.credit ? Math.max(pad, PRINT_CREDIT_MARGIN) : pad;
  const tilt = o.tilt ?? -1.6;

  // Crops in source px; null = the largest window-aspect region around `focus` (cover).
  const firstBox = o.box;
  const f = o.focus ?? { x: 0.5, y: 0.4 };
  const grow = (c: Crop | null, a: number): Crop => {
    if (c) return fitCrop(c, a, m.w, m.h);
    const w = Math.min(m.w, m.h * a), h = w / a;
    return { x: clamp(f.x * m.w - w / 2, 0, m.w - w), y: clamp(f.y * m.h - h / 2, 0, m.h - h), w, h };
  };
  const crops: (Crop | null)[] = [o.crop ?? null, ...(o.reframe ?? []).map((r) => r.crop)];
  const boxes = [firstBox, ...(o.resize ?? []).map((r) => r.box)];

  const el = htmlEl("div", `position:absolute;left:${n3(firstBox.x)}px;top:${n3(firstBox.y)}px;width:${n3(firstBox.w)}px;height:${n3(firstBox.h)}px;`
    + `box-sizing:border-box;padding:${n3(pad)}px ${n3(pad)}px ${n3(padB)}px;background:var(--frame);box-shadow:var(--shadow-hard);rotate:${n3(tilt)}deg`, "fs-print");
  const win = htmlEl("div", "position:relative;width:100%;height:100%;overflow:hidden;background:var(--ink)", "fs-print-win");
  const pushEl = htmlEl("div", "position:absolute;inset:0;transform-origin:50% 50%", "fs-print-push");
  // The canvas at the picture's own size (drawn once); CSS scales and offsets it to the crop.
  const pic = footage(o.media.ctx, o.media.id, { at: 0, w: m.w, h: m.h });
  const cv = pic.el;
  cv.style.cssText = "position:absolute;left:0;top:0;max-width:none";
  cv.classList.add("fs-print-media");
  pushEl.append(cv);
  win.append(pushEl);
  const wash = o.dim?.length ? htmlEl("div", "position:absolute;inset:0;background:var(--ink);opacity:0", "fs-print-dim") : undefined;
  if (wash) win.append(wash);
  el.append(win);
  // The credit: in the bottom margin, left-aligned with the picture, vertically centred in the margin (CSS bottom, so
  // it follows a resize). Its size is refitted to the picture width in apply().
  const credit = o.credit ? creditLine(ctx, o.credit.text, { tone: "paper" }) : undefined;
  const creditEl = credit
    ? htmlEl("div", `position:absolute;left:${n3(pad)}px;bottom:0;height:${n3(padB)}px;display:flex;align-items:center`, "fs-print-credit")
    : undefined;
  if (credit && creditEl) {
    creditEl.append(credit.el);
    el.append(creditEl);
  }

  // State = (box index channel, crop index channel). Each channel interpolates between neighbouring steps.
  let bi = 0, ci = 0;
  const lerpBox = (v: number): Box => {
    const i = Math.min(boxes.length - 1, Math.floor(v)), t = v - i;
    const a = boxes[i]!, b = boxes[Math.min(boxes.length - 1, i + 1)]!;
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) };
  };
  const lerpCrop = (v: number, a: number): Crop => {
    const i = Math.min(crops.length - 1, Math.floor(v)), t = v - i;
    const p = grow(crops[i]!, a), q = grow(crops[Math.min(crops.length - 1, i + 1)]!, a);
    return { x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), w: lerp(p.w, q.w, t), h: lerp(p.h, q.h, t) };
  };
  const apply = () => {
    const b = lerpBox(bi);
    el.style.left = `${n3(b.x)}px`;
    el.style.top = `${n3(b.y)}px`;
    el.style.width = `${n3(b.w)}px`;
    el.style.height = `${n3(b.h)}px`;
    const ww = b.w - 2 * pad, wh = b.h - pad - padB;
    credit?.fit(ww);
    const c = lerpCrop(ci, ww / wh);
    const s = ww / c.w;
    cv.style.width = `${n3(m.w * s)}px`;
    cv.style.height = `${n3(m.h * s)}px`;
    cv.style.left = `${n3(-c.x * s)}px`;
    cv.style.top = `${n3(-c.y * s)}px`;
  };
  const boxCh = channel(0, (v) => { bi = v; apply(); });
  const cropCh = channel(0, (v) => { ci = v; apply(); });

  const tl = tl0();
  place(tl, pic, 0);
  (o.resize ?? []).forEach((r, i) => tl.to(boxCh, { v: i + 1, duration: r.dur ?? 0.6, ease: EASE.move }, r.at));
  (o.reframe ?? []).forEach((r, i) => tl.to(cropCh, { v: i + 1, duration: r.dur ?? 1.2, ease: "power2.inOut" }, r.at));

  if (o.credit && creditEl) {
    // Wiped in from the left like a chip (clip channel: hidden until it starts, per the audit's wipe rule).
    const at = o.credit.at ?? o.enter.at + 0.5;
    const clip = channel(0, (q) => { creditEl.style.clipPath = `inset(-20% ${n3((1 - q) * 110)}% -20% -10%)`; });
    tl.to(clip, { v: 1, duration: BEAT.enter, ease: EASE.enter }, at);
  }

  if (o.label) {
    const L = o.label;
    const size = L.size ?? 52;
    const where = L.place ?? "top";
    const pos = {
      top: `left:-14px;top:0;transform:translateY(-62%)`,
      right: `left:calc(100% - 34px);top:${n3(pad + 18)}px`,
      below: `left:-6px;top:calc(100% + 12px)`,
      inside: `left:${n3(pad + 10)}px;top:${n3(pad + 10)}px`,
    }[where];
    const strip = htmlEl("div", `position:absolute;${pos};white-space:nowrap`, "fs-print-label");
    const body = htmlEl("div", `display:flex;flex-direction:column;padding:6px 22px 10px 18px;background:var(--surface);color:var(--on-surface);`
      + `box-shadow:var(--shadow-hard);border-left:var(--line-accent) solid var(--ink);rotate:${n3(-tilt * 1.6)}deg`, "fs-print-label-body");
    if (L.kicker) {
      const k = htmlEl("div", "font:600 28px/var(--lh-th) var(--font-body);color:var(--on-surface-soft)", "fs-print-label-kicker");
      ctx.text.th(k, L.kicker);
      body.append(k);
    }
    const nm = htmlEl("div", `font:var(--fw-display) ${n3(size)}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-print-label-name");
    ctx.text.th(nm, L.name);
    body.append(nm);
    strip.append(body);
    el.append(strip);
    const at = L.at ?? o.enter.at + 0.35;
    // A paper strip slid on from the left (clip channel: hidden until it starts, per the audit's wipe rule).
    const clip = channel(0, (q) => { body.style.clipPath = `inset(-10% ${n3((1 - q) * 106 - 6)}% -30% -10%)`; });
    tl.to(clip, { v: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, at);
    if (L.exit !== undefined) tl.to(strip, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, L.exit);
  }

  for (const t of o.tags ?? []) {
    const tag = htmlEl("div", `position:absolute;left:${n3(t.x * 100)}%;top:${n3(t.y * 100)}%;white-space:nowrap;padding:2px 14px 4px;`
      + "background:var(--surface);color:var(--on-surface);box-shadow:var(--shadow-hard);font:700 30px/var(--lh-th) var(--font-body)", "fs-print-tag");
    ctx.text.th(tag, t.text);
    win.append(tag);
    gsap.set(tag, { autoAlpha: 0, y: 10 });
    tl.to(tag, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, t.at);
    if (t.exit !== undefined) tl.to(tag, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, t.exit);
  }

  if (wash) {
    const steps = [...o.dim!].sort((a, b) => a.at - b.at);
    gsap.set(wash, { opacity: steps.filter((d) => d.at <= 0).at(-1)?.to ?? 0 });
    for (const d of steps) if (d.at > 0) tl.to(wash, { opacity: d.to, duration: d.dur ?? 0.6, ease: "power1.inOut" }, d.at);
  }
  const p = o.push;
  gsap.set(pushEl, { scale: p?.from ?? 1 });
  if (p) tl.to(pushEl, { scale: p.to ?? 1.04, duration: p.dur, ease: "sine.inOut" }, p.at);

  const kind = o.enter.kind ?? "drop";
  gsap.set(el, { autoAlpha: 1, x: 0, y: 0, scale: 1 });
  if (kind === "cut") {
    if (o.enter.at > 0) {
      gsap.set(el, { autoAlpha: 0 });
      tl.set(el, { autoAlpha: 1 }, o.enter.at);
    }
  } else if (kind === "slide") {
    gsap.set(el, { autoAlpha: 0, x: -60 });
    tl.to(el, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.enter.at);
    tl.to(el, { x: 0, duration: BEAT.enter + 0.15, ease: EASE.enter }, o.enter.at);
  } else {
    gsap.set(el, { autoAlpha: 0, y: -40, scale: 1.04 });
    tl.to(el, { autoAlpha: 1, duration: 0.12, ease: "none" }, o.enter.at);
    tl.to(el, { y: 0, scale: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.enter.at);
  }
  if (o.exit) {
    const k = o.exit.kind ?? "fade";
    if (k === "cut") tl.set(el, { autoAlpha: 0 }, o.exit.at);
    else if (k === "lift") tl.to(el, { autoAlpha: 0, y: -30, duration: BEAT.exit + 0.05, ease: EASE.exit }, o.exit.at);
    else tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  }
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, box: firstBox };
}
