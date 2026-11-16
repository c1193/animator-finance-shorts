// s01-hook (storyboard-v2 row s01-hook; script v5.1 b01-b02): the clip opens on the hook, no intro, sting at t = 0.
// House style = s02-story (channel kit v2). Zones (R19, channel/kit/tokens.ts ZONE):
//   TOP     y 240..420  the as-of stamp (first shot, STYLE §1), through b01; L2 has nothing in TOP.
//   STAGE   y 440..1290 prints, the stamp, the question; text below y 840 ends by x 850.
//   CAPTION y 1308..1440 engine captions only.
// Shots:
//   b01a  fx-01's Jensen-walks-on shot (file 19.52..22.93, inside the 19.500 / 22.950 hard cuts), full-bleed and
//         PLAYING from t = 0 with a slow push; its credit on the frame (bottom-left, above the caption band). A hard
//         cut leaves it before the clip ends (CUT, derived from the clip length: Shin's no-freeze rule).
//   b01b  The Jensen portrait (im-01) as a big print, his name card under it. On "ลาออก" a giant stamp hits the
//         print's upper-right edge. On "ผู้หญิง" (controller, 2026-11-16: halves the Jensen-only hold; the storyboard
//         had "สายลับจีน") the Alice Huang print (im-04, cropped on her face, labelled as carefully as CBS:
//         "identified by Reuters as") slides in over Jensen's lower-right corner, tilted the other way; on
//         "หน่วยข่าวกรอง" its attribution strip "สื่อรายงาน · หน่วยข่าวกรองสหรัฐฯ สงสัย" (c-resignation-reason-media)
//         lands on it, then her credit.
//   b02   After "แต่" (0.9 s before "Nvidia") the prints step back (smaller, dimmed; big labels, stamp, strip and
//         as-of stamp leave; credits stay on them; a short name tag on each print, Alice's still hedged) and the
//         question lands as a giant pasted headline, phrase by phrase as spoken, with the NVIDIA wordmark (lg-01,
//         never recoloured) on its tab and the shot's one marker loop round "ทั้งตลาด" (its own cut-out piece).
// The hook says no number on screen. Every credit comes from media/register.yaml.
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, place, preroll, svgLayer, tl0, type Part, type Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import {
  asOfStamp, footageFrame, markerLoop, photoPrint, photoPrintTexts, sourceChip, sticker, stickerHeight, stickerTexts,
  type LogoSource, type StickerLine,
} from "../../channel/kit/index.ts";
import { BASE_TEXTS, POS, STAMP_TEXT, credit, setup } from "./common.ts";
import nvidiaSvg from "../media/raw/lg-01.svg";

// ---- Logo (register lg-01): the viewBox trimmed to the mark's own bounds (as s02-story). Never recoloured.
const NVIDIA: LogoSource = { svg: nvidiaSvg, viewBox: "215.39 523.54 2069.12 392.92" };

// ---- b01: who (im-01 label), the resignation (stamp), the woman (im-04), and who says so (the strip).
const FX_CREDIT = credit("fx-01"); //                    register fx-01 (GTC Berlin keynote, 21 Oct 2026)
const JENSEN = { kicker: "ผู้ร่วมก่อตั้ง Nvidia", name: "Jensen Huang" }; // a title he still holds (STYLE §7)
const RESIGN: StickerLine[] = ["ลาออก"]; //               c-resignation-announced (NVIDIA, 12 Nov)
/** im-04: labelled as carefully as the outlets (R20; CBS: "a woman identified by Reuters as Alice Huang"). */
const ALICE = { kicker: "หญิงที่ Reuters ระบุว่าเป็น", name: "Alice Huang" };
const ALICE_CREDIT = [credit("im-04"), "ไทเป 22 พ.ค. 2025"]; // register caption: CTI footage, Taipei, 22 May 2025
/** c-resignation-reason-media: the reporting (CNBC, CBS), never NVIDIA, says why; the spy suspicion is attributed. */
const ATTRIB = { who: "สื่อรายงาน", note: "· หน่วยข่าวกรองสหรัฐฯ สงสัย" };

// ---- b02: the question (title 1, RULINGS R11; no figures), pasted phrase by phrase as it is spoken. Row 2 is two
// cut-out pieces ("ลาก" | "ทั้งตลาด") so the marker loop can round "ทั้งตลาด" without cutting a letter.
const Q1: StickerLine[] = ["Nvidia ตัวเดียว"];
const Q2A: StickerLine[] = ["ลาก"];
const Q2B: StickerLine[] = ["ทั้งตลาด"];
const Q3: StickerLine[] = ["ได้จริงไหม?"];

