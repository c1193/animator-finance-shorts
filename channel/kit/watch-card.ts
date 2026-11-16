// watchCard(): the "จุดเฝ้าระวัง" card (spec §4: recognisable every time it appears; §5.2 item 7: what, when,
// why it matters, never what to do). Fixed anatomy so it reads as the same object in every clip:
//   an --accent tab with the watch mark (an eye, drawn) and the title, then three keyed rows
//   ดูอะไร / เมื่อไหร่ / ทำไมสำคัญ, and one illustration slot (a recoloured icon) in the top-right corner.
// A row's value is either a sentence or figure lines (label + figure), so numbers never wrap away from their unit.
import { BEAT, EASE, gsap, htmlEl, n3, padTo, preroll, svgEl, tl0, type Part } from "../../../../core/src/kit/index.ts";
import { parseSvg } from "../../../../core/src/kit/art.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export const WATCH_TEXTS = {
  title: "จุดเฝ้าระวัง",
  what: "ดูอะไร",
  when: "เมื่อไหร่",
  why: "ทำไมสำคัญ",
} as const;

export interface WatchFigure { label: string; figure: string }

export interface WatchRow {
  key: "what" | "when" | "why";
  /** A sentence (wraps by words), or figure lines that never break. */
  value: string | WatchFigure[];
  /** Sequence time the row lands. */
  at: number;
}

export interface WatchCardOpts {
  x: number;
  y: number;
  w: number;
  rows: WatchRow[];
  /** Iconify markup (one set per clip), recoloured to `illustrationColor` (default --accent). */
  illustration?: string;
  illustrationColor?: string;
  enter?: { at: number };
  exit?: { at: number };
  duration?: number;
}

export interface WatchCard extends Part<HTMLDivElement> {
  rows: HTMLDivElement[];
}

/** The watch mark: an eye, two strokes and a pupil, in the tab ink. */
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

/** Every string the card renders: spread into the sequence's texts. */
export function watchCardTexts(rows: Pick<WatchRow, "value">[]): string[] {
  return [...Object.values(WATCH_TEXTS), ...rows.flatMap((r) => (typeof r.value === "string" ? [r.value] : r.value.flatMap((f) => [f.label, f.figure])))];
}

export function watchCard(ctx: Pick<SequenceCtx, "text">, o: WatchCardOpts): WatchCard {
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px`, "fs-watch");
  const card = htmlEl("div", "position:relative;background:var(--surface);color:var(--on-surface);border-radius:var(--radius-card);"
    + "border-top:var(--line-accent) solid var(--accent);box-shadow:var(--shadow-hard);padding:0 0 18px", "fs-watch-card");
  const tab = htmlEl("div", "position:absolute;left:0;top:calc(-1 * var(--line-accent));transform:translateY(-100%);display:flex;align-items:center;gap:14px;"
    + "padding:2px 26px 0 20px;background:var(--accent);color:var(--on-accent);border-radius:var(--radius-card) var(--radius-card) 0 0;"
    + "font:var(--fw-display) var(--fs-card-title)/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display);white-space:nowrap", "fs-watch-tab");
  const title = htmlEl("span", "", "fs-watch-title");
  ctx.text.th(title, WATCH_TEXTS.title);
  tab.append(eyeMark(40), title);
  card.append(tab);

  if (o.illustration) {
    const size = 132;
    const art = parseSvg(o.illustration);
    const s = svgEl("svg", { width: size, height: size, viewBox: `${art.vx} ${art.vy} ${art.vw} ${art.vh}` });
    s.style.cssText = "position:absolute;right:22px;top:20px;display:block";
    const color = o.illustrationColor ?? "--accent";
    for (const n of art.nodes) s.append(n);
    // Iconify UI icons paint with currentColor; force literal fills to the token too.
    s.style.color = `var(${color})`;
    for (const e of s.querySelectorAll("path,rect,circle,ellipse,polygon")) {
      if (e.getAttribute("fill") !== "none") (e as SVGElement).style.fill = `var(${color})`;
    }
    card.append(s);
  }

  const body = htmlEl("div", "display:flex;flex-direction:column", "fs-watch-rows");
  const valueW = o.w - 2 * 30;
  const rows = o.rows.map((r, i) => {
    const row = htmlEl("div", `padding:${i === 0 ? 18 : 14}px 30px 12px;${i > 0 ? "border-top:var(--line-thin) solid var(--rule);" : ""}`
      + (i === 0 && o.illustration ? "padding-right:170px;" : ""), "fs-watch-row");
    const key = htmlEl("div", "color:var(--on-surface-soft);font:600 var(--fs-card-key)/var(--lh-th) var(--font-body)", "fs-watch-key");
    ctx.text.th(key, WATCH_TEXTS[r.key]);
    row.append(key);
    if (typeof r.value === "string") {
      const v = htmlEl("div", "color:var(--on-surface);font:600 var(--fs-card-body)/var(--lh-th) var(--font-body)", "fs-watch-value");
      ctx.text.th(v, r.value, { maxWidth: valueW });
      row.append(v);
    } else {
      for (const f of r.value) {
        const line = htmlEl("div", "display:flex;align-items:baseline;justify-content:space-between;gap:18px", "fs-watch-figline");
        const l = htmlEl("div", "color:var(--on-surface);font:600 var(--fs-card-key)/var(--lh-th) var(--font-body);min-width:0", "fs-watch-figlabel");
        ctx.text.th(l, f.label, { maxWidth: valueW * 0.55 });
        const fig = htmlEl("div", "color:var(--on-surface);font:700 var(--fs-card-body)/var(--lh-th) var(--font-num);white-space:nowrap;flex:none", "fs-watch-figure");
        ctx.text.th(fig, f.figure);
        line.append(l, fig);
        row.append(line);
      }
    }
    body.append(row);
    return row;
  });
  card.append(body);
  el.append(card);

  const tl = tl0();
  gsap.set(card, { autoAlpha: 1, y: 0 });
  if (o.enter) {
    gsap.set(card, { autoAlpha: 0, y: 40 });
    tl.to(card, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.enter.at);
    tl.to(card, { y: 0, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.enter.at);
  }
  o.rows.forEach((r, i) => {
    gsap.set(rows[i]!, { autoAlpha: 0, x: -18 });
    tl.to(rows[i]!, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, r.at);
  });
  if (o.exit) tl.to(card, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, rows };
}
