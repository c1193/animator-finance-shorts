// dateTrack(): the TOP-zone date rail for one Part of a story (storyboard-v2): a horizontal line with one stop per
// date, the dates under it, an optional small label over its left end (e.g. "ตามเวลาสหรัฐฯ"), and one --accent
// marker that sits on the current date and slides to the next one on its cue. The line behind the marker is inked
// (the dates already told), the line ahead stays --rule; the current date is --accent, past dates --ink, later ones
// --ink-soft. Everything is a function of one tweened marker position, so any seek order gives the same frame.
// Geometry is computed from the options (never measured): stopX() is exact for annotations.
import { BEAT, EASE, channel, clamp, gsap, htmlEl, mixVar, n3, padTo, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface DateTrackStep {
  /** Stop index the marker moves to. */
  stop: number;
  /** Sequence time the move starts (the first step places the marker when the track lands). */
  at: number;
}

export interface DateTrackOpts {
  /** The block's top-left corner and width (world px). The TOP zone is ~180 px tall (y 240..420). */
  x: number;
  y: number;
  w: number;
  /** Date labels, in date order (each listed in the sequence's texts). */
  stops: string[];
  /** A small label over the line's left end (in texts), e.g. "ตามเวลาสหรัฐฯ". */
  label?: string;
  /** The track lands (line draws, stops pop, dates fade in). */
  at: number;
  /** Marker positions over time, in time order; steps[0] places it. */
  steps: DateTrackStep[];
  /** Inset of the first and last stop from the block's edges (px; default 100: room for a centred, enlarged date). */
  inset?: number;
  /** Date size (px, display face). Default 36. */
  size?: number;
  exit?: { at: number };
  duration?: number;
}

export interface DateTrack extends Part<HTMLDivElement> {
  /** World x of stop i. */
  stopX(i: number): number;
  /** World y of the line. */
  lineY: number;
}

/** Every string the track renders: spread into the sequence's texts. */
export function dateTrackTexts(o: Pick<DateTrackOpts, "stops" | "label">): string[] {
  return [...o.stops, ...(o.label ? [o.label] : [])];
}

export function dateTrack(ctx: Pick<SequenceCtx, "text">, o: DateTrackOpts): DateTrack {
  if (o.stops.length < 2) throw new Error("dateTrack: needs at least 2 stops");
  if (!o.steps.length) throw new Error("dateTrack: needs at least one step");
  const n = o.stops.length;
  const inset = o.inset ?? 100;
  const size = o.size ?? 36;
  const x0 = o.x + inset;
  const x1 = o.x + o.w - inset;
  const stopX = (i: number) => x0 + ((x1 - x0) * i) / (n - 1);
  const labelH = o.label ? 46 : 0; // 28 px body at --lh-th
  const lineY = o.y + labelH + 34;
  const mark = 30;

  const el = htmlEl("div", "position:absolute;left:0;top:0;width:0;height:0", "fs-track");
  const tl = tl0();
  gsap.set(el, { autoAlpha: 1 });

  let label: HTMLDivElement | undefined;
  if (o.label) {
    label = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;white-space:nowrap;color:var(--ink-soft);`
      + "font:600 28px/var(--lh-th) var(--font-body)", "fs-track-label");
    ctx.text.th(label, o.label);
    el.append(label);
  }
  // The line: a --rule base and an --ink "told" overlay grown to the marker.
  const base = htmlEl("div", `position:absolute;left:${n3(x0)}px;top:${n3(lineY - 2)}px;width:${n3(x1 - x0)}px;height:4px;background:var(--rule);transform-origin:0 50%`, "fs-track-line");
  const told = htmlEl("div", `position:absolute;left:${n3(x0)}px;top:${n3(lineY - 3)}px;width:${n3(x1 - x0)}px;height:6px;background:var(--ink);transform-origin:0 50%`, "fs-track-told");
  el.append(base, told);
  const ticks = o.stops.map((_, i) => {
    const t = htmlEl("div", `position:absolute;left:${n3(stopX(i) - 7)}px;top:${n3(lineY - 7)}px;width:14px;height:14px;background:var(--ink-soft)`, "fs-track-tick");
    el.append(t);
    return t;
  });
  const dates = o.stops.map((d, i) => {
    // Centred under the stop: a fixed-width box (the gap between stops) with centred text, so nothing is measured.
    const bw = (x1 - x0) / (n - 1) - 8;
    const e = htmlEl("div", `position:absolute;left:${n3(stopX(i) - bw / 2)}px;top:${n3(lineY + 16)}px;width:${n3(bw)}px;text-align:center;white-space:nowrap;`
      + `font:var(--fw-display) ${n3(size)}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display);transform-origin:50% 0%`, "fs-track-date");
    ctx.text.th(e, d);
    el.append(e);
    return e;
  });
  const marker = htmlEl("div", `position:absolute;left:${n3(-mark / 2)}px;top:${n3(lineY - mark / 2)}px;width:${mark}px;height:${mark}px;`
    + "background:var(--accent);box-shadow:var(--shadow-hard)", "fs-track-marker");
  el.append(marker);

  // One channel: the marker's position in stops (float). Everything else is a function of it.
  const first = o.steps[0]!;
  const pos = channel(first.stop, (p) => {
    marker.style.transform = `translateX(${n3(stopX(0) + ((x1 - x0) * p) / (n - 1))}px)`;
    told.style.transform = `scaleX(${n3(clamp(p / (n - 1)))})`;
    dates.forEach((e, i) => {
      const near = clamp(1 - Math.abs(p - i)); // 1 on the stop, 0 one stop away
      const base = i <= p + 0.001 ? "--ink" : "--ink-soft";
      e.style.color = near > 0 ? mixVar(base, "--accent", near) : `var(${base})`;
      e.style.scale = n3(1 + 0.1 * near);
      ticks[i]!.style.background = i <= p + 0.001 ? "var(--ink)" : "var(--ink-soft)";
    });
  });

  // Landing: the line draws, ticks pop, dates fade up, then the marker drops onto its first stop.
  gsap.set(base, { scaleX: 0 });
  tl.to(base, { scaleX: 1, duration: 0.6, ease: EASE.move }, o.at);
  ticks.forEach((t, i) => {
    gsap.set(t, { scale: 0 });
    tl.to(t, { scale: 1, duration: 0.3, ease: EASE.pop }, o.at + 0.15 + i * 0.07);
  });
  dates.forEach((e, i) => {
    gsap.set(e, { autoAlpha: 0, y: 10 });
    tl.to(e, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, o.at + 0.2 + i * 0.07);
  });
  if (label) {
    gsap.set(label, { autoAlpha: 0 });
    tl.to(label, { autoAlpha: 1, duration: BEAT.enter, ease: "power1.out" }, o.at + 0.1);
  }
  gsap.set(marker, { autoAlpha: 0 });
  tl.to(marker, { autoAlpha: 1, duration: 0.2, ease: "none" }, Math.max(o.at, first.at) + 0.35);
  // The told line (its scale is the marker channel's) shows once the marker has landed.
  const toldIn = channel(0, (q) => { told.style.opacity = n3(q); });
  tl.to(toldIn, { v: 1, duration: 0.3, ease: "none" }, Math.max(o.at, first.at) + 0.35);
  for (const s of o.steps.slice(1)) tl.to(pos, { v: s.stop, duration: 0.7, ease: EASE.move }, s.at);

  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, stopX, lineY };
}
