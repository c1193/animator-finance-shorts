// pricePair(): two dated prices and the change between them, WITHOUT a price series (STYLE §4: no time series until a
// price-data source is chosen). A mini date line: point A at the left end, point B at the right end, each with its
// price over it and its date (and an optional note) under it; an optional tick between them at its true date
// position (e.g. the day a story broke), with its label; an optional span bar along the line (the stretch the price
// fell over), drawn left to right; and a giant change figure under the line, with its source chip directly under it
// (STYLE §3: sources sit under their number). Geometry is computed from the options; `tickX` is exact.
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, place, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { sourceChip } from "./source-chip.ts";

export interface PricePoint {
  /** e.g. "$239.24" and "6 ต.ค." (each in texts). */
  price: string;
  date: string;
  /** A small line under the date (in texts), e.g. "ราคาปิดสูงสุดรอบ 52 สัปดาห์". */
  note?: string;
  /** The point (dot + date + note) lands; the price lands at `priceAt` (default at). */
  at: number;
  priceAt?: number;
}

export interface PricePairOpts {
  /** Block top-left and width (world px). The line runs between the two dots, `inset` px in from each side. */
  x: number;
  y: number;
  w: number;
  inset?: number;
  a: PricePoint;
  b: PricePoint;
  /** Between A and B: `frac` = (tick date - A date) / (B date - A date). */
  tick?: { frac: number; label: string; at: number };
  /** The span bar along the line, A -> B, in --down (or --up). */
  span?: { at: number; dur?: number; tone?: "down" | "up" };
  /** The giant change figure under the line (in texts), e.g. "−32%". */
  change: { text: string; at: number; tone?: "down" | "up"; size?: number };
  /** Its source (ledger publishers, in texts): a chip directly under the figure. */
  source?: { text: string; at?: number };
  /** Price size px (default 84). */
  priceSize?: number;
  exit?: { at: number };
  duration?: number;
}

export interface PricePair extends Part<HTMLDivElement> {
  /** World x of the tick, and the change figure's box (for a marker loop). */
  tickX: number;
  changeBox: { x: number; y: number; w: number; h: number };
  /** Block height (px). */
  height: number;
}

/** Every string the block renders: spread into the sequence's texts. */
export function pricePairTexts(o: Pick<PricePairOpts, "a" | "b" | "tick" | "change" | "source">): string[] {
  const pt = (p: PricePoint) => [p.price, p.date, ...(p.note ? [p.note] : [])];
  return [...pt(o.a), ...pt(o.b), ...(o.tick ? [o.tick.label] : []), o.change.text, ...(o.source ? [o.source.text] : [])];
}

