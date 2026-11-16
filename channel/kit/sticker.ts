// sticker(): the big statement on screen (storyboard-v2: "stickers are big"; STYLE §3: at least 64 px). Three looks:
//   paper : pasted white paper strips, one per line, ink type (look B's headline strips), slapped on;
//   ink   : the same strips in --ink with --surface type (a heavier statement);
//   stamp : a rubber stamp in --accent ink on --stamp-bg with a thick outline, landing like asOfStamp/statusStamp.
// An optional `tab` sits on top of the strips: who said or did it (an --ink tab with the speaker in the display
// face and a short note in the body face, or a logo on a light tab). A stamp takes a `kicker` line inside instead.
// Lines are explicit (never wrapped). Heights are computed from the options (stickerHeight), never measured.
import { BEAT, EASE, gsap, htmlEl, n3, padTo, place, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { logoMark, type LogoSource } from "./logo-chip.ts";

export interface StickerPart { text: string; tone?: "ink" | "accent" | "down" | "up" | "soft" }
/** A line: one string (in texts), or parts with their own tone, optionally at its own size. */
export type StickerLine = string | { parts: StickerPart[]; size?: number };

export interface StickerTab {
  /** Speaker (display face) and a short note after it (body face), each in texts. */
  who?: string;
  note?: string;
  /** Or a logo on a light tab (drawn at 0.8 x the tab height). */
  logo?: LogoSource;
}

export interface StickerOpts {
  /** Top-left corner (world px). */
  x: number;
  y: number;
  kind?: "paper" | "ink" | "stamp";
  /** Main size px (default 68; at least 64, the channel's sticker minimum). */
  size?: number;
  tab?: StickerTab;
  /** stamp only: a small ink line over the status (in texts), e.g. "NVIDIA ประกาศ". */
  kicker?: string;
  /** Degrees (default paper -1, stamp -3). */
  tilt?: number;
  at: number;
  /** The tab lands (default at - 0.15, so the speaker reads first). */
  tabAt?: number;
  exit?: { at: number; kind?: "fade" | "cut" };
  duration?: number;
}

export const STICKER_MIN_PX = 64;
const TAB_PX = 34, TAB_NOTE_PX = 26, STRIP_PAD_Y = 10, STAMP_PAD = 14, KICK_PX = 28;

const lineSize = (l: StickerLine, size: number) => (typeof l === "string" ? size : l.size ?? size);

/** Sticker height (px) from the options. */
export function stickerHeight(lines: StickerLine[], o: Pick<StickerOpts, "kind" | "size" | "tab" | "kicker">): number {
  const size = o.size ?? 68;
  const body = lines.reduce((s, l) => s + lineSize(l, size) * 1.65, 0);
  if (o.kind === "stamp") return 2 * STAMP_PAD + (o.kicker ? KICK_PX * 1.65 : 0) + body + 2 * 6;
  return (o.tab ? TAB_PX * 1.65 : 0) + body + lines.length * STRIP_PAD_Y;
}

/** Every string the sticker renders: spread into the sequence's texts. */
export function stickerTexts(lines: StickerLine[], o: Pick<StickerOpts, "tab" | "kicker"> = {}): string[] {
  return [...(o.tab?.who ? [o.tab.who] : []), ...(o.tab?.note ? [o.tab.note] : []), ...(o.kicker ? [o.kicker] : []),
    ...lines.flatMap((l) => (typeof l === "string" ? [l] : l.parts.map((p) => p.text)))];
}

const toneVar = (t: StickerPart["tone"], fallback: string) =>
  t === "accent" ? "--accent" : t === "down" ? "--down" : t === "up" ? "--up" : t === "soft" ? "--on-surface-soft" : fallback;

export function sticker(ctx: Pick<SequenceCtx, "text">, lines: StickerLine[], o: StickerOpts): Part<HTMLDivElement> {
  const kind = o.kind ?? "paper";
  const size = o.size ?? 68;
  for (const l of lines) {
    if (lineSize(l, size) < STICKER_MIN_PX && kind !== "stamp") throw new Error(`sticker: a line at ${lineSize(l, size)} px is under the ${STICKER_MIN_PX} px minimum`);
  }
  const tilt = o.tilt ?? (kind === "stamp" ? -3 : -1);
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px`, `fs-sticker fs-sticker-${kind}`);
  const body = htmlEl("div", `display:flex;flex-direction:column;align-items:flex-start;rotate:${n3(tilt)}deg;transform-origin:0 50%`, "fs-sticker-body");
  const tl = tl0();

  const fill = (host: HTMLElement, l: StickerLine, ink: string) => {
    const parts = typeof l === "string" ? [{ text: l }] as StickerPart[] : l.parts;
    parts.forEach((p, j) => {
      const s = htmlEl("span", `color:var(${toneVar(p.tone, ink)})`, "fs-sticker-part");
      ctx.text.th(s, p.text);
      if (j > 0) host.append(" ");
      host.append(s);
    });
  };

  let tab: HTMLDivElement | undefined;
  if (o.tab && kind !== "stamp") {
    const logo = o.tab.logo;
    tab = htmlEl("div", `display:flex;align-items:center;gap:12px;white-space:nowrap;height:${n3(TAB_PX * 1.65)}px;padding:0 20px 0 16px;box-sizing:border-box;`
      + `background:var(${logo ? "--surface" : "--ink"});color:var(${logo ? "--on-surface" : "--surface"});box-shadow:var(--shadow-hard)`, "fs-sticker-tab");
    if (logo) {
      const mark = logoMark(logo, TAB_PX * 1.65 * 0.62);
      tab.append(mark.el);
      if (mark.tl) place(tl, mark.tl, 0);
    }
    if (o.tab.who) {
      const w = htmlEl("span", `font:var(--fw-display) ${TAB_PX}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-sticker-who");
      ctx.text.th(w, o.tab.who);
      tab.append(w);
    }
    if (o.tab.note) {
      const nt = htmlEl("span", `font:600 ${TAB_NOTE_PX}px/var(--lh-th) var(--font-body);opacity:0.8`, "fs-sticker-note");
      ctx.text.th(nt, o.tab.note);
      tab.append(nt);
    }
    body.append(tab);
  }

  const strips: HTMLDivElement[] = [];
  if (kind === "stamp") {
    const stamp = htmlEl("div", `display:flex;flex-direction:column;padding:${STAMP_PAD}px ${n3(size * 0.32)}px;background:var(--stamp-bg);`
      + "border:calc(var(--line) * 2) solid var(--accent);color:var(--accent);box-shadow:var(--shadow-hard)", "fs-sticker-stamp");
    if (o.kicker) {
      const k = htmlEl("div", `white-space:nowrap;font:600 ${KICK_PX}px/var(--lh-th) var(--font-body);color:var(--ink)`, "fs-sticker-kicker");
      ctx.text.th(k, o.kicker);
      stamp.append(k);
    }
    for (const l of lines) {
      const s = htmlEl("div", `white-space:nowrap;font:var(--fw-display) ${n3(lineSize(l, size))}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-sticker-line");
      fill(s, l, "--accent");
      stamp.append(s);
    }
    body.append(stamp);
    strips.push(stamp);
  } else {
    const ink = kind === "ink";
    for (const l of lines) {
      const s = htmlEl("div", `white-space:nowrap;padding:${STRIP_PAD_Y / 2 - 1}px ${n3(lineSize(l, size) * 0.3)}px ${STRIP_PAD_Y / 2 + 1}px;`
        + `background:var(${ink ? "--ink" : "--surface"});box-shadow:var(--shadow-hard);`
        + `font:var(--fw-display) ${n3(lineSize(l, size))}px/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-sticker-strip");
      fill(s, l, ink ? "--surface" : "--on-surface");
      body.append(s);
      strips.push(s);
    }
  }
  el.append(body);

  // Landing. Paper/ink: the strips slap down (scale 1.12 -> 1 with a short settle), one after another. Stamp: from
  // 1.4x like the channel's other stamps.
  gsap.set(el, { autoAlpha: 1 });
  if (tab) {
    gsap.set(tab, { autoAlpha: 0, y: 14 });
    tl.to(tab, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, o.tabAt ?? o.at - 0.15);
  }
  strips.forEach((s, i) => {
    const a = o.at + i * 0.12;
    if (kind === "stamp") {
      gsap.set(s, { autoAlpha: 0, scale: 1.4, transformOrigin: "0% 50%" });
      tl.to(s, { autoAlpha: 1, scale: 1, duration: 0.16, ease: "power4.in" }, a);
      tl.to(s, { scale: 0.97, duration: 0.06, ease: "power1.out" }, a + 0.16);
      tl.to(s, { scale: 1, duration: 0.2, ease: EASE.pop }, a + 0.22);
    } else {
      gsap.set(s, { autoAlpha: 0, scale: 1.12, transformOrigin: "10% 50%" });
      tl.to(s, { autoAlpha: 1, duration: 0.1, ease: "none" }, a);
      tl.to(s, { scale: 1, duration: 0.32, ease: "back.out(2)" }, a);
    }
  });
  if (o.exit) {
    if (o.exit.kind === "cut") tl.set(el, { autoAlpha: 0 }, o.exit.at);
    else tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  }
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}
