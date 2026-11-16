// s08-close (storyboard row s08): data-center b-roll (fx-05, full bleed, slow push, dimmed) under the open questions,
// then the end card (as-of stamp + close note, disclaimer, pointer to the description). The sting closes the clip.
// Beat b18. Ledger: c-fed-hike-80, c-fomc-dec (the December rate strip); end card: asOf, c-close-1113 (13 Nov close).
//
// Footage: register fx-05, live window 4.33-6.2 s (s08-close.extra.yaml `media`): the DGX rack aisle after the cut at
// 4.300 (the technician shot before it is not used; the file goes black from 6.267). It plays from the cut in, then
// holds its last frame under the push and the wash.
import { place, preroll } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { footageFrame, headline, sourceChip } from "../../channel/kit/index.ts";
import { endCard, endCardTexts } from "../../channel/kit/end-card.ts";
import { BASE_TEXTS, POS, STAMP_TEXT, setup } from "./common.ts";

/** Register fx-05 credit. */
const CREDIT = "NVIDIA · 10 Years of NVIDIA DGX";
/** The open question (storyboard), set as two strips so it breaks after "AI", never inside "ไปต่อ". */
const QUESTION = ["การลงทุน AI", "จะไปต่อได้แค่ไหน"];
/** c-fed-hike-80 (market expects a hike), c-fomc-dec (next FOMC 8-9 Dec): named, no figure. */
const RATES = "ดอกเบี้ยเดือนธันวาคม";
const SRC_RATES = "New Straits Times · Federal Reserve"; // c-fed-hike-80 (NST wire copy), c-fomc-dec (Federal Reserve Board)
const END = {
  stampNote: "ราคาปิด 13 พ.ย.", // c-close-1113: market data = Fri 13 Nov close
  disclaimer: "ไม่ใช่คำแนะนำการลงทุน",
  sources: "แหล่งข้อมูลทั้งหมดอยู่ใน description",
};

export const texts = [...BASE_TEXTS, CREDIT, ...QUESTION, RATES, SRC_RATES, ...endCardTexts(END)];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  const b18 = beat("b18");
  const endAt = c("open") - 0.1;

  const pic = footageFrame({
    media: { ctx, id: "fx-05", at: 0 }, box: { x: 0, y: 0, w: ctx.size.w, h: ctx.size.h }, focus: { x: 0.76, y: 0.5 }, variant: "bleed", tint: false,
    push: { at: 0, dur: endAt + 0.6, from: 1.0, to: 1.09 },
    enter: { at: 0, kind: "cut" },
    dim: [{ at: 0, to: 0.38 }, { at: c("ai") - 0.5, to: 0.58, dur: 0.9 }],
    duration: D,
  });
  const credit = sourceChip(ctx, CREDIT, { ...POS.chip, kind: "media", enter: { at: b18.start + 0.6 }, exit: { at: c("rate") - 0.35 }, duration: D });
  const q1 = headline(ctx, QUESTION[0]!, { x: POS.stamp.x, y: 400, w: POS.colW, plate: "surface", enter: { at: c("ai") }, exit: { at: endAt + 0.2 }, duration: D });
  const q2 = headline(ctx, QUESTION[1]!, { x: POS.stamp.x, y: 400 + 132, w: POS.colW, plate: "surface", enter: { at: c("ai") + 0.18 }, exit: { at: endAt + 0.2 }, duration: D });
  const rates = headline(ctx, RATES, { x: POS.stamp.x, y: 700, w: POS.colW, plate: "surface", size: "title", enter: { at: c("rate") }, exit: { at: endAt + 0.2 }, duration: D });
  const chip = sourceChip(ctx, SRC_RATES, { ...POS.chip, kind: "data", enter: { at: c("rate") + 0.25 }, exit: { at: endAt }, duration: D });

  const end = endCard(ctx, {
    x: POS.stamp.x, y: 500, w: POS.colWRail, at: endAt,
    stamp: STAMP_TEXT, ...END,
    duration: D,
  });

  for (const p of [pic, q1, q2, rates, credit, chip, end]) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