export function pricePair(ctx: Pick<SequenceCtx, "text">, o: PricePairOpts): PricePair {
  const inset = o.inset ?? 40;
  const ps = o.priceSize ?? 84;
  const cs = o.change.size ?? 240;
  const xa = o.x + inset, xb = o.x + o.w - inset;
  const priceH = ps * 1.3;
  const tickLabelY = o.y + priceH + 8;
  const lineY = tickLabelY + 34 * 1.65 + 26;
  const dateY = lineY + 22;
  const dateH = 40 * 1.65;
  const noteH = (o.a.note || o.b.note) ? 28 * 1.65 : 0;
  const changeY = dateY + dateH + noteH + 18;
  const changeH = cs * 1.3;
  const chipY = changeY + changeH + 6;
  const height = chipY + (o.source ? 40 : 0) - o.y;
  const tickX = o.tick ? xa + (xb - xa) * o.tick.frac : 0;

  const el = htmlEl("div", "position:absolute;left:0;top:0;width:0;height:0", "fs-pricepair");
  const tl = tl0();
  gsap.set(el, { autoAlpha: 1 });
  const disp = (px: number) => `font:var(--fw-display) ${n3(px)}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display);white-space:nowrap`;
  const num = (px: number) => `font:var(--fw-display) ${n3(px)}px/1.3 var(--font-num);white-space:nowrap`;
  const rise = (e: HTMLElement, at: number, dy = 14) => {
    gsap.set(e, { autoAlpha: 0, y: dy });
    tl.to(e, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, at);
  };

  // The line (--rule), drawn when A lands.
  const line = htmlEl("div", `position:absolute;left:${n3(xa)}px;top:${n3(lineY - 2)}px;width:${n3(xb - xa)}px;height:4px;background:var(--rule);transform-origin:0 50%`, "fs-pp-line");
  el.append(line);
  gsap.set(line, { scaleX: 0 });
  tl.to(line, { scaleX: 1, duration: 0.7, ease: EASE.move }, o.a.at);

  if (o.span) {
    const bar = htmlEl("div", `position:absolute;left:${n3(xa)}px;top:${n3(lineY - 6)}px;width:${n3(xb - xa)}px;height:12px;background:var(--${o.span.tone ?? "down"})`, "fs-pp-span");
    el.append(bar);
    const grow = channel(0, (q) => { bar.style.clipPath = `inset(0 ${n3((1 - q) * 100)}% 0 0)`; });
    tl.to(grow, { v: 1, duration: o.span.dur ?? 1.4, ease: "power1.inOut" }, o.span.at);
  }

  const point = (p: PricePoint, side: "a" | "b") => {
    const x = side === "a" ? xa : xb;
    const dot = htmlEl("div", `position:absolute;left:${n3(x - 12)}px;top:${n3(lineY - 12)}px;width:24px;height:24px;background:var(--ink)`, "fs-pp-dot");
    const align = side === "a" ? `left:${n3(o.x)}px` : `left:${n3(o.x + o.w)}px;transform:translateX(-100%)`;
    // The price: wrapped so the entrance's y tween never fights the right-anchoring translate.
    const priceWrap = htmlEl("div", `position:absolute;${align};top:${n3(o.y)}px`, "fs-pp-pricewrap");
    const price = htmlEl("div", `${num(ps)};color:var(--ink)`, "fs-pp-price");
    ctx.text.th(price, p.price);
    priceWrap.append(price);
    const dateWrap = htmlEl("div", `position:absolute;${align};top:${n3(dateY)}px;text-align:${side === "a" ? "left" : "right"}`, "fs-pp-datewrap");
    const date = htmlEl("div", `${disp(40)};color:var(--ink)`, "fs-pp-date");
    ctx.text.th(date, p.date);
    dateWrap.append(date);
    if (p.note) {
      const nt = htmlEl("div", "font:600 28px/var(--lh-th) var(--font-body);color:var(--ink-soft);white-space:nowrap", "fs-pp-note");
      ctx.text.th(nt, p.note);
      dateWrap.append(nt);
    }
    el.append(dot, priceWrap, dateWrap);
    gsap.set(dot, { scale: 0 });
    tl.to(dot, { scale: 1, duration: 0.35, ease: EASE.pop }, p.at);
    rise(date, p.at + 0.1);
    if (p.note) rise(dateWrap.lastElementChild as HTMLElement, p.at + 0.25);
    rise(price, p.priceAt ?? p.at, 24);
  };
  point(o.a, "a");
  point(o.b, "b");

  if (o.tick) {
    const t = o.tick;
    const mark = htmlEl("div", `position:absolute;left:${n3(tickX - 3)}px;top:${n3(lineY - 22)}px;width:6px;height:44px;background:var(--accent)`, "fs-pp-tick");
    const lab = htmlEl("div", `position:absolute;left:${n3(tickX)}px;top:${n3(tickLabelY)}px;transform:translateX(-50%)`, "fs-pp-ticklabelwrap");
    const lt = htmlEl("div", "white-space:nowrap;color:var(--accent);font:700 34px/var(--lh-th) var(--font-body)", "fs-pp-ticklabel");
    ctx.text.th(lt, t.label);
    lab.append(lt);
    el.append(mark, lab);
    gsap.set(mark, { scaleY: 0, transformOrigin: "50% 50%" });
    tl.to(mark, { scaleY: 1, duration: 0.35, ease: EASE.pop }, t.at);
    rise(lt, t.at + 0.1, 10);
  }

  const ch = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(changeY)}px;${num(cs)};color:var(--${o.change.tone ?? "down"})`, "fs-pp-change");
  ctx.text.th(ch, o.change.text);
  el.append(ch);
  gsap.set(ch, { autoAlpha: 0, y: cs * 0.12, scale: 1.04, transformOrigin: "0% 50%" });
  tl.to(ch, { autoAlpha: 1, y: 0, scale: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.change.at);

  if (o.source) {
    const chip = sourceChip(ctx, o.source.text, { x: o.x + 4, y: chipY, anchor: "top-left", kind: "data", enter: { at: o.source.at ?? o.change.at + 0.4 }, duration: o.duration });
    el.append(chip.el);
    place(tl, chip, 0);
  }

  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  // The change figure's box: its line box; the width is an estimate (digits ~0.58 em, % ~0.85 em) for annotations.
  const estW = cs * (0.58 * o.change.text.replace(/[%.]/g, "").length + 0.85 * (o.change.text.includes("%") ? 1 : 0) + 0.25 * (o.change.text.includes(".") ? 1 : 0));
  return { el, tl, tickX, height, changeBox: { x: o.x, y: changeY, w: estW, h: changeH } };
}
