// s06-watch (storyboard-v2 row s06-watch; script v5.1 b16, b17): Part 3, the earnings watch. One big watch card
// (the channel signature, STYLE §1: what to watch and when, never what to do).
// Zones (R19, channel/kit/tokens.ts ZONE):
//   TOP     y 240..420  the section headline: the card's own accent tab with the watch mark, "จุดเฝ้าระวัง" (said once).
//   STAGE   y 332..1179 the card body hangs from the tab: 780 wide (x 70..850) because it crosses y 840 (STYLE §3).
//   CAPTION y 1308..1440 engine captions only; nothing is drawn there.
// Card rows, in narration order:
//   เมื่อไหร่  (b16) "พุธ 18 พ.ย." lands on "วันพุธที่ 18", "~04:20 น. (เวลาไทย)" on "ตีสี่ยี่สิบ" (the shot's one marker
//            stroke under it), its source chip under it. The NVIDIA logo (lg-01, never recoloured) sits on the card's
//            white surface, top-right: whose results these are.
//   ดูอะไร   (b16 "Nvidia จะประกาศงบ") "รายได้ไตรมาส 3 ปีงบ 2027 (ราว ส.ค.–ต.ค. 2026)"; then (b17) two zero-based bars on
//            one scale: Nvidia's own guidance $108.0B with its ±2% range drawn as a whisker, and the LSEG consensus
//            $108.9B, each drawn on its number's word, each with its own source chip directly under it. The bars are
//            almost the same length because the numbers are: no truncated axis, no derived gap figure.
// No "ทำไมสำคัญ" row: the script has no line for it (the why is s05's question), so the card does not invent one.
// New component (local, see watchBoard below): kit watchCard has 34 px type and no bar row, and its illustration slot
// recolours (a logo must never be recoloured).
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, place, preroll, svgEl, svgLayer, tl0, type Part, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { WATCH_TEXTS, logoMark, markerUnderline, sourceChip, type LogoSource } from "../../channel/kit/index.ts";
import { BASE_TEXTS, setup } from "./common.ts";
import nvidiaSvg from "../media/raw/lg-01.svg";

/** register lg-01, the viewBox trimmed to the mark's own bounds (as s02-story). Never recoloured. */
const NVIDIA: LogoSource = { svg: nvidiaSvg, viewBox: "215.39 523.54 2069.12 392.92" };

// ---- เมื่อไหร่ (c-earnings-thai-time: 13:20 PST Tue 17 Nov = 04:20 ICT Wed 18 Nov).
const WHEN = { day: "พุธ 18 พ.ย.", time: "~04:20 น.", zone: "(เวลาไทย)" };
const SRC_WHEN = "NVIDIA"; // c-earnings-thai-time (NVIDIA ex. 99.1 to the 12 Nov 8-K)

// ---- ดูอะไร (c-q3fy27-period: the quarter ended 25 Oct 2026, ~Aug-Oct).
const WHAT = { title: "รายได้ไตรมาส 3 ปีงบ 2027", period: "(ราว ส.ค.–ต.ค. 2026)" };
/** Bar values are ledger `value`s (USD bn, bar length only); figures are the on-screen labels, never re-derived. */
const GUIDE = { label: "Nvidia คาดการณ์ไว้เอง", figure: "$108.0B", note: "(±2%)", value: 108.0, source: "NVIDIA" }; // c-q3-rev-guide
const GUIDE_RANGE = { lo: 105.84, hi: 110.16 }; // c-q3-rev-guide-low, c-q3-rev-guide-high (108.0 ± 2%)
const CONS = { label: "นักวิเคราะห์ (LSEG)", figure: "$108.9B", value: 108.9, source: "CNBC (LSEG)" }; // c-consensus-rev-lseg
/** Bar scale: zero-based, wide enough for the top of the guidance range. */
const DOMAIN_MAX = 112;

