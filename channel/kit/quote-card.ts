// quoteCard(): a pulled quote on a --surface plate with an --accent edge and a drawn opening-quote mark (SVG, so no
// glyph has to be segmented) in a left column. The quote wraps by words in the display face; an optional `cite` line
// (ink-soft, --fs-chip) under it carries the attribution when the credit chip's baseline is taken.
import { BEAT, EASE, gsap, htmlEl, n3, padTo, preroll, svgEl, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface QuoteCardOpts {
  /** Top-left corner and width (world px). The height follows the text. */
  x: number;
  y: number;
  w: number;
  /** title: --fs-card-title; body: --fs-card-body. Default title. */
  size?: "title" | "body";
  /** Attribution under the quote, one string per line (each in texts, never wrapped), e.g. a register credit split
   *  as ["Jensen Huang", "NVIDIA GTC Berlin keynote · 21 ต.ค. 2026"]. */
  cite?: string | string[];
  at: number;
  exit?: { at: number; kind?: "fade" | "cut" };
  duration?: number;
}

/** The opening-quote mark: two filled teardrops in --accent. */
function quoteMark(size: number): SVGSVGElement {
  const s = svgEl("svg", { width: size, height: size * 0.8, viewBox: "0 0 50 40" });
  s.style.cssText = "display:block;flex:none";
  for (const dx of [0, 27]) {
    const p = svgEl("path", { d: `M${dx + 20} 2 C ${dx + 8} 6, ${dx + 1} 16, ${dx + 1} 27 C ${dx + 1} 34, ${dx + 5} 38, ${dx + 11} 38 C ${dx + 17} 38, ${dx + 21} 34, ${dx + 21} 28 C ${dx + 21} 22, ${dx + 17} 19, ${dx + 11} 19 C ${dx + 12} 12, ${dx + 16} 8, ${dx + 22} 5 Z` });
    p.style.fill = "var(--accent)";
    s.append(p);
  }
  return s;
}

/**
 * `text` wraps by words inside the card, or is given as lines (each in texts, never wrapped): set the breaks yourself
 * when a fit is tight, since the check page and the HyperFrames render can wrap a near-full line differently.
 */
export function quoteCard(ctx: Pick<SequenceCtx, "text">, text: string | string[], o: QuoteCardOpts): Part<HTMLDivElement> {
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px`, "fs-quote");
  const card = htmlEl("div", "position:relative;background:var(--surface);color:var(--on-surface);border-radius:var(--radius-card);"
    + "border-left:calc(var(--line-accent) * 2) solid var(--accent);box-shadow:var(--shadow-hard);padding:16px 26px 16px 22px", "fs-quote-card");
  const row = htmlEl("div", "display:flex;gap:16px;align-items:flex-start", "fs-quote-row");
  const mark = quoteMark(40);
  mark.style.marginTop = "10px";
  const t = htmlEl("div", `flex:1;min-width:0;font:var(--fw-display) var(${o.size === "body" ? "--fs-card-body" : "--fs-card-title"})/var(--lh-th) var(--font-display);`
    + "font-stretch:var(--fstretch-display)", "fs-quote-text");
  if (typeof text === "string") ctx.text.th(t, text, { maxWidth: o.w - 120 });
  else {
    for (const line of text) {
      const l = htmlEl("div", "white-space:nowrap", "fs-quote-line");
      ctx.text.th(l, line);
      t.append(l);
    }
  }
  row.append(mark, t);
  card.append(row);
  if (o.cite) {
    // Full card width (under the mark too), one nowrap line per entry.
    const c = htmlEl("div", "margin-top:4px;padding-top:4px;border-top:var(--line-thin) solid var(--rule);"
      + "color:var(--on-surface-soft);font:600 var(--fs-chip)/var(--lh-th) var(--font-body)", "fs-quote-cite");
    for (const line of typeof o.cite === "string" ? [o.cite] : o.cite) {
      const l = htmlEl("div", "white-space:nowrap", "fs-quote-cite-line");
      ctx.text.th(l, line);
      c.append(l);
    }
    card.append(c);
  }
  el.append(card);

  const tl = tl0();
  gsap.set(el, { autoAlpha: 1 });
  gsap.set(card, { autoAlpha: 0, y: 30 });
  tl.to(card, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.at);
  tl.to(card, { y: 0, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.at);
  gsap.set(mark, { scale: 0, transformOrigin: "0% 100%" });
  tl.to(mark, { scale: 1, duration: 0.4, ease: EASE.pop }, o.at + 0.1);
  if (o.exit) {
    if (o.exit.kind === "cut") tl.set(el, { autoAlpha: 0 }, o.exit.at);
    else tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  }
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}
