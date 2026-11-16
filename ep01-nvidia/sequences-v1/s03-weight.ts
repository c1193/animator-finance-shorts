// s03-weight: "reason one is weight". A 100-cell waffle of the SPY fund (an S&P 500 fund), 1 cell = 1%, as of
// 12 พ.ย.: Apple's 7.90 cells (#1) and Nvidia's 6.14 cells (#2), each starting on a fresh cell, partial cells exact.
// The empty grid opens the shot, the headline lands on "เหตุผลแรก", the fund line on "ในกองทุน", Nvidia's cells fill on "หนักราว" with its
// figure on "6%", Apple's on "Apple".
// Cue note: b07 has a lexicon hit ("S&P" is spoken "เอสแอนด์พี"), so core times its cues by proportion, not by the
// vendor's char times. The anchors used are within 0.15 s of the vendor time (measured 2026-11-16); "เป็นอันดับ" and
// "รองจาก" are not (0.25-0.7 s early), so they are not used.
// Numbers: research/ledger.yaml (SSGA SPY holdings file, 12 Nov 2026), shown at the ledger's 2 dp.
import { gsap, htmlEl, place, preroll } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { waffle } from "../../channel/kit/waffle.ts";
import { headline, sourceChip } from "../../channel/kit/index.ts";
import { BASE_TEXTS, POS, setup } from "./common.ts";

const TITLE = "เหตุผลแรก คือน้ำหนัก";
const SUB = "ในกองทุน SPY ที่อิง S&P 500 · ณ 12 พ.ย."; // c-spy-weight (as of Nov 12; SPY = S&P 500 proxy)
const KEY = "1 ช่อง = 1% ของกองทุน";
const STATS = [
  { id: "apple", name: "Apple · อันดับ 1", value: 7.9, figure: "7.90%", color: "--ink-soft", ink: "--ink" }, // c-spy-weight-apple
  { id: "nvda", name: "Nvidia · อันดับ 2", value: 6.14, figure: "6.14%", color: "--accent", ink: "--accent" }, // c-spy-weight
] as const;
const SOURCE = "SSGA (SPY holdings)"; // c-spy-weight, c-spy-weight-apple: State Street Global Advisors holdings file

export const texts = [...BASE_TEXTS, TITLE, SUB, KEY, SOURCE, ...STATS.flatMap((s) => [s.name, s.figure])];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const at = { reason: c("reason"), fund: c("fund"), nvw: c("nvw"), w6: c("w6"), apple: c("apple") };

  const title = headline(ctx, TITLE, { x: POS.stamp.x, y: 300, w: POS.colW, plate: "none", enter: { at: at.reason - 0.05 }, duration: D });
  const sub = htmlEl("div", `position:absolute;left:${POS.stamp.x}px;top:432px;white-space:nowrap;color:var(--ink-soft);`
    + "font:600 var(--fs-axis)/var(--lh-th) var(--font-body)", "fs-s03-sub");
  sub.dataset.own = "sub";
  ctx.text.th(sub, SUB);

  // 20 x 5 = 100 cells, 1 cell = 1% of the fund. Apple fills from cell 0, Nvidia from the next fresh cell (8).
  const pitch = 38;
  const grid = { x: POS.stamp.x, y: 652, cols: 20, rows: 5, pitch, cell: 32 }; // bottom row ends at y 836, clear of the rail (y >= 840)
  const wf = waffle({
    ...grid,
    gridAt: 0.3, // the empty grid opens the shot (fades in left to right); it fills on its words
    segments: [
      { id: "apple", value: STATS[0].value, color: STATS[0].color, at: at.apple - 0.45, dur: 0.8 },
      { id: "nvda", value: STATS[1].value, color: STATS[1].color, at: at.nvw - 0.1, dur: 0.8 },
    ],
    duration: D,
  });

  // A stat label over each segment's first cell: name line, then the figure. Lands as its cells finish.
  const statAt = [at.apple - 0.05, at.w6 - 0.05];
  const stats = STATS.map((s, i) => {
    const b = wf.segBox(i);
    const el = htmlEl("div", `position:absolute;left:${b.x}px;top:${grid.y - 14}px;white-space:nowrap;transform:translateY(-100%)`, "fs-s03-stat");
    el.dataset.own = `stat-${s.id}`;
    const name = htmlEl("div", `color:var(${i === 1 ? "--ink" : "--ink-soft"});font:${i === 1 ? 700 : 600} var(--fs-axis)/var(--lh-th) var(--font-body)`);
    ctx.text.th(name, s.name);
    const fig = htmlEl("div", `color:var(${s.ink});font:var(--fw-display) 64px/1.3 var(--font-display)`);
    ctx.text.th(fig, s.figure);
    el.append(name, fig);
    const inner = el;
    gsap.set(inner, { autoAlpha: 0 });
    tl.to(inner, { autoAlpha: 1, duration: 0.4, ease: "power3.out" }, statAt[i]!);
    return el;
  });

  const key = htmlEl("div", `position:absolute;left:${POS.stamp.x}px;top:${grid.y + wf.h + 16}px;white-space:nowrap;color:var(--ink-soft);`
    + "font:400 var(--fs-chip)/var(--lh-th) var(--font-body)", "fs-s03-key");
  key.dataset.own = "key";
  ctx.text.th(key, KEY);
  for (const [e, a] of [[sub, at.fund - 0.05], [key, at.fund + 0.6]] as const) {
    gsap.set(e, { autoAlpha: 0, y: 10 });
    tl.to(e, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, a);
  }

  const chip = sourceChip(ctx, SOURCE, { ...POS.chip, kind: "data", enter: { at: 1.0 }, duration: D });
  root.append(wf.el, sub, key, ...stats);
  for (const p of [title, chip]) root.append(p.el);
  for (const p of [wf, title, chip]) place(tl, p, 0);
  return preroll(tl);
}
