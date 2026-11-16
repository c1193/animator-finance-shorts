// s02-context (storyboard row s02): why Nvidia fell alone on 9 Nov, and what followed. Beats b03-b06.
// Top: a date rail laid out 8 / 9 / 11 พ.ย. but revealed in narration order (9 พ.ย. in b03, Nvidia's −4.3% on its
// number, 8 พ.ย. on "บอร์ดตั้งการสอบสวน", 11 พ.ย. on "ลาออก"). Below: Jensen on stage as a print (fx-01).
// b06: the rail leaves, the photo dims under the House chairs card, Moolenaar's status stamp and Schumer's note.
// Deliberately absent: any allegation about a third party (cut from the script, RULINGS R10).
//
// Footage: register fx-01, live window 19.55-20.95 s (s02-context.extra.yaml `media`): Jensen walks on (the hard cut
// from the crowd is at 19.500) and ends facing the camera. It plays with the print's drop, then holds that last frame
// under the push for the rest of the sequence (only 3.4 s of the clip shows him at all; after 21.0 s he turns away).
import { place, preroll } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { footageFrame, pctText, sourceChip, statusStamp } from "../../channel/kit/index.ts";
import { dateRail, dateRailTexts, type DateRailItem } from "../../channel/kit/date-rail.ts";
import { peopleCard, peopleCardTexts } from "../../channel/kit/name-card.ts";
import { BASE_TEXTS, POS, setup } from "./common.ts";

/** Register fx-01 credit, month in Thai (as in S3). */
const CREDIT = "NVIDIA · GTC Berlin keynote · 21 ต.ค. 2026";

const NVDA_NOV9 = pctText(-4.27); // c-nov9-nvda value −4.27 -> "−4.3%"

/** Rail strings (at filled in mount). */
const RAIL = {
  d8: { date: "8 พ.ย.", text: "บอร์ดตั้งการสอบสวน" }, // c-board-stmt-1108
  d9: { date: "9 พ.ย.", text: "ตลาดเด้ง", dot: "·", nvda: `Nvidia ${NVDA_NOV9}`, // c-nov9-context, c-nov9-nvda
    oil: "ราคาน้ำมันลง", chips: "· หุ้นชิปเด้งกลับ" }, // c-nov9-context (b03 note)
  d11: { date: "11 พ.ย.", text: "Jensen ลาออก" }, // c-resignation-accepted (board accepted 11 Nov; announced 12 Nov)
} as const;

/** House card (c-house-letter-1112: the three chairs, interview request, subpoena warning). */
const HOUSE = {
  title: "ประธานกรรมาธิการ 3 คณะ สภาผู้แทนฯ",
  names: ["Brian Mast", "John Moolenaar", "Rick Crawford"],
  ask: "ขอให้มาให้ปากคำ · ขู่ออกหมายเรียก",
};
/** c-moolenaar-agreed (single-source: Moolenaar on CBS Face the Nation, 15 Nov) + c-testimony-date (no date set). */
const STAMP = { kicker: "Moolenaar (CBS, 15 พ.ย.):", text: "ตกลงแล้ว · ยังไม่กำหนดวัน" };
/** c-schumer. */
const SCHUMER = "Schumer (เดโมแครต): สภาต้องได้คำตอบ";

/** Data chips (ledger publishers), one per fact. */
const SRC = {
  context: "New Straits Times · 24/7 Wall St.", // c-nov9-context
  nvda: "Yahoo Finance · AP", // c-nov9-nvda
  board: "NVIDIA · CNBC", // c-board-stmt-1108
  resign: "NVIDIA · SEC EDGAR (8-K)", // c-resignation-accepted
  house: "House Foreign Affairs · CBS · CNBC", // c-house-letter-1112, c-moolenaar-agreed, c-testimony-date, c-schumer
} as const;

