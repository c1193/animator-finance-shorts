// s06-soundbite (storyboard row s06): b12 lead-in over Jensen pulling out and holding up the Vera Rubin tray (fx-02,
// live, as a print), the sb-02 soundbite full-frame (core soundbite beat: its own audio, captions = the Thai subtitle),
// then b14: the quote pulled back up on paper while the narration asks whether the numbers will confirm it, and
// Colette Kress as a type-only name card on "Colette Kress" (the register has no image of her).
//
// Footage (s06-soundbite.extra.yaml `media`; sb-02 is declared by gen-video-yaml.ts from the register):
//   fx-02 window 9.2-13.9 s (register fileOut 13.9, no cut inside): plays from the print's drop, ends on the tray
//   held up, holds until the soundbite cuts in.
//   sb-02 window 0.96-6.32 s = the beat: picture and sound come from the same item, so they cannot drift.
// Without the soundbite beat (gen-video-yaml --no-soundbite, e.g. the read-through build) there is no full-frame shot:
// the quote card comes in on "แบบนี้" instead.
import { place, preroll } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { footageFrame, sourceChip } from "../../channel/kit/index.ts";
import { nameCard } from "../../channel/kit/name-card.ts";
import { quoteCard } from "../../channel/kit/quote-card.ts";
import { BASE_TEXTS, POS, setup } from "./common.ts";

/** Register credits (month in Thai, no job title: Jensen resigned on 11 Nov). */
const CREDIT_FX02 = "NVIDIA · GTC Berlin keynote · 21 ต.ค. 2026";
const CREDIT_SB02 = "Jensen Huang · NVIDIA GTC Berlin keynote · 21 ต.ค. 2026";
/** The same credit in two lines for the chip baseline: it does not fit one 660 px line at 24 px. */
const CITE_SB02 = ["Jensen Huang", "NVIDIA GTC Berlin keynote · 21 ต.ค. 2026"];
/** Register sb-02 transcript.th (= script.md SOUNDBITE TH). */
const SUBTITLE = "ปริมาณการใช้ token พุ่งทะลุเพดาน ดีมานด์ GPU ก็พุ่งทะลุเพดานจริงๆ";
/** The same words set as the pull quote's lines (its two parallel halves, each broken before "พุ่งทะลุเพดาน"). */
const QUOTE_LINES = ["ปริมาณการใช้ token", "พุ่งทะลุเพดาน", "ดีมานด์ GPU", "ก็พุ่งทะลุเพดานจริงๆ"];
/** c-resignation-announced (Kress interim CEO, remains CFO), c-kress-helms-call. */
const KRESS = { name: "Colette Kress", role: "CFO และรักษาการ CEO" };
const SRC_KRESS = "NVIDIA · Yahoo Finance"; // c-resignation-announced (NVIDIA ex. 99.1 / 8-K), c-kress-helms-call (Yahoo Finance)

export const texts = [...BASE_TEXTS, CREDIT_FX02, CREDIT_SB02, ...CITE_SB02, SUBTITLE, ...QUOTE_LINES, KRESS.name, KRESS.role, SRC_KRESS];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { look, tl, c, beat } = setup(root, ctx);
  const D = ctx.duration;
  beat("b12"); // throws if the lead-in beat is missing
  const bite = ctx.beats.find((b) => b.id.startsWith("b13") && b.soundbite); // core soundbite beat
  const kress = c("kress");
  const leadEnd = bite ? bite.start : c("this");
  const quoteAt = bite ? bite.end : c("this") + 0.1;

  // b12: the tray on stage, as a print.
  const lead = footageFrame({
    media: { ctx, id: "fx-02", at: 0.1 }, box: { x: 104, y: 310, w: 872, h: 680 }, focus: { x: 0.6, y: 0.5 },
    variant: look.footage.variant, sill: look.footage.sill,
    push: { at: 0, dur: leadEnd, from: 1, to: 1.05 },
    enter: { at: 0.1, kind: look.footage.enter },
    exit: { at: leadEnd, kind: bite ? "cut" : "fade" },
    duration: D,
  });
  const leadCredit = sourceChip(ctx, CREDIT_FX02, { ...POS.chip, kind: "media", enter: { at: c("berlin") }, exit: { at: leadEnd - 0.2 }, duration: D });
  const parts = [lead, leadCredit];

  if (bite) {
    // The soundbite: full frame (focus on Jensen, a little left of centre), cut in and out on the beat.
    const pic = footageFrame({
      media: { ctx, id: bite.soundbite!.media, at: bite.start },
      box: { x: 0, y: 0, w: ctx.size.w, h: ctx.size.h }, focus: { x: 0.45, y: 0.3 }, variant: "bleed", tint: false,
      push: { at: bite.start, dur: bite.end - bite.start, from: 1, to: 1.035 },
      enter: { at: bite.start, kind: "cut" },
      exit: { at: bite.end, kind: "cut" },
      duration: D,
    });
    const credit = sourceChip(ctx, CITE_SB02, { ...POS.chip, kind: "media", enter: { at: bite.start + 0.3 }, exit: { at: bite.end - 0.3 }, duration: D });
    parts.push(pic, credit);
  }
  // The quote, pulled back up on paper while the narration asks whether the numbers will confirm it (after the
  // soundbite, never under it: its captions already show the subtitle). One-line cite: the card is 768 wide here.
  parts.push(quoteCard(ctx, QUOTE_LINES, { x: POS.stamp.x, y: 400, w: POS.colW, cite: CREDIT_SB02, at: quoteAt, exit: { at: kress - 0.2, kind: "cut" }, duration: D }));

  // b14: Colette Kress, type only.
  const card = nameCard(ctx, KRESS.name, KRESS.role, { x: POS.stamp.x, y: 452, w: POS.colW, at: kress, roleAt: c("cfo"), duration: D });
  const chip = sourceChip(ctx, SRC_KRESS, { ...POS.chip, kind: "data", enter: { at: kress + 0.5 }, duration: D });
  parts.push(card, chip);

  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