export const texts = [
  ...BASE_TEXTS,
  FX_CREDIT,
  ...photoPrintTexts({ credit: { text: credit("im-01") }, label: JENSEN }),
  ...stickerTexts(RESIGN),
  ...photoPrintTexts({ credit: { text: ALICE_CREDIT }, label: ALICE }),
  ATTRIB.who, ATTRIB.note,
  ...stickerTexts(Q1), ...stickerTexts(Q2A), ...stickerTexts(Q2B), ...stickerTexts(Q3),
];

/**
 * The attribution strip on a print (an --ink tab like sticker()'s speaker tab, below the 64 px sticker minimum on
 * purpose: it is a kicker, not a statement). It is a child of the print, so it tilts, moves and leaves with it.
 * Lands as a paper strip slid on from the left (a clip channel, so it is hidden before it starts).
 */
function attribStrip(ctx: Pick<SequenceCtx, "text">, s: { who: string; note: string }, o: { left: number; top: number; rotate: number; at: number; exit: number; duration: number }): Part<HTMLDivElement> {
  const el = htmlEl("div", `position:absolute;left:${n3(o.left)}px;top:${n3(o.top)}px;white-space:nowrap`, "fs-s01-attrib");
  const body = htmlEl("div", `display:flex;align-items:center;gap:12px;height:${n3(34 * 1.65)}px;padding:0 20px 0 16px;box-sizing:border-box;`
    + `background:var(--ink);color:var(--surface);box-shadow:var(--shadow-hard);rotate:${n3(o.rotate)}deg`, "fs-s01-attrib-body");
  const who = htmlEl("span", "font:var(--fw-display) 34px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-s01-attrib-who");
  ctx.text.th(who, s.who);
  const note = htmlEl("span", "font:600 26px/var(--lh-th) var(--font-body);opacity:0.85", "fs-s01-attrib-note");
  ctx.text.th(note, s.note);
  body.append(who, note);
  el.append(body);
  const tl = tl0();
  const clip = channel(0, (q) => { body.style.clipPath = `inset(-10% ${n3((1 - q) * 106 - 6)}% -30% -10%)`; });
  tl.to(clip, { v: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.at);
  tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit);
  padTo(tl, o.duration);
  preroll(tl);
  return { el, tl };
}

/**
 * A short name tag for a stepped-back print: photoPrint's label strip at a smaller size (kicker 24 px, name 32 px),
 * straddling the print's top edge from its left corner (as label place "top"), so it follows the print's box. It
 * fades in once the print has settled. Strings are the big label's own (already in texts).
 */
