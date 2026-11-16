// newsCard(): a news report as a paper card (look B): the outlet's masthead (its logo, never recoloured, on the
// light card) with the date at the right, a newspaper double rule, an attribution kicker in --accent ("NYT รายงาน",
// "สื่อรายงาน"), then a Thai paraphrase headline in the display face. The masthead is the attribution: no extra
// credit line. Lines are given explicitly (never wrapped), so check and render break them the same way.
// Heights are computed from the options (newsCardHeight), never measured. An optional `scale` step makes the card
// step back (e.g. to make room for the responses under it); text sizes are chosen so they stay >= 24 px after it.
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, place, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { logoMark, type LogoSource } from "./logo-chip.ts";

export interface HeadPart { text: string; tone?: "ink" | "accent" | "down" | "soft" }

export interface NewsCardOpts {
  /** Top-left corner and width (world px). */
  x: number;
  y: number;
  w: number;
  masthead: LogoSource;
  /** Masthead height px (default 44). */
  mastH?: number;
  /** Top-right of the masthead row (in texts), e.g. "29 ต.ค. 2026". */
  date?: string;
  /** Attribution line over the headline (in texts), in --accent. */
  kicker?: string;
  /** Headline lines (each in texts as a whole string, or as parts with their own tone). */
  headline: (string | HeadPart[])[];
  /** Headline size px (default 60). */
  size?: number;
  /** Card lands; kicker and headline follow (defaults at + 0.3 / at + 0.45). */
  at: number;
  kickerAt?: number;
  headlineAt?: number;
  /** Steps back: scale to `to` around its top-left corner. */
  scale?: { at: number; to: number; dur?: number };
  exit?: { at: number; kind?: "fade" | "cut" };
  duration?: number;
}

export interface NewsCard extends Part<HTMLDivElement> {
  height: number;
}

const PAD_X = 34, PAD_T = 20, PAD_B = 22, RULE_H = 30, KICK = 30;

/** Card height (px) from the options. */
export function newsCardHeight(o: Pick<NewsCardOpts, "mastH" | "date" | "kicker" | "headline" | "size">): number {
  const row = Math.max(o.mastH ?? 44, o.date ? 28 * 1.65 : 0);
  return PAD_T + row + RULE_H + (o.kicker ? KICK * 1.65 : 0) + o.headline.length * (o.size ?? 60) * 1.65 + PAD_B;
}

/** Every string the card renders: spread into the sequence's texts. */
export function newsCardTexts(o: Pick<NewsCardOpts, "date" | "kicker" | "headline">): string[] {
  return [...(o.date ? [o.date] : []), ...(o.kicker ? [o.kicker] : []),
    ...o.headline.flatMap((l) => (typeof l === "string" ? [l] : l.map((p) => p.text)))];
}

const tone = (t: HeadPart["tone"]) => `var(${t === "accent" ? "--accent" : t === "down" ? "--down" : t === "soft" ? "--on-surface-soft" : "--on-surface"})`;

export function newsCard(ctx: Pick<SequenceCtx, "text">, o: NewsCardOpts): NewsCard {
  const size = o.size ?? 60;
  const mastH = o.mastH ?? 44;
  const height = newsCardHeight(o);
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px;height:${n3(height)}px`, "fs-news");
  const card = htmlEl("div", `position:absolute;inset:0;box-sizing:border-box;padding:${PAD_T}px ${PAD_X}px ${PAD_B}px;`
    + "background:var(--surface);color:var(--on-surface);box-shadow:var(--shadow-hard)", "fs-news-card");
  const rowH = Math.max(mastH, o.date ? 28 * 1.65 : 0);
  const row = htmlEl("div", `display:flex;align-items:center;justify-content:space-between;height:${n3(rowH)}px`, "fs-news-mast");
  const mark = logoMark(o.masthead, mastH);
  row.append(mark.el);
  if (o.date) {
    const d = htmlEl("div", "white-space:nowrap;color:var(--on-surface-soft);font:600 28px/var(--lh-th) var(--font-body)", "fs-news-date");
    ctx.text.th(d, o.date);
    row.append(d);
  }
  // Newspaper double rule: a heavy line over a hairline.
  const rule = htmlEl("div", `height:${RULE_H}px;display:flex;flex-direction:column;justify-content:center;gap:3px;transform-origin:0 50%`, "fs-news-rule");
  rule.append(htmlEl("div", "height:4px;background:var(--on-surface)", "fs-news-rule-a"), htmlEl("div", "height:2px;background:var(--on-surface)", "fs-news-rule-b"));
  card.append(row, rule);
  let kick: HTMLDivElement | undefined;
  if (o.kicker) {
    kick = htmlEl("div", `white-space:nowrap;color:var(--accent);font:700 ${KICK}px/var(--lh-th) var(--font-body)`, "fs-news-kicker");
    ctx.text.th(kick, o.kicker);
    card.append(kick);
  }
  const lines = o.headline.map((l) => {
    const e = htmlEl("div", `white-space:nowrap;font:var(--fw-display) ${n3(size)}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-news-line");
    if (typeof l === "string") {
      e.style.color = tone("ink");
      ctx.text.th(e, l);
    } else {
      l.forEach((p, j) => {
        const s = htmlEl("span", `color:${tone(p.tone)}`, "fs-news-part");
        ctx.text.th(s, p.text);
        if (j > 0) e.append(" ");
        e.append(s);
      });
    }
    card.append(e);
    return e;
  });
  el.append(card);

  const tl = tl0();
  if (mark.tl) place(tl, mark.tl, 0);
  gsap.set(el, { autoAlpha: 1, scale: 1, transformOrigin: "0% 0%" });
  gsap.set(card, { autoAlpha: 0, y: 34 });
  tl.to(card, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.at);
  tl.to(card, { y: 0, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.at);
  gsap.set(rule, { scaleX: 0 });
  tl.to(rule, { scaleX: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.at + 0.15);
  if (kick) {
    gsap.set(kick, { autoAlpha: 0, x: -14 });
    tl.to(kick, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, o.kickerAt ?? o.at + 0.3);
  }
  const ha = o.headlineAt ?? o.at + 0.45;
  lines.forEach((e, i) => {
    // Each line wiped in left to right (a clip channel: hidden until it starts).
    const clip = channel(0, (q) => { e.style.clipPath = `inset(-20% ${n3((1 - q) * 104 - 2)}% -20% -2%)`; });
    tl.to(clip, { v: 1, duration: BEAT.enter + 0.15, ease: EASE.enter }, ha + i * 0.18);
  });
  if (o.scale) tl.to(el, { scale: o.scale.to, duration: o.scale.dur ?? 0.6, ease: EASE.move }, o.scale.at);
  if (o.exit) {
    if (o.exit.kind === "cut") tl.set(el, { autoAlpha: 0 }, o.exit.at);
    else tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  }
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, height };
}
