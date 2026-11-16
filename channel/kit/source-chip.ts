// sourceChip(): the on-screen citation (spec §4 signature). One line: a kind word ("ภาพ" = picture credit,
// "ที่มา" = data source) and the credit text. It sits with what it sources (STYLE §3): a source top-left-anchored
// directly under its number, card or sticker, on a --surface plate with an --accent edge; a footage credit
// (kind "media") small and on one line, on a translucent --credit-plate at the frame's bottom-left, above the caption
// band. A print's credit is not a chip: photoPrint sets it in the print's bottom margin with creditLine(). Never on a
// shared baseline.
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, preroll, tl0, type Part, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { KIT_TEXTS } from "./text.ts";
import { SAFE } from "./tokens.ts";

/** Picture-credit type size, px (STYLE §3, Shin 2026-11-16: one line, small, never over the picture). */
export const CREDIT_PX = 20;
/** A credit too wide for its room shrinks down to this size before it drops trailing parts. */
export const CREDIT_MIN_PX = 16;

export interface CreditLine {
  /** "ภาพ" and the parts joined with " · " on one line, CREDIT_PX until fit() runs. Not positioned. */
  el: HTMLDivElement;
  /**
   * Fits the line into `w` px: the largest size up to CREDIT_PX, down to CREDIT_MIN_PX; below that, trailing parts
   * are dropped one by one (never the first: the outlet). A first part too wide even at the floor stays whole and
   * runs past `w`. A pure function of `w` (sizes come from one measure at creation), so it may run every frame.
   */
  fit(w: number): { px: number; parts: number };
}

/**
 * A picture credit as one line (STYLE §3). `text` is the register credit (mediaCredit), or its parts (e.g. the credit
 * and "where, when"), each already in `texts`; they are joined with " · ". tone paper: plain ink, for a print's paper
 * margin; plate: a translucent dark plate with an --accent edge, for footage. Measured once, on a hidden probe in the
 * page (fonts are loaded before mount, so every page measures the same).
 */
export function creditLine(ctx: Pick<SequenceCtx, "text">, text: string | string[], o: { tone: "paper" | "plate" }): CreditLine {
  const parts = typeof text === "string" ? [text] : text;
  if (!parts.length) throw new Error("creditLine: empty credit");
  const plate = o.tone === "plate";
  const el = htmlEl("div",
    `display:flex;align-items:baseline;gap:0.36em;white-space:nowrap;font:400 ${CREDIT_PX}px/var(--lh-th) var(--font-body);`
    + (plate
      ? "padding:0 0.5em 0 0.42em;background:var(--credit-plate);color:var(--on-credit-plate);"
        + "border-left:var(--line-accent) solid var(--accent);border-radius:var(--radius-plate)"
      : "color:var(--on-surface)"),
    "fs-credit");
  const kind = htmlEl("span", `font-weight:600;margin-right:0.12em;${plate ? "opacity:0.75" : "color:var(--on-surface-soft)"}`, "fs-credit-kind");
  ctx.text.th(kind, KIT_TEXTS.chipMedia);
  el.append(kind);
  // One group per part: the first is the outlet; each later one carries its " · " and is dropped as a whole.
  const groups = parts.map((p, i) => {
    const g = htmlEl("span", "white-space:nowrap", i ? "fs-credit-more" : "fs-credit-main");
    if (i) {
      const sep = htmlEl("span", `margin-right:0.36em;${plate ? "opacity:0.75" : "color:var(--on-surface-soft)"}`, "fs-credit-sep");
      sep.textContent = "·";
      g.append(sep);
    }
    const t = htmlEl("span", "", "fs-credit-text");
    ctx.text.th(t, p);
    g.append(t);
    el.append(g);
    return g;
  });

  // Natural width (layout px at CREDIT_PX) up to and including each group.
  const doc = el.ownerDocument;
  const probe = htmlEl("div", "position:absolute;left:0;top:0;visibility:hidden;pointer-events:none", "fs-credit-probe");
  probe.append(el);
  (doc.body ?? doc.documentElement).append(probe);
  const r = el.getBoundingClientRect();
  const k = el.offsetWidth > 0 ? r.width / el.offsetWidth : 1; // undo any page scale
  const cs = doc.defaultView!.getComputedStyle(el);
  const tail = parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth);
  const widths = groups.map((g) => (g.getBoundingClientRect().right - r.left) / k + tail);
  probe.remove();
  if (!(widths[0]! > 0)) throw new Error(`creditLine: "${parts[0]}" measured 0 px wide (is the page laid out?)`);

  let cur = { px: CREDIT_PX, parts: parts.length };
  const fit = (w: number) => {
    // Kept 2 px under w: the plate's border does not scale with the type.
    const room = w - 2;
    // The whole line at the largest quarter-px size that fits; below the floor, the floor and as many parts as fit.
    const px = Math.min(CREDIT_PX, Math.floor((CREDIT_PX * room) / widths.at(-1)! * 4) / 4);
    let next = { px, parts: parts.length };
    if (px < CREDIT_MIN_PX) {
      let n = parts.length;
      while (n > 1 && (widths[n - 1]! * CREDIT_MIN_PX) / CREDIT_PX > room) n--;
      next = { px: CREDIT_MIN_PX, parts: n };
    }
    if (next.px !== cur.px) el.style.fontSize = `${n3(next.px)}px`;
    if (next.parts !== cur.parts) groups.forEach((g, i) => { g.style.display = i < next.parts ? "" : "none"; });
    cur = next;
    return next;
  };
  return { el, fit };
}

