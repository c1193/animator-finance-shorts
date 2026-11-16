// s03-weight (storyboard-v2 row s03-weight; script v5.1 b08): Part 2 opens on the question and the reason people
// give for it: Nvidia's weight. Zones (R19, channel/kit/tokens.ts ZONE):
//   TOP     y 240..420  the Part 2 section headline "ลากตลาดได้จริงไหม".
//   STAGE   y 440..1290 the fund line (SPY, an S&P 500 fund) with the waffle's key; a 100-cell waffle across the
//           stage width (1 cell = 1% of the fund) whose first 6 cells fill in --accent on "หนักราว"; under it the
//           heading "น้ำหนักของ Nvidia" on "น้ำหนัก" and the giant "6%" on "6%", left-aligned under those cells,
//           with the one marker loop of the shot round the cells; then the ranking
//           row "#1 Apple 7.9% · #2 Nvidia 6.1% · ณ 12 พ.ย." and its source directly under it. All text below
//           y 840 ends left of x 850 (the button column); the waffle (no text) ends above y 840.
//   CAPTION y 1308..1440 engine captions only.
// Cue note: b08 has a lexicon hit ("S&P" is spoken "เอสแอนด์พี"), so core times its cues by proportion.
// Numbers (research/ledger.yaml, SSGA SPY holdings file, as of 12 Nov 2026): c-spy-weight 6.14 (shown "6%" as the
// script rounds it, and 6 cells), c-spy-weight-apple 7.90.
import { gsap, htmlEl, place, preroll, svgLayer, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { bigFigure, bigFigureTexts, headline, markerLoop, sourceChip } from "../../channel/kit/index.ts";
import { waffle } from "../../channel/kit/waffle.ts";
import { BASE_TEXTS, setup } from "./common.ts";

const TITLE = "ลากตลาดได้จริงไหม";
const FUND = "กองทุน SPY (อิง S&P 500)"; // c-spy-weight: the ETF's holding weight, a proxy for the index weight
const KEY = "1 ช่อง = 1% ของกองทุน";
const SIX = 6; //                     c-spy-weight 6.14% -> "ราว 6%": 6 cells, the script's rounding
const FIG = [{ text: "6%", at: 0 }]; // c-spy-weight
const HEAD = "น้ำหนักของ Nvidia"; // in the fund above (c-spy-weight)
// The ranking row (on screen only; script.md header comment): c-spy-weight-apple 7.90 (#1), c-spy-weight 6.14 (#2).
const ROW = [
  { text: "#1 Apple 7.9%", tone: "--ink-soft", weight: 600 }, // c-spy-weight-apple
  { text: "#2 Nvidia 6.1%", tone: "--ink", weight: 700 }, //     c-spy-weight
  { text: "ณ 12 พ.ย.", tone: "--ink-soft", weight: 600 }, //     both: SSGA holdings file as of 12 Nov 2026
] as const;
const DOT = "·";
const SOURCE = "State Street Global Advisors (SPY)"; // ssga-spy-holdings-2026-11-12

export const texts = [...BASE_TEXTS, TITLE, FUND, KEY, ...bigFigureTexts(FIG), HEAD, ...ROW.map((r) => r.text), DOT, SOURCE];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const t = { now: c("now"), drag: c("drag"), weight: c("weight"), fund: c("fund"), sp: c("sp"), heavy: c("heavy"), w6: c("w6") };
  const parts: { el: Element; tl: Timeline }[] = [];
  const add = <P extends { el: Element; tl: Timeline }>(p: P): P => { parts.push(p); return p; };
  const fadeUp = (el: HTMLElement, at: number, dy = 12) => {
    gsap.set(el, { autoAlpha: 0, y: dy });
    tl.to(el, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, at);
  };

  // ---- TOP: the section headline (Part 2's question), on the shot's first held frame.
  add(headline(ctx, TITLE, { x: 70, y: 262, w: 940, size: "headline", enter: { at: 0.25 }, duration: D }));

  // ---- STAGE: the fund line, with the waffle's key at its right end (both above y 840).
  const fund = htmlEl("div", "position:absolute;left:70px;top:452px;white-space:nowrap;color:var(--ink);"
    + "font:var(--fw-display) 44px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-s03-fund");
  fund.dataset.own = "fund";
  ctx.text.th(fund, FUND);
  const key = htmlEl("div", "position:absolute;left:610px;top:465px;width:400px;text-align:right;white-space:nowrap;color:var(--ink-soft);"
    + "font:600 28px/var(--lh-th) var(--font-body)", "fs-s03-key");
  key.dataset.own = "key";
  ctx.text.th(key, KEY);

  // The waffle: 20 x 5 = 100 cells across the stage width (x 70..1004, y 540..769). The empty grid opens right
  // after the headline (column by column), so the stage is never bare; Nvidia's 6 cells fill on "หนักราว".
  const grid = { x: 70, y: 540, cols: 20, rows: 5, pitch: 47, cell: 41 };
  const wf = add(waffle({
    ...grid, gridAt: Math.min(0.75, t.drag - 0.1),
    segments: [{ id: "nvda", value: SIX, color: "--accent", at: t.heavy - 0.05, dur: 0.7 }],
    duration: D,
  }));

  // Lower stage: whose weight, as a heading on "น้ำหนัก" (so the stage below the grid is not bare while the line
  // builds), then the giant 6% under it on "6%", left-aligned under its 6 cells.
  const HEAD_Y = 784;
  const head = htmlEl("div", `position:absolute;left:70px;top:${HEAD_Y}px;white-space:nowrap;color:var(--ink);`
    + "font:var(--fw-display) 64px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-s03-head");
  head.dataset.own = "head";
  ctx.text.th(head, HEAD);
  // size 330: the digits' ink runs ~0.32 em under the box top and is ~0.73 em tall (y ~893..1134), x 54..~560.
  const FIG_Y = 788;
  add(bigFigure(ctx, FIG.map((p) => ({ ...p, at: t.w6, color: "--accent" })), { x: 54, y: FIG_Y, size: 330, duration: D }));

  // The ranking row and its source, directly under it.
  const ROW_Y = 1160;
  const row = htmlEl("div", `position:absolute;left:70px;top:${ROW_Y}px;display:flex;align-items:baseline;gap:18px;white-space:nowrap;`
    + "font-size:36px;line-height:var(--lh-th);font-family:var(--font-body)", "fs-s03-row");
  row.dataset.own = "row";
  ROW.forEach((r, i) => {
    if (i > 0) {
      const d = htmlEl("span", "color:var(--ink-soft);font-weight:600");
      ctx.text.th(d, DOT);
      row.append(d);
    }
    const s = htmlEl("span", `color:var(${r.tone});font-weight:${r.weight}`);
    ctx.text.th(s, r.text);
    row.append(s);
  });
  add(sourceChip(ctx, SOURCE, { x: 74, y: ROW_Y + 36 * 1.65 + 10, anchor: "top-left", kind: "data", enter: { at: t.w6 + 0.95 }, duration: D }));

  root.append(fund, key, head, row);
  fadeUp(fund, t.fund - 0.05);
  fadeUp(key, t.sp);
  fadeUp(head, t.weight - 0.05);
  fadeUp(row, t.w6 + 0.55);
  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }

  // The one marker of the shot: a loop round Nvidia's 6 cells as the 6% lands.
  const fx = svgLayer(root, ctx.size, "fs-fx");
  const loop = markerLoop(wf.segBox(0), { at: t.w6 + 0.2, dur: 0.6, seed: 3, duration: D });
  fx.append(loop.el);
  place(tl, loop, 0);
  return preroll(tl);
}