export const texts = [
  ...BASE_TEXTS,
  WATCH_TEXTS.title, WATCH_TEXTS.when, WATCH_TEXTS.what,
  WHEN.day, WHEN.time, WHEN.zone, SRC_WHEN,
  WHAT.title, WHAT.period,
  GUIDE.label, GUIDE.figure, GUIDE.note, GUIDE.source,
  CONS.label, CONS.figure, CONS.source,
];

// ---- Card geometry (world px). Everything below y 840 ends by x 850 (the card's right edge).
const X = 70, W = 780, PAD = 34;
const IN_X = X + PAD, IN_R = X + W - PAD; // 104 .. 816
const TAB_Y = 246, TAB_PX = 52, TAB_H = Math.round(TAB_PX * 1.65); // TOP: 246 .. 332
const CARD_Y = TAB_Y + TAB_H;
const KEY_PX = 28, KEY_H = KEY_PX * 1.65;
const DAY_LH = 1.32, DAY_PX = 100, DAY_H = DAY_PX * DAY_LH;
const TIME_LH = 1.3, TIME_PX = 64, ZONE_PX = 38, TIME_H = TIME_PX * TIME_LH;
const CHIP_H = 40;
const TITLE_LH = 1.4, TITLE_PX = 44, TITLE_H = TITLE_PX * TITLE_LH;
const PERIOD_PX = 26, PERIOD_H = PERIOD_PX * 1.65;
const LABEL_PX = 30, LABEL_H = LABEL_PX * 1.65;
const BAR_H = 62, FIG_PX = 48, NOTE_PX = 30;
const LOGO_H = 52;

// Row A (เมื่อไหร่)
const A_KEY = CARD_Y + 12;
const A_DAY = A_KEY + KEY_H;
const A_TIME = A_DAY + DAY_H;
const A_CHIP = A_TIME + TIME_H + 10;
const RULE_Y = A_CHIP + CHIP_H + 12;
// Row B (ดูอะไร)
const B_KEY = RULE_Y + 10;
const B_TITLE = B_KEY + KEY_H;
const B_PERIOD = B_TITLE + TITLE_H;
const BAR1 = B_PERIOD + PERIOD_H + 6; // label top of bar row 1
const ROW_GAP = 12;
const ROW_H = LABEL_H + 2 + BAR_H + 6 + CHIP_H + ROW_GAP;
const BAR2 = BAR1 + ROW_H;
/**
 * ~1179: the card (and its shadow, ~1191) stays clear of the engine's caption plate even when a cue wraps to two
 * lines: "108,000 ล้านดอลลาร์" (17 graphemes > maxGraphemes 14) is one kept-together group, and its two-line plate
 * reaches up to y 1196 while the guidance bar lands.
 */
const CARD_BOTTOM = BAR2 + ROW_H - ROW_GAP + 14;
/** "~04:20 น." at 64 px Anuphan 700 is about this wide (checked on the stills): the marker stroke's length. */
const TIME_W = 268;

interface BarRow { label: string; figure: string; note?: string; value: number; hero: boolean; source: string; y: number; labelAt: number; at: number }