export interface SourceChipOpts {
  x: number;
  /** Baseline: the chip's bottom edge (world px). */
  y: number;
  /** Which corner sits on (x, y). Default bottom-left. */
  anchor?: "bottom-left" | "bottom-right" | "top-left";
  /**
   * media: a footage credit ("ภาพ"): small, one line (an array's parts joined with " · "), on a translucent dark plate;
   * data: a number's source ("ที่มา"); note: no kind word (an attributed aside).
   */
  kind?: "media" | "data" | "note";
  /**
   * data/note: wrap limit for one over-long word (px); the chip itself never wraps. media: the room the credit fits
   * into (creditLine fit), default from x to the button column (x 850).
   */
  maxWidth?: number;
  enter?: { at: number };
  exit?: { at: number };
  duration?: number;
}

export interface SourceChip extends Part<HTMLDivElement> {
  out(tl: Timeline, at: number): void;
}

/**
 * data/note: `text` is one line, or several (each nowrap, stacked, the kind word on the first); a bottom-anchored chip
 * grows upward. media: always one line (creditLine).
 */
export function sourceChip(ctx: Pick<SequenceCtx, "text">, text: string | string[], o: SourceChipOpts): SourceChip {
  const anchor = o.anchor ?? "bottom-left";
  const tx = anchor === "bottom-right" ? -100 : 0;
  const ty = anchor === "top-left" ? 0 : -100;
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;transform:translate(${tx}%, ${ty}%)`, "fs-chip");
  const kindOf = o.kind ?? "media";
  let body: HTMLDivElement;
  if (kindOf === "media") {
    const line = creditLine(ctx, text, { tone: "plate" });
    line.fit(o.maxWidth ?? (anchor === "bottom-right" ? o.x - SAFE.left : SAFE.railRight - o.x));
    body = line.el;
    body.classList.add("fs-chip-body");
  } else {
    body = htmlEl("div",
      "display:flex;align-items:baseline;gap:0.5em;white-space:nowrap;padding:0.1em 0.7em 0.14em 0.6em;"
      + "background:var(--surface);color:var(--on-surface);border-left:var(--line-accent) solid var(--accent);"
      + "border-radius:var(--radius-plate);font:400 var(--fs-chip)/var(--lh-th) var(--font-body);box-shadow:var(--shadow-hard)",
      "fs-chip-body");
    if (kindOf !== "note") {
      const kind = htmlEl("span", "color:var(--on-surface-soft);font-weight:600", "fs-chip-kind");
      ctx.text.th(kind, KIT_TEXTS.chipData);
      body.append(kind);
    }
    const t = htmlEl("span", typeof text === "string" ? "" : "display:inline-flex;flex-direction:column", "fs-chip-text");
    if (typeof text === "string") ctx.text.th(t, text, o.maxWidth ? { maxWidth: o.maxWidth } : undefined);
    else {
      for (const line of text) {
        const l = htmlEl("span", "white-space:nowrap", "fs-chip-line");
        ctx.text.th(l, line);
        t.append(l);
      }
    }
    body.append(t);
  }
  el.append(body);

  const tl = tl0();
  gsap.set(body, { autoAlpha: 1, x: 0 });
  if (o.enter) {
    // Wipe in from the anchor side (clip channel; extends past the box so the hard shadow survives).
    const fromRight = anchor === "bottom-right";
    const clip = channel(0, (p) => {
      const h = n3((1 - p) * 110);
      el.style.clipPath = fromRight ? `inset(-20% -10% -40% ${h}%)` : `inset(-20% ${h}% -40% -10%)`;
    });
    tl.to(clip, { v: 1, duration: BEAT.enter, ease: EASE.enter }, o.enter.at);
    gsap.set(body, { x: fromRight ? 14 : -14 });
    tl.to(body, { x: 0, duration: BEAT.enter, ease: EASE.enter }, o.enter.at);
  }
  const api: SourceChip = {
    el, tl,
    out(t2, at) { t2.to(body, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, at); },
  };
  if (o.exit) api.out(tl, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return api;
}
