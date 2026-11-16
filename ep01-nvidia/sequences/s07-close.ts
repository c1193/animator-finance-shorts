// s07-close (storyboard-v2 row s07-close; script v5.1 b18): the last line over a playing data-centre montage with the
// open question as a giant pasted headline, then (Shin, 2026-11-16: no end card) a hard cut to a clean outro card that
// holds while the music plays out (make-music.ts lifts the bed there). The outro card is the slot for the channel logo.
// Zones (R19, channel/kit/tokens.ts ZONE):
//   BLEED   y 0..1920   the montage, full-bleed and PLAYING the whole time it is on screen (Shin's rule; STYLE §3):
//                       fx-05 1.4-6.2 (real: tray, cut at 4.3, rack aisle) then fx-04 1.94-8.5 (real: aisle doors,
//                       DGX close-up, dark aisle, rack close-ups, fibre; cuts at 3.367, 4.5, 6.3, 7.5). 11.37 s of
//                       picture: the line (~9.4 s) and the cut to the outro card (line end + 0.15) both come while it
//                       is still playing. Dimmed by an ink wash so the strips read. No push: the shots move on their
//                       own, and a still frame under a push is exactly the "pause" look Shin rejected.
//   TOP     y 240..490  the condition, in the script's own words, as two ink strips (on screen only; storyboard
//                       addition, reported): "ถ้าตัวเลขออกมาดี" / "แต่หุ้นชิปยังไม่ขยับ".
//   STAGE   y 520..1130 the open question, three paper strips at hero size, each <= 780 wide (it runs below y 840).
//           y ~1240..1280 the footage credit (register fx-05 = fx-04), bottom-left of the safe area, on the footage.
//   CAPTION y 1308..1440 engine captions only.
// Outro card (line end + 0.15 .. sequence end, ~2.45 s; s07-close.extra.yaml tail 2.6): the paper ground, the question
// once more, big, still and centred in STAGE (LOGO SLOT below). No as-of stamp (it is in s01 only) and no on-screen
// disclaimer (the description carries it: gen-description.ts).
import { gsap, htmlEl, n3, padTo, place, preroll, tl0, type Part, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { ZONE, footageFrame, sourceChip, sticker, stickerHeight, stickerTexts, type StickerLine } from "../../channel/kit/index.ts";
import { BASE_TEXTS, POS, credit, setup } from "./common.ts";

// ---- Footage (register fx-05, fx-04; windows in s07-close.extra.yaml `media` — keep these in step with it).
/** fx-05 window 1.4..6.2 s = 144 frames at 30 fps: it plays from t = 0 and ends at t = 4.8. */
const FX05_LEN = 4.8;
/** fx-04 window 1.94..8.5 s = 197 frames at 30 fps (6.567 s): it plays from FX05_LEN to ~11.37. */
const FX04_LEN = 197 / 30;
const MONTAGE_END = FX05_LEN + FX04_LEN;
/** One credit for the whole montage: both clips are the same NVIDIA film (register rows fx-04, fx-05). */
const CREDIT = credit("fx-05");
if (credit("fx-04") !== CREDIT) throw new Error("s07-close: fx-04 and fx-05 credits differ; give each clip its own chip");

// ---- The condition (script b18, its own words; on screen only, no figures).
const IF1: StickerLine[] = ["ถ้าตัวเลขออกมาดี"];
const IF2: StickerLine[] = ["แต่หุ้นชิปยังไม่ขยับ"];
const IF_PX = 64;
// ---- The open question (script b18; analysis, no figures).
const Q1: StickerLine[] = ["การลงทุน AI"];
const Q2: StickerLine[] = ["จะไปต่อได้"];
const Q3: StickerLine[] = [{ parts: [{ text: "อีกแค่ไหน?", tone: "accent" }] }];
const Q_PX = 116;

/** The hard cut from the montage to the outro card: just after the last word, so the line is never clipped. */
const CUT_AFTER_LINE = 0.15;

// ---- LOGO SLOT -----------------------------------------------------------------------------------------------------
// The outro card (music only, after the last line) is the slot for the channel logo, which does not exist yet. Until
// it does, the slot shows the open question once more, in the look's headline face (display face and weight, --ink;
// "อีกแค่ไหน?" in --accent as on the strip), big, still and centred in STAGE. When the logo exists: replace OUTRO_SLOT with it and the drawing in outroSlot();
// the cut, the card, its ground and the music outro stay as they are.
const OUTRO_SLOT: { lines: StickerLine[]; px: number } = { lines: [...Q1, ...Q2, ...Q3], px: 104 };

export const texts = [
  ...BASE_TEXTS,
  CREDIT,
  ...stickerTexts(IF1), ...stickerTexts(IF2),
  ...stickerTexts(Q1), ...stickerTexts(Q2), ...stickerTexts(Q3),
  ...stickerTexts(OUTRO_SLOT.lines),
];

/**
 * The outro card: a full-frame --ground sheet over everything, hidden until `at`, then on at once (a hard cut) with
 * the LOGO SLOT content centred in STAGE. Lines are centred on the frame inside x 230..850, so even the ones below
 * y 840 stay left of the button column (SAFE.railRight 850).
 */
function outroSlot(ctx: SequenceCtx, at: number): Part<HTMLDivElement> {
  const { w: W, h: H } = ctx.size;
  const el = htmlEl("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:var(--ground)`, "fs-outro");
  const half = W - ctx.safe.railRight - W / 2; // 310: the half-width that keeps a frame-centred line left of the rail
  const lineH = OUTRO_SLOT.px * 1.65; // --lh-th
  const top = (ZONE.stage.y + ZONE.stage.bottom) / 2 - (OUTRO_SLOT.lines.length * lineH) / 2;
  OUTRO_SLOT.lines.forEach((l, i) => {
    const row = htmlEl("div", `position:absolute;left:${n3(W / 2 - half)}px;top:${n3(top + i * lineH)}px;width:${n3(2 * half)}px;`
      + `text-align:center;white-space:nowrap;font-family:var(--font-display);font-weight:var(--fw-display);`
      + `font-stretch:var(--fstretch-display);font-size:${OUTRO_SLOT.px}px;line-height:var(--lh-th)`, "fs-outro-line");
    for (const p of typeof l === "string" ? [{ text: l, tone: "ink" as const }] : l.parts) {
      const s = htmlEl("span", `color:var(${p.tone === "accent" ? "--accent" : "--ink"})`, "fs-outro-part");
      ctx.text.th(s, p.text);
      row.append(s);
    }
    el.append(row);
  });
  const tl = tl0();
  gsap.set(el, { autoAlpha: 0 });
  tl.set(el, { autoAlpha: 1 }, at);
  padTo(tl, ctx.duration);
  preroll(tl);
  return { el, tl };
}

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  const b18 = beat("b18");
  const t = { but: c("but"), ai: c("ai"), go: c("go") };
  /** The montage and everything on it end here, with a hard cut to the outro card (LOGO SLOT). */
  const cutAt = b18.end + CUT_AFTER_LINE;
  // No frozen footage frame, ever: the montage must still be playing when the outro card cuts in.
  if (cutAt > MONTAGE_END) throw new Error(`s07-close: footage ends at ${MONTAGE_END.toFixed(2)} s, before the cut to the outro card (${cutAt.toFixed(2)} s)`);
  const parts: { el: Element; tl: Timeline }[] = [];
  const add = <P extends { el: Element; tl: Timeline }>(p: P): P => { parts.push(p); return p; };
  const full = { x: 0, y: 0, w: ctx.size.w, h: ctx.size.h };
  const dimQ = t.ai - 0.5;

  // ---- BLEED: the montage. fx-05 (cover-cropped on the tray and the technician, then the aisle's racks), then a
  // hard cut to fx-04 (centred: the doors and the dark aisle are symmetric). Both gone at the cut to the outro card.
  add(footageFrame({
    media: { ctx, id: "fx-05", at: 0 }, box: full, focus: { x: 0.7, y: 0.5 }, variant: "bleed", tint: false,
    enter: { at: 0, kind: "cut" }, exit: { at: FX05_LEN + 0.05, kind: "cut" },
    dim: [{ at: 0, to: 0.3 }], duration: D,
  }));
  add(footageFrame({
    media: { ctx, id: "fx-04", at: FX05_LEN }, box: full, focus: { x: 0.5, y: 0.5 }, variant: "bleed", tint: false,
    enter: { at: FX05_LEN, kind: "cut" }, exit: { at: cutAt, kind: "cut" },
    dim: [{ at: 0, to: 0.3 }, { at: dimQ, to: 0.5, dur: 0.8 }], duration: D,
  }));
  // The credit sits on the footage, bottom-left of the safe area (above the caption band), for the whole montage.
  // (A chip can only fade out: the outro card covers it at the cut, so it is gone at once.)
  add(sourceChip(ctx, CREDIT, { x: POS.left, y: 1280, kind: "media", enter: { at: b18.start + 0.5 }, exit: { at: cutAt }, duration: D }));

  // ---- TOP: the condition, one strip per clause, each on its words.
  const ifH = stickerHeight(IF1, { kind: "ink", size: IF_PX });
  add(sticker(ctx, IF1, { kind: "ink", x: POS.left, y: POS.stamp.y, size: IF_PX, at: b18.start + 0.1, exit: { at: cutAt, kind: "cut" }, duration: D }));
  add(sticker(ctx, IF2, { kind: "ink", x: POS.left, y: POS.stamp.y + ifH, size: IF_PX, at: t.but, exit: { at: cutAt, kind: "cut" }, duration: D }));

  // ---- STAGE: the open question, pasted on strip by strip (the biggest text on screen).
  const qY = POS.stamp.y + 2 * ifH + 36;
  const qH = stickerHeight(Q1, { size: Q_PX });
  add(sticker(ctx, Q1, { x: POS.left, y: qY, size: Q_PX, tilt: -1.2, at: t.ai, exit: { at: cutAt, kind: "cut" }, duration: D }));
  add(sticker(ctx, Q2, { x: POS.left, y: qY + qH, size: Q_PX, tilt: 0.5, at: t.go, exit: { at: cutAt, kind: "cut" }, duration: D }));
  // The last strip follows the second at once (not on "อีกแค่ไหน", ~0.7 s later) so the whole question has time to hold.
  add(sticker(ctx, Q3, { x: POS.left, y: qY + 2 * qH, size: Q_PX, tilt: -0.9, at: t.go + 0.25, exit: { at: cutAt, kind: "cut" }, duration: D }));

  // ---- Outro card (LOGO SLOT): last, so it sits over everything; a hard cut in at cutAt.
  add(outroSlot(ctx, cutAt));

  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