const railItems = (t: Record<string, number>): DateRailItem[] => [
  { date: RAIL.d8.date, at: t.board!, parts: [{ text: RAIL.d8.text, at: t.board! + 0.15 }] },
  {
    date: RAIL.d9.date, at: t.d9!,
    parts: [
      { text: RAIL.d9.text, at: t.bounce! },
      { text: RAIL.d9.dot, at: t.nvda!, tone: "soft" },
      { text: RAIL.d9.nvda, at: t.nvda!, tone: "down", bold: true },
    ],
    note: [{ text: RAIL.d9.oil, at: t.oil! }, { text: RAIL.d9.chips, at: t.chips! }],
  },
  { date: RAIL.d11.date, at: t.resign! - 0.1, hot: true, parts: [{ text: RAIL.d11.text, at: t.resign!, tone: "accent", bold: true }] },
];

export const texts = [
  ...BASE_TEXTS,
  CREDIT,
  ...dateRailTexts(railItems({ board: 0, d9: 0, bounce: 0, nvda: 0, oil: 0, chips: 0, resign: 0 })),
  ...peopleCardTexts(HOUSE.title, HOUSE.names, [{ text: HOUSE.ask }]),
  STAMP.kicker, STAMP.text, SCHUMER,
  ...Object.values(SRC),
];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { look, tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  const b03 = beat("b03"), b06 = beat("b06");
  const t = {
    d9: b03.start + 0.35, bounce: c("bounce"), oil: c("oil"), chips: c("chips"),
    nvda: c("nvda"), board: c("board"), resign: c("resign"),
  };
  const PHOTO = { x: 104, y: 652, w: 872, h: 560 };

  const pic = footageFrame({
    media: { ctx, id: "fx-01", at: 0.12 }, box: PHOTO, focus: { x: 0.5, y: 0.42 }, variant: look.footage.variant, sill: look.footage.sill,
    push: { at: 0, dur: D, from: 1, to: 1.06 },
    enter: { at: 0.12, kind: look.footage.enter },
    dim: [{ at: b06.start - 0.2, to: 0.62, dur: 0.7 }],
    duration: D,
  });
  const credit = sourceChip(ctx, CREDIT, { x: PHOTO.x + 30, y: PHOTO.y + 30, anchor: "top-left", kind: "media", enter: { at: 0.75 }, exit: { at: b06.start - 0.2 }, duration: D });

  const rail = dateRail(ctx, {
    x: POS.stamp.x, y: 316, w: POS.colW,
    items: railItems(t),
    size: "title", dateW: 196,
    railAt: t.d9,
    exit: { at: b06.start - 0.25 },
    duration: D,
  });

  const house = peopleCard(ctx, HOUSE.title, HOUSE.names, {
    x: POS.stamp.x, y: 318, w: POS.colW,
    at: b06.start + 0.05, namesAt: b06.start + 0.2,
    highlight: { index: 1, at: c("moolenaar") },
    lines: [{ text: HOUSE.ask, at: c("ask") }],
    duration: D,
  });
  const stamp = statusStamp(ctx, STAMP, { x: POS.stamp.x + POS.colW - 6, y: 700, anchor: "top-right", at: c("agreed"), duration: D });
  const schumer = sourceChip(ctx, SCHUMER, { x: POS.stamp.x, y: 930, kind: "note", enter: { at: c("ask") + 1.6 }, duration: D });

  const chipAt = (at: number, until?: number) => ({ enter: { at }, ...(until !== undefined ? { exit: { at: until } } : {}) });
  const chips = [
    sourceChip(ctx, SRC.context, { ...POS.chip, kind: "data", ...chipAt(t.bounce + 0.3, t.nvda - 0.35), duration: D }),
    sourceChip(ctx, SRC.nvda, { ...POS.chip, kind: "data", ...chipAt(t.nvda + 0.1, t.board - 0.3), duration: D }),
    sourceChip(ctx, SRC.board, { ...POS.chip, kind: "data", ...chipAt(t.board + 0.15, t.resign - 0.4), duration: D }),
    sourceChip(ctx, SRC.resign, { ...POS.chip, kind: "data", ...chipAt(t.resign + 0.2, b06.start - 0.2), duration: D }),
    sourceChip(ctx, SRC.house, { ...POS.chip, kind: "data", ...chipAt(b06.start + 0.6), duration: D }),
  ];

  for (const p of [pic, credit, rail, house, stamp, schumer, ...chips]) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
