// bigFigure(): one big number on screen ("40/41"), set in the display face, built from pieces that each land on
// their own word ("40" on "40", "/41" on "จาก 41"). Straight on the ground in --ink, or pasted on a --surface
// paper strip (look B over footage). The strip is sized for the whole figure from the first piece, so later pieces
// land into place without a reflow. Digits are short and have no Thai stacking marks, so the line height is tight.
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, place, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { sourceChip } from "./source-chip.ts";

export interface BigFigurePiece {
  /** Listed in the sequence's texts (digits too). */
  text: string;
  /** Sequence time it lands. */
  at: number;
  /** Ink token for this piece (default --ink / --on-surface). */
  color?: string;
}

export interface BigFigureOpts {
  /** Top-left corner (world px). */
  x: number;
  y: number;
  /** Font size px (default 168). */
  size?: number;
  plate?: "surface" | "none";
  exit?: { at: number };
  duration?: number;
}

/** Every string the figure renders: spread into the sequence's texts. */
export function bigFigureTexts(pieces: Pick<BigFigurePiece, "text">[]): string[] {
  return pieces.map((p) => p.text);
}

export function bigFigure(ctx: Pick<SequenceCtx, "text">, pieces: BigFigurePiece[], o: BigFigureOpts): Part<HTMLDivElement> {
  if (!pieces.length) throw new Error("bigFigure: no pieces");
  const size = o.size ?? 168;
  const surface = (o.plate ?? "none") === "surface";
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px`, "fs-figure");
  el.dataset.own = "figure";
  const body = htmlEl("div", "display:flex;align-items:baseline;white-space:nowrap;"
    + `font-family:var(--font-display);font-weight:var(--fw-display);font-size:${n3(size)}px;line-height:1.3;`
    + (surface ? "background:var(--surface);padding:0 0.16em 0.02em;border-radius:var(--radius-plate);box-shadow:var(--shadow-hard)" : ""),
    "fs-figure-body");
  const spans = pieces.map((p) => {
    const s = htmlEl("span", `display:inline-block;color:var(${p.color ?? (surface ? "--on-surface" : "--ink")})`, "fs-figure-piece");
    ctx.text.th(s, p.text);
    body.append(s);
    return s;
  });
  el.append(body);

  const tl = tl0();
  const first = Math.min(...pieces.map((p) => p.at));
  if (surface) {
    // The strip is laid down left to right just before the first piece lands.
    // inset right runs 100% -> -4% (hidden until it starts, per the audit's wipe rule; ends past the hard shadow).
    const clip = channel(0, (q) => { body.style.clipPath = `inset(-6% ${n3((1 - q) * 104 - 4)}% -14% 0)`; });
    tl.to(clip, { v: 1, duration: 0.32, ease: EASE.enter }, Math.max(0, first - 0.12));
  }
  pieces.forEach((p, i) => {
    gsap.set(spans[i]!, { autoAlpha: 0, y: size * 0.14 });
    tl.to(spans[i]!, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, p.at);
  });
  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}

export interface MoveFigureOpts {
  /** Top-left corner (world px). */
  x: number;
  y: number;
  /** The day (display face, in texts), e.g. "จันทร์ 9 พ.ย.". */
  date: string;
  /** The ticker, e.g. "NVDA" (in texts). */
  ticker: string;
  /** The day's change, e.g. pctText(-4.27) = "−4.3%" (in texts). */
  change: string;
  tone?: "down" | "up";
  /** Change size px (default 180); the ticker is 0.36 of it, the date 44 px. */
  size?: number;
  /** row: ticker and change on one baseline (default); stack: ticker over the change (a narrow column). */
  layout?: "row" | "stack";
  /** Ledger publishers (in texts): a "ที่มา" chip directly under the figure. */
  source?: string;
  /** Date + ticker land; the change lands on its word (`changeAt`); the chip after it (`sourceAt`, default changeAt + 0.4). */
  at: number;
  changeAt: number;
  sourceAt?: number;
  exit?: { at: number };
  duration?: number;
}

/** Every string a moveFigure renders: spread into the sequence's texts. */
export function moveFigureTexts(o: Pick<MoveFigureOpts, "date" | "ticker" | "change" | "source">): string[] {
  return [o.date, o.ticker, o.change, ...(o.source ? [o.source] : [])];
}

/** moveFigure() height (px) from its options. */
export function moveFigureHeight(o: Pick<MoveFigureOpts, "size" | "source" | "layout">): number {
  const size = o.size ?? 180;
  return 44 * 1.65 + (o.layout === "stack" ? size * 0.36 * 1.3 : 0) + size * 1.3 + (o.source ? 8 + 40 : 0);
}

/**
 * moveFigure(): one day's price move as the hero number (storyboard-v2: "big figure NVDA −4.3% with its date and its
 * source chip"): the day over a row of ticker + giant change (in --down / --up), and the source chip directly under
 * the number (STYLE §3). The frame (day + ticker) can land before the number, which lands on its word.
 */
export function moveFigure(ctx: Pick<SequenceCtx, "text">, o: MoveFigureOpts): Part<HTMLDivElement> {
  const size = o.size ?? 180;
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px`, "fs-move");
  el.dataset.own = "figure";
  const date = htmlEl("div", "white-space:nowrap;color:var(--ink);font:var(--fw-display) 44px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-move-date");
  ctx.text.th(date, o.date);
  const stack = o.layout === "stack";
  const row = htmlEl("div", stack ? "display:flex;flex-direction:column;align-items:flex-start;white-space:nowrap"
    : `display:flex;align-items:baseline;gap:${n3(size * 0.14)}px;white-space:nowrap;height:${n3(size * 1.3)}px`, "fs-move-row");
  const tick = htmlEl("div", `color:var(--ink);font:var(--fw-display) ${n3(size * 0.36)}px/1.3 var(--font-display)`, "fs-move-ticker");
  ctx.text.th(tick, o.ticker);
  const ch = htmlEl("div", `color:var(--${o.tone ?? "down"});font:var(--fw-display) ${n3(size)}px/1.3 var(--font-num)`, "fs-move-change");
  ctx.text.th(ch, o.change);
  row.append(tick, ch);
  el.append(date, row);

  const tl = tl0();
  gsap.set(el, { autoAlpha: 1 });
  for (const [e, a] of [[date, o.at], [tick, o.at + 0.15]] as const) {
    gsap.set(e, { autoAlpha: 0, x: -16 });
    tl.to(e, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, a);
  }
  gsap.set(ch, { autoAlpha: 0, y: size * 0.14, scale: 1.05, transformOrigin: "0% 70%" });
  tl.to(ch, { autoAlpha: 1, y: 0, scale: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.changeAt);
  if (o.source) {
    const chip = sourceChip(ctx, o.source, { x: 4, y: moveFigureHeight({ size, layout: o.layout }) + 8, anchor: "top-left", kind: "data", enter: { at: o.sourceAt ?? o.changeAt + 0.4 }, duration: o.duration });
    el.append(chip.el);
    place(tl, chip, 0);
  }
  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}
