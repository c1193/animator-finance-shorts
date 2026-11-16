// asOfStamp(): the "ข้อมูล ณ <date time>" mark (spec §3.5, §4 signature). A small outlined plate, tilted by
// --stamp-rotate, that lands like a stamp (or fades). Text comes from asOfText(iso) so every clip writes the
// timestamp the same way.
import { BEAT, EASE, gsap, htmlEl, n3, padTo, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface AsOfStampOpts {
  /** Top-left corner (world px). */
  x: number;
  y: number;
  /** stamp: lands from 1.4x with a settle; fade: plain fade. */
  enter?: { at: number; kind?: "stamp" | "fade" };
  exit?: { at: number };
  duration?: number;
}

/** `text` must be asOfText(iso) (listed in the sequence's texts). */
export function asOfStamp(ctx: Pick<SequenceCtx, "text">, text: string, o: AsOfStampOpts): Part<HTMLDivElement> {
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px`, "fs-asof");
  const tilt = htmlEl("div", "rotate:var(--stamp-rotate);transform-origin:0 50%", "fs-asof-tilt");
  const body = htmlEl("div",
    "display:inline-flex;align-items:center;gap:0.45em;white-space:nowrap;padding:0.02em 0.6em 0.06em 0.5em;"
    + "background:var(--stamp-bg);border:var(--line-thin) solid var(--stamp-line);border-radius:var(--radius-plate);color:var(--stamp-ink);"
    + "font:600 var(--fs-stamp)/var(--lh-th) var(--font-body)",
    "fs-asof-body");
  // A filled square: the "recorded at" mark (no glyph dependency).
  const dot = htmlEl("span", "display:inline-block;width:0.42em;height:0.42em;background:var(--accent);flex:none", "fs-asof-dot");
  const t = htmlEl("span", "", "fs-asof-text");
  ctx.text.th(t, text);
  body.append(dot, t);
  tilt.append(body);
  el.append(tilt);

  const tl = tl0();
  gsap.set(body, { autoAlpha: 1, scale: 1, transformOrigin: "0% 50%" });
  if (o.enter) {
    const a = o.enter.at;
    if ((o.enter.kind ?? "stamp") === "stamp") {
      gsap.set(body, { autoAlpha: 0, scale: 1.4 });
      tl.to(body, { autoAlpha: 1, scale: 1, duration: 0.16, ease: "power4.in" }, a);
      tl.to(body, { scale: 0.97, duration: 0.06, ease: "power1.out" }, a + 0.16);
      tl.to(body, { scale: 1, duration: 0.2, ease: EASE.pop }, a + 0.22);
    } else {
      gsap.set(body, { autoAlpha: 0 });
      tl.to(body, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, a);
    }
  }
  if (o.exit) tl.to(body, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}

export interface StatusStampOpts {
  /** Anchor corner (world px): top-left by default, or top-right (the stamp then grows leftward). */
  x: number;
  y: number;
  anchor?: "top-left" | "top-right";
  /** Status text size: title (--fs-card-title, default) or body (--fs-card-body). */
  size?: "title" | "body";
  /** Lands like a rubber stamp (from 1.4x with a settle). */
  at: number;
  exit?: { at: number };
  duration?: number;
}

/**
 * statusStamp(): a rubber-stamp status mark in --accent ink (an outlined plate on --stamp-bg, tilted by
 * --stamp-rotate): an optional small attribution line (`kicker`, e.g. who said it, where, when) over the status in the
 * display face. Both strings go in the sequence's texts. Same landing as asOfStamp, so stamps read as one family.
 */
export function statusStamp(ctx: Pick<SequenceCtx, "text">, s: { kicker?: string; text: string }, o: StatusStampOpts): Part<HTMLDivElement> {
  const right = o.anchor === "top-right";
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;${right ? "transform:translateX(-100%)" : ""}`, "fs-status");
  const tilt = htmlEl("div", `rotate:var(--stamp-rotate);transform-origin:${right ? "100%" : "0"} 50%`, "fs-status-tilt");
  const body = htmlEl("div",
    "display:inline-flex;flex-direction:column;white-space:nowrap;padding:0.1em 0.55em 0.16em;"
    + "background:var(--stamp-bg);border:var(--line) solid var(--accent);border-radius:var(--radius-plate);color:var(--accent);"
    + "box-shadow:var(--shadow-hard)",
    "fs-status-body");
  if (s.kicker) {
    const k = htmlEl("div", "font:600 var(--fs-card-key)/var(--lh-th) var(--font-body);color:var(--ink)", "fs-status-kicker");
    ctx.text.th(k, s.kicker);
    body.append(k);
  }
  const t = htmlEl("div", `font:var(--fw-display) var(${o.size === "body" ? "--fs-card-body" : "--fs-card-title"})/var(--lh-th) var(--font-display);`
    + "font-stretch:var(--fstretch-display)", "fs-status-text");
  ctx.text.th(t, s.text);
  body.append(t);
  tilt.append(body);
  el.append(tilt);

  const tl = tl0();
  gsap.set(body, { autoAlpha: 0, scale: 1.4, transformOrigin: right ? "100% 50%" : "0% 50%" });
  tl.to(body, { autoAlpha: 1, scale: 1, duration: 0.16, ease: "power4.in" }, o.at);
  tl.to(body, { scale: 0.97, duration: 0.06, ease: "power1.out" }, o.at + 0.16);
  tl.to(body, { scale: 1, duration: 0.2, ease: EASE.pop }, o.at + 0.22);
  if (o.exit) tl.to(body, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}