function nameTag(ctx: Pick<SequenceCtx, "text">, l: { kicker?: string; name: string }, o: { rotate: number; at: number; duration: number }): Part<HTMLDivElement> {
  const el = htmlEl("div", "position:absolute;left:-14px;top:0;transform:translateY(-62%);white-space:nowrap", "fs-s01-tag");
  const body = htmlEl("div", "display:flex;flex-direction:column;padding:4px 16px 7px 14px;background:var(--surface);color:var(--on-surface);"
    + `box-shadow:var(--shadow-hard);border-left:var(--line-accent) solid var(--ink);rotate:${n3(o.rotate)}deg`, "fs-s01-tag-body");
  if (l.kicker) {
    const k = htmlEl("div", "font:600 24px/var(--lh-th) var(--font-body);color:var(--on-surface-soft)", "fs-s01-tag-kicker");
    ctx.text.th(k, l.kicker);
    body.append(k);
  }
  const nm = htmlEl("div", "font:var(--fw-display) 32px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-s01-tag-name");
  ctx.text.th(nm, l.name);
  body.append(nm);
  el.append(body);
  const tl = tl0();
  gsap.set(body, { autoAlpha: 0, y: 8 });
  tl.to(body, { autoAlpha: 1, y: 0, duration: 0.3, ease: EASE.enter }, o.at);
  padTo(tl, o.duration);
  preroll(tl);
  return { el, tl };
}

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const t = {
    nvda1: c("nvda1"), resign: c("resign"), woman: c("woman"), intel: c("intel"),
    but: c("but"), nvda2: c("nvda2"), drag: c("drag"), market: c("market"), round: c("round"),
  };
  const media = (id: string) => ({ ctx, id });
  const parts: { el: Element; tl: Timeline }[] = [];
  const add = <P extends { el: Element; tl: Timeline }>(p: P): P => { parts.push(p); return p; };

  // ---- b01a: the footage, playing until the hard cut. CUT = the earlier of "2 frames before the clip ends" and
  // "0.6 s before ลาออก" (the stamp then lands on a print that has held a beat). The whoosh in
  // s01-hook.extra.yaml (b01 offset 2.95 = CUT - 0.35 lead-in - 0.05) is kept in step with it.
  const fx = ctx.media["fx-01"];
  if (!fx?.duration) throw new Error("s01-hook: fx-01 is not a video in this sequence");
  const fps = fx.fps ?? 30;
  const CUT = Math.min(fx.duration - 2 / fps, t.resign - 0.6);
  if (CUT > fx.duration - 1 / fps || CUT < 2.5) throw new Error(`s01-hook: cut at ${CUT} s does not fit the ${fx.duration} s clip`);
  const shot = add(footageFrame({
    media: { ctx, id: "fx-01", at: 0 },
    box: { x: 0, y: 0, w: ctx.size.w, h: ctx.size.h },
    // Jensen walks at 0.42..0.48 of the source width; 0.45 keeps him centred in the ~608 px the 9:16 cover shows.
    focus: { x: 0.45, y: 0.5 },
    variant: "bleed",
    push: { at: 0, dur: CUT, from: 1, to: 1.04 },
    enter: { at: 0, kind: "cut" },
    exit: { at: CUT, kind: "cut" },
    duration: D,
  }));
  // Its credit sits on the frame (bottom-left of the picture's safe area, above the caption band) and cuts with it.
  const fxCredit = sourceChip(ctx, FX_CREDIT, { x: POS.left, y: POS.zone.stage.bottom, kind: "media", enter: { at: 0.6 }, duration: D });
  shot.el.append(fxCredit.el);
  place(tl, fxCredit, 0);

  // b02's step back: after "แต่" turns the line, timed to run straight into the first strip (stepping back on "แต่"
  // itself left ~1.4 s of near-empty stage). The whoosh in s01-hook.extra.yaml (b02: at nvda2, offset -0.95) follows it.
  const STEP = Math.max(t.but, t.nvda2 - 0.9);
  const LEAVE = STEP - 0.1; //                   labels, stamp, strip and as-of stamp leave just before the prints move

  // TOP: the as-of stamp, first shot (STYLE §1); TOP is empty in b02.
  add(asOfStamp(ctx, STAMP_TEXT, { ...POS.stamp, enter: { at: 0.3, kind: "stamp" }, exit: { at: LEAVE }, duration: D }));

  // ---- b01b: Jensen (im-01), big; steps back after "แต่" (smaller, dimmed; his credit stays on the print).
  const JENSEN_BIG = { x: 76, y: 452, w: 560, h: 560 };
  // 380 wide (both prints): Alice's one-line credit (STYLE §3) then fits stepped back without dropping its date.
  const JENSEN_BACK = { x: 76, y: 440, w: 380, h: 230 };
  /** Stepped-back name tags land once the 0.6 s resize has nearly settled. */
  const TAG_AT = STEP + 0.45;
  const jensen = add(photoPrint(ctx, {
    media: media("im-01"), box: JENSEN_BIG,
    crop: { x: 300, y: 40, w: 1120, h: 1120 },
    resize: [{ at: STEP, box: JENSEN_BACK, dur: 0.6 }],
    push: { at: CUT, dur: STEP - CUT, from: 1, to: 1.04 }, // STYLE §5's slow push, across the whole hold
    credit: { text: credit("im-01"), at: CUT + 0.55 },
    label: { ...JENSEN, size: 48, place: "below", at: Math.max(CUT + 0.15, t.nvda1 - 0.1), exit: LEAVE },
    dim: [{ at: STEP, to: 0.55, dur: 0.6 }],
    enter: { at: CUT, kind: "cut" }, duration: D,
  }));
  // "ลาออก": a giant stamp hits the print's upper-right edge (beside his face, never over it), as s02-story's does.
  add(sticker(ctx, RESIGN, { kind: "stamp", x: 500, y: 452, size: 130, tilt: -4, at: t.resign, exit: { at: LEAVE }, duration: D }));

  // On "ผู้หญิง": Alice Huang (im-04), cropped on her face (register: x ~860-1606 of 1879), over Jensen's lower-right
  // corner, tilted the other way. The attribution strip sits on her print over her name card (order, not piles) and
  // lands on the words it attributes ("หน่วยข่าวกรอง").
  const ALICE_TILT = 2;
  const ALICE_BOX = { x: 470, y: 880, w: 380, h: 390 };
  const ALICE_BACK = { x: 520, y: 448, w: 380, h: 230 };
  const alice = add(photoPrint(ctx, {
    media: media("im-04"), box: ALICE_BOX, tilt: ALICE_TILT,
    crop: { x: 860, y: 250, w: 760, h: 760 },
    resize: [{ at: STEP, box: ALICE_BACK, dur: 0.6 }],
    // Stepped back the window is wide and short: lower the crop so her face (source y ~620) clears the name tag on the
    // print's top edge.
    reframe: [{ at: STEP, crop: { x: 860, y: 354, w: 760, h: 760 }, dur: 0.6 }],
    push: { at: t.woman, dur: STEP - t.woman, from: 1, to: 1.04 },
    credit: { text: ALICE_CREDIT, at: t.intel + 0.45 },
    label: { ...ALICE, place: "top", at: t.woman + 0.3, exit: LEAVE },
    dim: [{ at: STEP, to: 0.55, dur: 0.6 }],
    enter: { at: t.woman - 0.05, kind: "slide" }, duration: D,
  }));
  // The label strip (place "top") is 148 px tall, raised 62%: its top sits 92 px above the print. The strip goes
  // 14 px above that, counter-tilted like the label, and 40 px left of the print so it ends inside x 1010.
  const strip = attribStrip(ctx, ATTRIB, { left: -40, top: -92 - 14 - 34 * 1.65, rotate: -ALICE_TILT * 1.6, at: t.intel, exit: LEAVE, duration: D });
  alice.el.append(strip.el);
  place(tl, strip, 0);

  // Stepped back, each print keeps a short name tag (Alice's keeps the "identified by Reuters as" hedge, R20). They
  // straddle the prints' top edges (y ~380..490): TOP is empty in b02.
  for (const [print, l, tilt] of [[jensen, { name: JENSEN.name }, -1.6], [alice, ALICE, ALICE_TILT]] as const) {
    const tag = nameTag(ctx, l, { rotate: -tilt * 1.6, at: TAG_AT, duration: D });
    print.el.append(tag.el);
    place(tl, tag, 0);
  }

  // ---- b02: the question, pasted on strip by strip under the stepped-back prints. Tab: the NVIDIA wordmark.
  const Q_SIZE = 100;
  const Q_X = POS.left;
  const Q_Y = 700; //  under the stepped-back prints (bottom ~690 with tilt and shadow); the last strip ends ~1281
  const q1H = stickerHeight(Q1, { size: Q_SIZE, tab: { logo: NVIDIA } });
  const q2Y = Q_Y + q1H;
  const q3Y = q2Y + stickerHeight(Q2B, { size: Q_SIZE });
  // Measured on the check stills at 100 px (scaled by k): a strip's text starts 0.3 x size in; "ลาก" is ~170 px wide,
  // "ทั้งตลาด" ~353 px (tone marks from ~18 px below the strip top, baseline ~125 px).
  const k = Q_SIZE / 100;
  const pad = 0.3 * Q_SIZE;
  const q2bX = Q_X + 2 * pad + 170 * k + 14; //  the "ลาก" piece's right edge + a 14 px cut gap
  add(sticker(ctx, Q1, { x: Q_X, y: Q_Y, size: Q_SIZE, tab: { logo: NVIDIA }, tabAt: t.nvda2 - 0.12, at: t.nvda2, duration: D }));
  add(sticker(ctx, Q2A, { x: Q_X, y: q2Y, size: Q_SIZE, at: t.drag, duration: D }));
  add(sticker(ctx, Q2B, { x: q2bX, y: q2Y, size: Q_SIZE, tilt: -0.4, at: t.market, duration: D }));
  add(sticker(ctx, Q3, { x: Q_X, y: q3Y, size: Q_SIZE, at: t.round, duration: D }));

  for (const p of parts) {
    root.append(p.el);
    place(tl, p, 0);
  }
  // The shot's one marker: a loop round the "ทั้งตลาด" piece, drawn once it has settled. The ellipse is sized so the
  // word's corners (marks top-left, baseline corners) sit inside it; markerLoop adds 16/12 px and ~5% wobble.
  const cx = q2bX + pad + 176 * k;
  const cy = q2Y + 80 * k;
  const fxl = svgLayer(root, ctx.size, "fs-fx");
  const loop = markerLoop({ x: cx - 199 * k, y: cy - 73 * k, w: 398 * k, h: 146 * k }, { at: t.market + 0.35, dur: 0.5, width: 8, seed: 3, duration: D });
  fxl.append(loop.el);
  place(tl, loop, 0);
  return preroll(tl);
}
