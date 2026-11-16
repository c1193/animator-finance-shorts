// s05-soundbite (storyboard-v2 row s05-soundbite; script v5.1 b13, b14-sb-02, b15): Part 3 opens on Berlin.
// Zones (R19, channel/kit/tokens.ts ZONE): TOP is empty in this sequence; STAGE y 440..1290 holds the overlays;
// CAPTION y 1308..1440 is the engine's (the soundbite's Thai subtitle shows there too); nothing else is drawn in it.
// Shots (every footage shot is full-bleed and PLAYS for its whole time on screen: never a held frame):
//   b13        fx-01, the GTC Berlin venue (one continuous crane shot, file 1.3..15.05), from 0 to the soundbite cut.
//              A paper sticker in LOWER: tab "NVIDIA GTC Berlin · 21 ต.ค. 2026", "ราว 3 สัปดาห์ / ก่อนลาออก".
//              Its credit sits on the frame's bottom-left (above the caption band) and cuts with the shot.
//   b14-sb-02  The soundbite: sb-02 full-bleed, picture and sound from the same media item (the generator declares it
//              from the register), cut in and out on the beat. Credit on its bottom-left. No other overlay.
//   b15        fx-02, the Vera Rubin tray (continuous, file 0.067..14.0), playing and dimmed, anchored so its window
//              ENDS at the sequence end (the tray held up is last). UPPER: the question as a paper sticker
//              ("ตัวเลขรายได้ / จะออกมาเป็นยังไง?"). On "Colette Kress": her print (im-05) with the name card
//              "CFO / รักษาการ CEO · Colette Kress" and its source under the card.
// Every credit comes from media/register.yaml (credit()), except the soundbite's, which is Shin's shortened form.
import { place, preroll, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import {
  footageFrame, photoPrint, photoPrintTexts, sourceChip, sticker, stickerHeight, stickerTexts, type StickerLine,
} from "../../channel/kit/index.ts";
import { BASE_TEXTS, credit, setup } from "./common.ts";

const EN_MONTH: Record<string, string> = {
  Jan: "ม.ค.", Feb: "ก.พ.", Mar: "มี.ค.", Apr: "เม.ย.", May: "พ.ค.", Jun: "มิ.ย.", Jul: "ก.ค.", Aug: "ส.ค.", Sep: "ก.ย.", Oct: "ต.ค.", Nov: "พ.ย.", Dec: "ธ.ค.",
};
/** A register credit with its English month in Thai ("21 Oct 2026" -> "21 ต.ค. 2026"). */
const thaiDate = (s: string) => s.replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/g, (_, d, m, y) => `${d} ${EN_MONTH[m]} ${y}`);

// ---- Media windows (s05-soundbite.extra.yaml). The shots must never outrun them (asserted in mount).
const FX01 = "fx-01"; // venue, window 7.0..13.3 (inside the continuous 1.3..15.05; past 13.3 the crane all but stops)
const FX02 = "fx-02"; // tray, window 5.0..13.9 (no cut after 0.067); played so it ends exactly at the sequence end

// ---- Credits.
const CREDIT_FX = thaiDate(credit(FX01)); // register fx-01 and fx-02: "NVIDIA · GTC Berlin keynote · 21 Oct 2026"
if (thaiDate(credit(FX02)) !== CREDIT_FX) throw new Error("s05: fx-01 and fx-02 credits differ in the register");
/** sb-02: Shin's on-screen form of the register credit ("Jensen Huang · NVIDIA GTC Berlin keynote · 21 Oct 2026"). */
const CREDIT_SB = "Jensen Huang · GTC Berlin · 21 ต.ค. 2026";

// ---- b13: when and where (register sb-02/fx-01: keynote 21 Oct 2026; c-resignation-accepted: 11 Nov = 3 weeks on).
const BERLIN_TAB = { who: "NVIDIA GTC Berlin", note: "21 ต.ค. 2026" };
const BERLIN: StickerLine[] = ["ราว 3 สัปดาห์", "ก่อนลาออก"];

// ---- b15: the question, and who answers it.
const QUESTION: StickerLine[] = [{ parts: [{ text: "ตัวเลขรายได้", tone: "accent" }] }, "จะออกมาเป็นยังไง?"];
const KRESS = { kicker: "CFO / รักษาการ CEO", name: "Colette Kress" }; // c-resignation-announced (interim CEO, remains CFO)
const SRC_KRESS = "NVIDIA · Yahoo Finance"; // c-resignation-announced (NVIDIA ex. 99.1 / 8-K), c-kress-helms-call (Yahoo Finance)

