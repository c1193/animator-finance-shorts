// s02-story (storyboard-v2 row s02-story; script v5.1 b03-b07): Part 1, the Jensen story in real date order, the
// channel kit v2 reference sequence. Zones (R19, channel/kit/tokens.ts ZONE):
//   TOP     y 240..420  the Part 1 date rail (ปลาย ต.ค. · 8 · 9 · 11 · 12 พ.ย., "ตามเวลาสหรัฐฯ"); its marker moves per line.
//           b07: a section title instead.
//   STAGE   y 440..1290 two slots: UPPER (y ~450..850, full width) and LOWER (y ~880..1290, x <= 850 below y 840).
//   CAPTION y 1308..1440 engine captions only (video.extra.yaml meta.captions); nothing else is drawn there.
// Shots:
//   b03  UPPER: the NYT news card (lands on "ปลายตุลาคม", kicker on "New York Times", headline on "หน่วยข่าวกรอง").
//        LOWER: the Alice Huang print (im-04) with its label and credit; the Megaspeed logo chip (lg-03, ink chip).
//        On "สนิทสนมกับ Jensen" the print reframes to the whole dinner frame and tags Jensen (the outlets' caption).
//   b04  The NYT card steps back; the two responses land in LOWER as big stickers, each with its source under it,
//        next to the allegation (STYLE §7) and at least as big as its headline.
//   b05  The Jensen print (im-01), big, with the letter label; on "บอร์ดตั้ง" it steps back to UPPER-left, the
//        NVIDIA logo (lg-01, never recoloured) lands UPPER-right and the board's sticker + its "no reason to believe"
//        quote + source land in LOWER. On "วันจันทร์" the 9 พ.ย. move (NVDA −4.3%) replaces the logo.
//   b06  LOWER: the CNBC news card (board convened, night of 11 พ.ย. US time), the NVIDIA logo back UPPER-right. On
//        "ลาออก" a giant stamp hits the Jensen print and the Kress print (im-05, interim CEO in the same announcement;
//        on screen only) lands in LOWER with her name; on "หุ้นวันนั้น" the 12 พ.ย. move replaces the stamp.
//   b07  Price pair: $239.24 (6 ต.ค., the 52-week closing high) -> $162.85 (13 พ.ย.) on a mini date line, the NYT
//        tick (29 ต.ค.) between them, the slide drawn from 6 ต.ค., then a giant −32% with its source. No price series.
// Every number carries its ledger claim id; every credit comes from media/register.yaml.
import { place, preroll, svgLayer, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import {
  dateTrack, dateTrackTexts, headline, logoChip, markerUnderline, moveFigure, moveFigureTexts, newsCard, newsCardHeight, newsCardTexts,
  pctText, photoPrint, photoPrintTexts, pricePair, pricePairTexts, quoteCard, sourceChip, sticker, stickerHeight, stickerTexts,
  usdText, type HeadPart, type LogoSource, type StickerLine,
} from "../../channel/kit/index.ts";
import { BASE_TEXTS, credit, setup } from "./common.ts";
import nvidiaSvg from "../media/raw/lg-01.svg";
import nytSvg from "../media/raw/lg-04.svg";
import cnbcSvg from "../media/raw/lg-05.svg";

// ---- Logos (register lg-01, lg-04, lg-05): viewBoxes trimmed to each mark's own bounds (measured getBBox; the
// files' padding is clear space). Never recoloured.
const NVIDIA: LogoSource = { svg: nvidiaSvg, viewBox: "215.39 523.54 2069.12 392.92" };
const NYT: LogoSource = { svg: nytSvg, viewBox: "0 0.4 184.1 24.2" };
const CNBC: LogoSource = { svg: cnbcSvg, viewBox: "0 0 587.225 187.645" };

// ---- Numbers (research/ledger.yaml).
const NVDA9 = pctText(-4.27); //   c-nov9-nvda   -> "−4.3%"
const NVDA12 = pctText(-4.34); //  c-nov12-nvda  -> "−4.3%"
const PEAK = usdText(239.24); //   c-peak        -> "$239.24" (6 Oct 2026 close, highest close of the past 52 weeks)
const CLOSE = usdText(162.85); //  c-close-1113  -> "$162.85"
const DRAW = pctText(-31.93, 0); // c-drawdown   -> "−32%"
/** c-nyt-intel-report: the NYT story is dated 29 Oct; 6 Oct -> 13 Nov is 38 days, 29 Oct is day 23. */
const NYT_TICK = 23 / 38;

// ---- TOP: the Part 1 date rail (script v5.1 guard: "ตามเวลาสหรัฐฯ").
const RAIL = { stops: ["ปลาย ต.ค.", "8 พ.ย.", "9 พ.ย.", "11 พ.ย.", "12 พ.ย."], label: "ตามเวลาสหรัฐฯ" };

// ---- b03: the report (c-nyt-intel-report, attributed: NYT reports, US intelligence assesses) and the people in it.
const NYT_CARD = {
  date: "29 ต.ค. 2026",
  kicker: "NYT รายงาน",
  headline: ["หน่วยข่าวกรองสหรัฐฯ ประเมินว่า", "Alice Huang ส่งข้อมูลให้จีน"],
};
const SRC_NYT = "CNBC · AP · SF Standard"; // c-nyt-intel-report (relayed NYT), c-megaspeed-nvda-customer (SF Standard)
/** im-04: labelled as carefully as the outlets (R20; CBS: "a woman identified by Reuters as Alice Huang"). */
const ALICE = { kicker: "หญิงที่ Reuters ระบุว่าเป็น", name: "Alice Huang" };
const ALICE_CREDIT = [credit("im-04"), "ไทเป 22 พ.ค. 2025"]; // register caption: CTI footage, Taipei, 22 May 2025
const JENSEN_TAG = "Jensen Huang"; // the same frame's caption (CNN, CBS: "Jensen Huang, in black")
const MEGA_LABEL = "ลูกค้า Nvidia ในสิงคโปร์"; // c-megaspeed-nvda-customer

// ---- b04: the responses (c-china-denial, c-megaspeed-response).
const CHINA: StickerLine[] = ["\"ไม่มีมูล เป็นการใส่ร้าย\""];
const CHINA_TAB = { who: "จีน", note: "กระทรวงการต่างประเทศ · 9 พ.ย." };
const SRC_CHINA = "AP · CBS News";
const MEGA_R: StickerLine[] = ["เธอออกไปตั้งแต่ ส.ค. 2025"];
const MEGA_TAB = { who: "Megaspeed", note: "15 พ.ย." };
const SRC_MEGA = "CBS News";

// ---- b05: the letter (c-huang-message, c-huang-unfaithful), the board (c-board-stmt-1108), Monday (c-nov9-nvda).
const LETTER = { kicker: "NVIDIA newsroom · 8 พ.ย.", name: "จดหมายของ Jensen" };
const BOARD: StickerLine[] = ["บอร์ดตั้งการสอบสวนอิสระ"];
const BOARD_TAB = { who: "แถลงการณ์", note: "8 พ.ย." };
const BOARD_QUOTE = ["ยังไม่มีเหตุให้เชื่อว่าความลับของ Nvidia", "หรือความมั่นคงถูกกระทบ"]; // c-board-stmt-1108 ("no reason to believe")
const SRC_BOARD = "NVIDIA · CNBC";
const MOVE9 = { date: "จันทร์ 9 พ.ย.", ticker: "NVDA", change: NVDA9, source: "Yahoo Finance · AP" };

// ---- b06: the night of 11 Nov (c-board-convened, CNBC), the resignation (c-resignation-announced), 12 Nov (c-nov12-nvda).
const CNBC_CARD = {
  date: "13 พ.ย. 2026",
  kicker: "สื่อรายงาน",
  headline: ["บอร์ดเรียกประชุม", [{ text: "คืน 11 พ.ย.", tone: "accent" }, { text: "(เวลาสหรัฐฯ)" }]] as (string | HeadPart[])[],
};
const RESIGN: StickerLine[] = ["ลาออก"];
const RESIGN_KICKER = "NVIDIA ประกาศ · 12 พ.ย."; // c-resignation-announced (NVIDIA release + 8-K; no reason given)
const KRESS = { kicker: "รักษาการ CEO", name: "Colette Kress" }; // c-resignation-announced
const MOVE12 = { date: "พฤหัส 12 พ.ย.", ticker: "NVDA", change: NVDA12, source: "StockAnalysis · CNBC" };

// ---- b07: the whole picture (c-peak, c-close-1113, c-drawdown, c-driver-bearish-before-scandal).
const PRICE_TITLE = "ราคาปิด NVDA";
const PAIR = {
  a: { price: PEAK, date: "6 ต.ค.", note: "ราคาปิดสูงสุดรอบ 52 สัปดาห์" },
  b: { price: CLOSE, date: "13 พ.ย." },
  tick: "29 ต.ค. ข่าว NYT",
  source: "StockAnalysis · Yahoo Finance",
};

export const texts = [
  ...BASE_TEXTS,
  ...dateTrackTexts(RAIL),
  ...newsCardTexts(NYT_CARD), SRC_NYT,
  ...photoPrintTexts({ credit: { text: ALICE_CREDIT }, label: ALICE, tags: [{ text: JENSEN_TAG, x: 0, y: 0, at: 0 }] }),
  MEGA_LABEL,
  ...stickerTexts(CHINA, { tab: CHINA_TAB }), SRC_CHINA,
  ...stickerTexts(MEGA_R, { tab: MEGA_TAB }), SRC_MEGA,
  ...photoPrintTexts({ credit: { text: credit("im-01") }, label: LETTER }),
  ...stickerTexts(BOARD, { tab: BOARD_TAB }), ...BOARD_QUOTE, SRC_BOARD,
  ...moveFigureTexts(MOVE9),
  ...newsCardTexts(CNBC_CARD),
  ...stickerTexts(RESIGN, { kicker: RESIGN_KICKER }),
  ...photoPrintTexts({ credit: { text: credit("im-05") }, label: KRESS }),
  ...moveFigureTexts(MOVE12),
  PRICE_TITLE,
  ...pricePairTexts({ a: { ...PAIR.a, at: 0 }, b: { ...PAIR.b, at: 0 }, tick: { frac: 0, label: PAIR.tick, at: 0 }, change: { text: DRAW, at: 0 }, source: { text: PAIR.source } }),
];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const t = {
    oct: c("oct"), nyt: c("nyt"), intel: c("intel"), alice: c("alice"), mega: c("mega"), customer: c("customer"), leak: c("leak"), close: c("close"),
    china: c("china"), megaresp: c("megaresp"),
    d8: c("d8"), jensen: c("jensen"), board: c("board"), noreason: c("noreason"), monday: c("monday"), nvda9: c("nvda9"),
    d11: c("d11"), d12: c("d12"), resign: c("resign"), noreason2: c("noreason2"), stock12: c("stock12"), nvda12: c("nvda12"),
    whole: c("whole"), early: c("early"), before: c("before"), now: c("now"), drawdown: c("drawdown"),
  };
  /** Part 1 ends: everything of b03-b06 leaves here (the 12 พ.ย. number has held ~2 s). */
  const part1Out = t.whole + 0.9;
  const media = (id: string) => ({ ctx, id });
  const parts: { el: Element; tl: Timeline }[] = [];
  const add = <P extends { el: Element; tl: Timeline }>(p: P): P => { parts.push(p); return p; };

  // ---- TOP: the date rail, b03..b06.
  add(dateTrack(ctx, {
    x: 70, y: 244, w: 940, stops: RAIL.stops, label: RAIL.label, at: 0.3,
    steps: [{ stop: 0, at: 0.3 }, { stop: 1, at: t.d8 }, { stop: 2, at: t.monday }, { stop: 3, at: t.d11 }, { stop: 4, at: t.d12 }],
    exit: { at: t.whole + 0.1 }, duration: D,
  }));

  // ---- b03 UPPER: the NYT card. It steps back (0.84) when the responses land in b04.
  const NYT_Y = 448, NYT_SCALE = 0.84;
  const nytH = newsCardHeight({ ...NYT_CARD, mastH: 46 });
  add(newsCard(ctx, {
    x: 70, y: NYT_Y, w: 940, masthead: NYT, mastH: 46, ...NYT_CARD, size: 60,
    at: t.oct + 0.3, kickerAt: t.nyt, headlineAt: t.intel,
    scale: { at: t.china - 0.1, to: NYT_SCALE }, exit: { at: t.d8 - 0.15 }, duration: D,
  }));
  const nytChip = add(sourceChip(ctx, SRC_NYT, { x: 74, y: NYT_Y + nytH + 10, anchor: "top-left", kind: "data", enter: { at: t.intel + 1.1 }, exit: { at: t.d8 - 0.15 }, duration: D }));
  tl.to(nytChip.el, { y: -nytH * (1 - NYT_SCALE), duration: 0.6, ease: "power2.inOut" }, t.china - 0.1);

  // ---- b03 LOWER: Alice Huang (im-04), cropped on her face (register: x ~860-1606 of 1879); on "สนิทสนม" the crop
  // opens to the whole dinner frame and Jensen (seen from behind, left) is tagged.
  add(photoPrint(ctx, {
    media: media("im-04"), box: { x: 76, y: 872, w: 420, h: 408 },
    crop: { x: 860, y: 250, w: 760, h: 760 },
    reframe: [{ at: t.leak + 0.5, crop: { x: 230, y: 0, w: 1440, h: 1326 }, dur: 1.1 }],
    credit: { text: ALICE_CREDIT, at: t.alice + 0.7 },
    label: { ...ALICE, place: "right", at: t.alice + 0.35 },
    tags: [{ text: JENSEN_TAG, x: 0.04, y: 0.05, at: t.close - 0.1 }],
    enter: { at: t.alice - 0.05, kind: "drop" }, exit: { at: t.china - 0.2 }, duration: D,
  }));
  add(logoChip(ctx, {
    x: 502, y: 1074, logo: { media: media("lg-03") }, logoH: 118, tone: "ink", label: [MEGA_LABEL],
    at: t.mega, labelAt: t.customer, exit: { at: t.china - 0.2 }, duration: D,
  }));

  // ---- b04 LOWER: the responses, next to the allegation, each with its source directly under it.
  const respY = NYT_Y + nytH * NYT_SCALE + 10 + 40 + 14;
  const chinaH = stickerHeight(CHINA, { size: 64, tab: CHINA_TAB });
  add(sticker(ctx, CHINA, { x: 70, y: respY, size: 64, tab: CHINA_TAB, at: t.china + 0.2, tabAt: t.china + 0.02, exit: { at: t.d8 - 0.15 }, duration: D }));
  add(sourceChip(ctx, SRC_CHINA, { x: 74, y: respY + chinaH + 10, anchor: "top-left", kind: "data", enter: { at: t.china + 0.8 }, exit: { at: t.d8 - 0.15 }, duration: D }));
  const megaY = respY + chinaH + 10 + 40 + 14;
  const megaH = stickerHeight(MEGA_R, { size: 64, tab: MEGA_TAB });
  add(sticker(ctx, MEGA_R, { x: 70, y: megaY, size: 64, tab: MEGA_TAB, at: t.megaresp + 0.2, tabAt: t.megaresp, exit: { at: t.d8 - 0.15 }, duration: D }));
  add(sourceChip(ctx, SRC_MEGA, { x: 74, y: megaY + megaH + 10, anchor: "top-left", kind: "data", enter: { at: t.megaresp + 0.8 }, exit: { at: t.d8 - 0.15 }, duration: D }));

  // ---- b05: Jensen (im-01) and his letter; he steps back to UPPER-left for the board, and stays through b06.
  const JENSEN_SMALL = { x: 76, y: 452, w: 400, h: 400 };
  add(photoPrint(ctx, {
    media: media("im-01"), box: { x: 240, y: 452, w: 600, h: 600 },
    crop: { x: 300, y: 40, w: 1120, h: 1120 },
    resize: [{ at: t.board - 0.55, box: JENSEN_SMALL, dur: 0.55 }],
    credit: { text: credit("im-01"), at: t.d8 + 1.3 },
    label: { ...LETTER, size: 48, place: "below", at: t.jensen, exit: t.board - 0.6 },
    enter: { at: t.d8 + 0.7, kind: "drop" }, exit: { at: part1Out }, duration: D,
  }));
  // UPPER-right: whose board (NVIDIA, as supplied). Back again for the board meeting in b06.
  const logoAt = { x: 548, y: 598 };
  add(logoChip(ctx, { ...logoAt, logo: NVIDIA, logoH: 72, tone: "light", at: t.board, exit: { at: t.monday - 0.25 }, duration: D }));
  add(logoChip(ctx, { ...logoAt, logo: NVIDIA, logoH: 72, tone: "light", at: t.d11 + 0.15, exit: { at: t.resign - 0.25 }, duration: D }));
  // LOWER: the board's statement (8 Nov), its dated "no reason to believe", and the source. Stays through Monday.
  const LOW = 884;
  const boardH = stickerHeight(BOARD, { size: 64, tab: BOARD_TAB });
  add(sticker(ctx, BOARD, { x: 70, y: LOW, size: 64, tab: BOARD_TAB, at: t.board + 0.25, tabAt: t.board + 0.05, exit: { at: t.d11 - 0.25 }, duration: D }));
  add(quoteCard(ctx, BOARD_QUOTE, { x: 70, y: LOW + boardH + 12, w: 780, size: "body", at: t.noreason, exit: { at: t.d11 - 0.25 }, duration: D }));
  add(sourceChip(ctx, SRC_BOARD, { x: 74, y: LOW + boardH + 12 + 146 + 10, anchor: "top-left", kind: "data", enter: { at: t.noreason + 0.6 }, exit: { at: t.d11 - 0.25 }, duration: D }));
  // UPPER-right: Monday 9 Nov.
  const FIG = { x: 540, y: 462, size: 150, layout: "stack" as const };
  add(moveFigure(ctx, { ...FIG, ...MOVE9, at: t.monday, changeAt: t.nvda9, exit: { at: t.d11 - 0.25 }, duration: D }));

  // ---- b06 LOWER: the CNBC report of the board meeting (the masthead is the attribution).
  add(newsCard(ctx, {
    x: 70, y: LOW, w: 780, masthead: CNBC, mastH: 56, ...CNBC_CARD, size: 60,
    at: t.d11, kickerAt: t.d11 + 0.3, headlineAt: t.d11 + 0.6, exit: { at: t.resign - 0.25 }, duration: D,
  }));
  // LOWER: Colette Kress (im-05), interim CEO (the same announcement): on screen only (s05 names her).
  const kressAt = t.resign + 0.6;
  add(photoPrint(ctx, {
    media: media("im-05"), box: { x: 76, y: LOW, w: 380, h: 380 }, tilt: 2,
    crop: { x: 470, y: 50, w: 900, h: 900 },
    credit: { text: credit("im-05"), at: kressAt + 0.6 },
    label: { ...KRESS, size: 48, place: "right", at: kressAt + 0.3 },
    enter: { at: kressAt, kind: "drop" }, exit: { at: part1Out }, duration: D,
  }));
  // UPPER-right: the resignation stamp hits the Jensen print (its left edge overlaps the print).
  add(sticker(ctx, RESIGN, { kind: "stamp", x: JENSEN_SMALL.x + JENSEN_SMALL.w - 10, y: 520, size: 130, kicker: RESIGN_KICKER, tilt: -4, at: t.resign, exit: { at: t.stock12 - 0.25 }, duration: D }));
  // UPPER-right: Thursday 12 Nov, where Monday's move stood.
  add(moveFigure(ctx, { ...FIG, ...MOVE12, at: t.stock12, changeAt: t.nvda12, exit: { at: part1Out }, duration: D }));

  // ---- b07: the whole picture. TOP: a section title; STAGE: the price pair.
  add(headline(ctx, PRICE_TITLE, { x: 70, y: 262, w: 600, size: "title", enter: { at: part1Out + 0.15 }, duration: D }));
  const pp = add(pricePair(ctx, {
    x: 70, y: 486, w: 940,
    a: { ...PAIR.a, at: part1Out + 0.25 },
    b: { ...PAIR.b, at: part1Out + 0.55, priceAt: t.now },
    tick: { frac: NYT_TICK, label: PAIR.tick, at: t.before },
    span: { at: t.early, dur: 1.3 },
    change: { text: DRAW, at: t.drawdown, size: 260 },
    priceSize: 96,
    source: { text: PAIR.source, at: t.drawdown + 0.45 },
    duration: D,
  }));

  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }
  // The one marker of the shot: a felt-pen stroke under the −32% (a loop would cut its wide glyphs).
  const fx = svgLayer(root, ctx.size, "fs-fx");
  const b = pp.changeBox;
  const loop = markerUnderline({ x: b.x + 4, y: b.y, w: 715, h: b.h * 0.84 }, { at: t.drawdown + 0.4, dur: 0.5, width: 9, seed: 4, duration: D });
  fx.append(loop.el);
  place(tl, loop, 0);
  return preroll(tl);
}