/** The big watch card: tab (TOP headline), white body with keyed rows. Returns the parts in paint order. */
function watchBoard(ctx: SequenceCtx, o: {
  enter: number; logoAt: number; dayAt: number; timeAt: number; chipAt: number; whatAt: number;
  bars: [BarRow, BarRow]; rangeAt: number; duration: number;
}): Part<HTMLDivElement> {
  const D = o.duration;
  const el = htmlEl("div", "position:absolute;left:0;top:0;width:0;height:0", "fs-watchboard");
  const tl = tl0();
  const abs = (x: number, y: number, css = "") => `position:absolute;left:${n3(x)}px;top:${n3(y)}px;white-space:nowrap;${css}`;
  const reveal = (e: HTMLElement, at: number, dx = -16) => {
    gsap.set(e, { autoAlpha: 0, x: dx });
    tl.to(e, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, at);
  };

  // The tab: the section headline in TOP (accent, the watch mark, the title). Wipes in from the left.
  const tab = htmlEl("div", abs(X, TAB_Y, `height:${TAB_H}px;display:flex;align-items:center;gap:16px;padding:0 30px 0 22px;box-sizing:border-box;`
    + "background:var(--accent);color:var(--on-accent);font:var(--fw-display) " + TAB_PX + "px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)"), "fs-watchboard-tab");
  tab.append(eyeMark(50));
  const title = htmlEl("span", "", "fs-watchboard-title");
  ctx.text.th(title, WATCH_TEXTS.title);
  tab.append(title);
  const tabClip = channel(0, (q) => { tab.style.clipPath = `inset(0 ${n3((1 - q) * 100)}% 0 0)`; });
  tl.to(tabClip, { v: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.enter);

  // The card body (rises in under the tab).
  const card = htmlEl("div", abs(X, CARD_Y, `width:${W}px;height:${n3(CARD_BOTTOM - CARD_Y)}px;box-sizing:border-box;background:var(--surface);`
    + "border-top:var(--line-accent) solid var(--accent);box-shadow:var(--shadow-hard)"), "fs-watchboard-card");
  gsap.set(card, { autoAlpha: 0, y: 40 });
  tl.to(card, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.enter + 0.05);
  tl.to(card, { y: 0, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.enter + 0.05);
  el.append(card, tab);

  const content = htmlEl("div", "position:absolute;left:0;top:0;width:0;height:0", "fs-watchboard-content");
  el.append(content);
  const key = (text: string, y: number, at: number) => {
    const k = htmlEl("div", abs(IN_X, y, `color:var(--on-surface-soft);font:600 ${KEY_PX}px/var(--lh-th) var(--font-body)`), "fs-watchboard-key");
    ctx.text.th(k, text);
    content.append(k);
    reveal(k, at);
  };

  // Logo: top-right of the card, on the white surface (a light card for a black wordmark).
  const mark = logoMark(NVIDIA, LOGO_H);
  const logo = htmlEl("div", abs(IN_R - mark.w, A_KEY + 6), "fs-watchboard-logo");
  logo.append(mark.el);
  content.append(logo);
  gsap.set(logo, { autoAlpha: 0, y: 14 });
  tl.to(logo, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, o.logoAt);

  // Row A: เมื่อไหร่.
  key(WATCH_TEXTS.when, A_KEY, o.enter + 0.5);
  const day = htmlEl("div", abs(IN_X, A_DAY, `color:var(--on-surface);font:var(--fw-display) ${DAY_PX}px/${DAY_LH} var(--font-display);font-stretch:var(--fstretch-display)`), "fs-watchboard-day");
  ctx.text.th(day, WHEN.day);
  content.append(day);
  reveal(day, o.dayAt, -24);
  const time = htmlEl("div", abs(IN_X, A_TIME, `display:flex;align-items:baseline;gap:16px;height:${n3(TIME_H)}px`), "fs-watchboard-time");
  const tm = htmlEl("span", `color:var(--on-surface);font:var(--fw-display) ${TIME_PX}px/${TIME_LH} var(--font-num)`, "fs-watchboard-clock");
  ctx.text.th(tm, WHEN.time);
  const zone = htmlEl("span", `color:var(--on-surface-soft);font:600 ${ZONE_PX}px/var(--lh-th) var(--font-body)`, "fs-watchboard-zone");
  ctx.text.th(zone, WHEN.zone);
  time.append(tm, zone);
  content.append(time);
  reveal(time, o.timeAt, -24);
  const chipA = onCard(sourceChip(ctx, SRC_WHEN, { x: IN_X + 2, y: A_CHIP, anchor: "top-left", kind: "data", enter: { at: o.chipAt }, duration: D }));
  content.append(chipA.el);
  place(tl, chipA, 0);

  const rule = htmlEl("div", abs(IN_X, RULE_Y, `width:${IN_R - IN_X}px;height:0;border-top:var(--line-thin) solid var(--rule)`), "fs-watchboard-rule");
  content.append(rule);
  gsap.set(rule, { autoAlpha: 0 });
  tl.to(rule, { autoAlpha: 1, duration: 0.25, ease: "none" }, o.whatAt - 0.1);

  // Row B: ดูอะไร.
  key(WATCH_TEXTS.what, B_KEY, o.whatAt);
  const wt = htmlEl("div", abs(IN_X, B_TITLE, `color:var(--on-surface);font:var(--fw-display) ${TITLE_PX}px/${TITLE_LH} var(--font-display);font-stretch:var(--fstretch-display)`), "fs-watchboard-what");
  ctx.text.th(wt, WHAT.title);
  const wp = htmlEl("div", abs(IN_X, B_PERIOD, `color:var(--on-surface-soft);font:600 ${PERIOD_PX}px/var(--lh-th) var(--font-body)`), "fs-watchboard-period");
  ctx.text.th(wp, WHAT.period);
  content.append(wt, wp);
  reveal(wt, o.whatAt + 0.1);
  reveal(wp, o.whatAt + 0.3);

  // The two bars: zero-based, one scale, the figure inside its bar, the source chip directly under it.
  const k = (IN_R - IN_X) / DOMAIN_MAX;
  for (const r of o.bars) {
    const lab = htmlEl("div", abs(IN_X, r.y, `color:var(${r.hero ? "--on-surface" : "--on-surface-soft"});font:${r.hero ? 700 : 600} ${LABEL_PX}px/var(--lh-th) var(--font-body)`), "fs-watchboard-barlabel");
    ctx.text.th(lab, r.label);
    content.append(lab);
    reveal(lab, r.labelAt);
    const barY = r.y + LABEL_H + 2;
    const zero = htmlEl("div", abs(IN_X - 3, barY - 6, `width:3px;height:${BAR_H + 12}px;background:var(--ink)`), "fs-watchboard-zero");
    const bar = htmlEl("div", abs(IN_X, barY, `width:${n3(r.value * k)}px;height:${BAR_H}px;transform-origin:0% 50%;`
      + `background:${r.hero ? "var(--accent)" : "color-mix(in oklab, var(--ink), var(--ground) 30%)"}`), "fs-watchboard-bar");
    const fig = htmlEl("div", abs(IN_X + 22, barY, `height:${BAR_H}px;display:flex;align-items:center;gap:12px;color:var(${r.hero ? "--on-accent" : "--surface"})`), "fs-watchboard-figure");
    const ft = htmlEl("span", `font:var(--fw-display) ${FIG_PX}px/1.25 var(--font-num)`, "fs-watchboard-fig");
    ctx.text.th(ft, r.figure);
    fig.append(ft);
    if (r.note) {
      const nt = htmlEl("span", `font:600 ${NOTE_PX}px/var(--lh-th) var(--font-body)`, "fs-watchboard-note");
      ctx.text.th(nt, r.note);
      fig.append(nt);
    }
    content.append(zero, bar, fig);
    gsap.set(zero, { autoAlpha: 0 });
    tl.to(zero, { autoAlpha: 1, duration: 0.2, ease: "none" }, r.labelAt);
    gsap.set(bar, { scaleX: 0 });
    tl.to(bar, { scaleX: 1, duration: 0.8, ease: "power3.out" }, r.at);
    gsap.set(fig, { autoAlpha: 0 });
    tl.to(fig, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, r.at + 0.45);
    const chip = onCard(sourceChip(ctx, r.source, { x: IN_X + 2, y: barY + BAR_H + 6, anchor: "top-left", kind: "data", enter: { at: r.at + 0.9 }, duration: D }));
    content.append(chip.el);
    place(tl, chip, 0);
    if (r.hero) {
      // The guidance range (±2%): an ink I-beam over the bar end, low to high on the same scale.
      const x0 = IN_X + GUIDE_RANGE.lo * k, x1 = IN_X + GUIDE_RANGE.hi * k;
      const s = svgEl("svg", { width: n3(x1 - x0 + 8), height: BAR_H + 28, viewBox: `0 0 ${n3(x1 - x0 + 8)} ${BAR_H + 28}` });
      s.style.cssText = `position:absolute;left:${n3(x0 - 4)}px;top:${n3(barY - 14)}px;overflow:visible`;
      const mid = (BAR_H + 28) / 2, w = x1 - x0;
      for (const d of [`M4 ${n3(mid)} H${n3(w + 4)}`, `M4 4 V${n3(BAR_H + 24)}`, `M${n3(w + 4)} 4 V${n3(BAR_H + 24)}`]) {
        const p = svgEl("path", { d, fill: "none", "stroke-width": 4, "stroke-linecap": "square" });
        p.style.stroke = "var(--ink)";
        s.append(p);
      }
      content.append(s);
      gsap.set(s, { autoAlpha: 0 });
      tl.to(s, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, o.rangeAt);
    }
  }

  padTo(tl, D);
  preroll(tl);
  return { el, tl };
}

/**
 * A source chip set ON the white card: the kit chip is a white plate with a hard shadow, made for the ground; on the
 * card's own white it would read as a stray grey bar. Here its plate is the ground tone and it has no shadow.
 */
function onCard<C extends { el: HTMLDivElement }>(chip: C): C {
  const body = chip.el.firstElementChild as HTMLElement;
  body.style.boxShadow = "none";
  body.style.background = "var(--ground)";
  return chip;
}

/** The watch mark (kit watchCard's eye): two lid strokes and a pupil, in the tab ink. */
function eyeMark(size: number): SVGSVGElement {
  const s = svgEl("svg", { width: size, height: size, viewBox: "0 0 48 48" });
  s.style.cssText = "display:block;flex:none";
  const lid = svgEl("path", { d: "M3 24 C 12 10, 36 10, 45 24 C 36 38, 12 38, 3 24 Z", fill: "none", "stroke-width": 4.5, "stroke-linejoin": "round" });
  lid.style.stroke = "var(--on-accent)";
  const pupil = svgEl("circle", { cx: 24, cy: 24, r: 7.5 });
  pupil.style.fill = "var(--on-accent)";
  s.append(lid, pupil);
  return s;
}

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  const b16 = beat("b16"), b17 = beat("b17");
  const t = { wed: c("wed"), time: c("time"), thai: c("thai"), what: c("what"), own: c("own"), g108: c("g108"), analysts: c("analysts"), c108: c("c108") };
  const enter = Math.max(0.05, b16.start - 0.25);
  const parts: { el: Element; tl: Timeline }[] = [];

  parts.push(watchBoard(ctx, {
    enter, logoAt: enter + 0.45, dayAt: t.wed, timeAt: t.time, chipAt: t.thai + 0.35, whatAt: t.what,
    bars: [
      { ...GUIDE, hero: true, y: BAR1, labelAt: b17.start + 0.05, at: t.g108 },
      { ...CONS, hero: false, y: BAR2, labelAt: t.analysts, at: t.c108 },
    ],
    rangeAt: t.g108 + 0.9,
    duration: D,
  }));

  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }
  // The shot's one marker: a felt-pen stroke under the Thai-time clock, on "ตีสี่ยี่สิบ".
  const fx = svgLayer(root, ctx.size, "fs-fx");
  const line = markerUnderline({ x: IN_X, y: A_TIME + 6, w: TIME_W, h: TIME_PX * 1.05 }, { at: t.time + 0.45, dur: 0.45, width: 8, seed: 5, duration: D });
  fx.append(line.el);
  place(tl, line, 0);
  return preroll(tl);
}