export const texts = [
  ...BASE_TEXTS,
  CREDIT_FX, CREDIT_SB,
  ...stickerTexts(BERLIN, { tab: BERLIN_TAB }),
  ...stickerTexts(QUESTION),
  ...photoPrintTexts({ credit: { text: credit("im-05") }, label: KRESS }), SRC_KRESS,
];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  const b13 = beat("b13"), b15 = beat("b15");
  const bite = ctx.beats.find((b) => b.soundbite); // b14-sb-02 (absent in a --no-soundbite build)
  const t = { jensen: c("jensen"), berlin: c("berlin"), real: c("real"), explain: c("explain"), kress: c("kress"), ceo: c("ceo") };
  /** The venue shot runs to the soundbite cut; the tray shot from the soundbite's end to the sequence end. */
  const venueEnd = bite ? bite.start : b15.start - 0.3;
  const trayAt = bite ? bite.end : venueEnd;
  const media = (id: string) => ({ ctx, id });
  const parts: { el: Element; tl: Timeline }[] = [];
  const add = <P extends { el: Element; tl: Timeline }>(p: P): P => { parts.push(p); return p; };

  // Footage must play for its whole shot: a window shorter than the shot would hold its last frame. Refuse to build.
  const need = (id: string, span: number) => {
    const d = ctx.media[id]?.duration;
    if (d === undefined) throw new Error(`s05: media ${id} is not a video of this sequence`);
    if (d + 1e-6 < span) throw new Error(`s05: ${id} window is ${d.toFixed(2)} s but its shot is ${span.toFixed(2)} s (it would freeze)`);
  };
  need(FX01, venueEnd);
  need(FX02, D - trayAt);
  if (bite) need(bite.soundbite!.media, bite.end - bite.start);

  const FULL = { x: 0, y: 0, w: ctx.size.w, h: ctx.size.h };
  /** A footage credit on the frame's bottom-left (inside the safe area, above the caption band); it cuts with its shot. */
  const CHIP = { x: 70, y: 1290 };
  const onFrame = (frame: { el: HTMLElement; tl: Timeline }, text: string, at: number) => {
    const chip = sourceChip(ctx, text, { ...CHIP, kind: "media", enter: { at }, duration: D });
    frame.el.append(chip.el);
    place(frame.tl, chip, 0);
  };

  // ---- b13: the venue (fx-01), playing from 0 to the cut.
  const venue = add(footageFrame({
    media: { ctx, id: FX01, at: 0 }, box: FULL, focus: { x: 0.5, y: 0.5 }, variant: "bleed",
    push: { at: 0, dur: venueEnd, from: 1, to: 1.04 },
    exit: { at: venueEnd, kind: "cut" }, duration: D,
  }));
  onFrame(venue, CREDIT_FX, b13.start + 0.5);
  // LOWER (over the crowd; the stage screen stays clear above it): when and where.
  const berlinY = 900;
  add(sticker(ctx, BERLIN, {
    x: 70, y: berlinY, size: 76, tab: BERLIN_TAB, tabAt: b13.start + 0.1, at: b13.start + 0.35,
    exit: { at: venueEnd, kind: "cut" }, duration: D,
  }));

  // ---- b14-sb-02: the soundbite, full-bleed, its picture from the same item as its sound, at the beat start.
  if (bite) {
    const sb = add(footageFrame({
      media: { ctx, id: bite.soundbite!.media, at: bite.start }, box: FULL, focus: { x: 0.48, y: 0.3 }, variant: "bleed", tint: false,
      push: { at: bite.start, dur: bite.end - bite.start, from: 1, to: 1.035 },
      enter: { at: bite.start, kind: "cut" }, exit: { at: bite.end, kind: "cut" }, duration: D,
    }));
    onFrame(sb, CREDIT_SB, bite.start + 0.3);
  }

  // ---- b15: the tray (fx-02), playing and dimmed, its window ending at the sequence end.
  const trayLen = ctx.media[FX02]!.duration!;
  const tray = add(footageFrame({
    media: { ctx, id: FX02, at: trayAt, offset: Math.max(0, trayLen - (D - trayAt)) }, box: FULL, focus: { x: 0.5, y: 0.5 }, variant: "bleed",
    push: { at: trayAt, dur: D - trayAt, from: 1, to: 1.04 },
    dim: [{ at: 0, to: 0.3 }, { at: t.kress - 0.3, to: 0.5 }],
    enter: { at: trayAt, kind: "cut" }, duration: D,
  }));
  onFrame(tray, CREDIT_FX, trayAt + 0.4);

  // UPPER: the question (lands on "ตัวเลขรายได้").
  const QY = 448;
  const qH = stickerHeight(QUESTION, { size: 72 });
  add(sticker(ctx, QUESTION, { x: 70, y: QY, size: 72, at: t.real, duration: D }));

  // LOWER-left: Colette Kress (im-05), her name card on the print's right edge, its source directly under it.
  const KB = { x: 76, y: QY + qH + 40, w: 400, h: 400 };
  const LABEL_SIZE = 48;
  add(photoPrint(ctx, {
    media: media("im-05"), box: KB, tilt: 2,
    crop: { x: 470, y: 50, w: 900, h: 900 },
    credit: { text: credit("im-05"), at: t.kress + 0.6 },
    label: { ...KRESS, size: LABEL_SIZE, place: "right", at: t.kress + 0.25 },
    enter: { at: t.kress - 0.05, kind: "drop" }, duration: D,
  }));
  // The label strip (photoPrint "right"): top at pad + 18, kicker 28 px + name 48 px lines (lh 1.65) + 16 px padding.
  const labelBottom = KB.y + 16 + 18 + 28 * 1.65 + LABEL_SIZE * 1.65 + 16;
  add(sourceChip(ctx, SRC_KRESS, { x: KB.x + KB.w - 20, y: labelBottom + 14, anchor: "top-left", kind: "data", enter: { at: t.ceo + 0.2 }, duration: D }));

  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
