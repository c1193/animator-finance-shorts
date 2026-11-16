// endCard(): the clip's last frame (spec §4 signature, §5.2 disclaimer). A full-frame --ground sheet wipes up over
// whatever is behind it (footage, cards), then: the as-of stamp (asOfStamp, same landing as the opening one) with an
// optional note under it (e.g. which close the prices are), a rule, the disclaimer in the display face, and the
// pointer to the sources. Everything sits inside the safe area (STYLE §3, R19); the sheet itself is full-bleed (a background).
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { asOfStamp } from "./as-of.ts";

export interface EndCardOpts {
  /** Content column: top-left corner and width (world px). */
  x: number;
  y: number;
  w: number;
  /** The sheet starts wiping in; content lands from at + 0.35. */
  at: number;
  /** asOfText(...) (in texts), and an optional note line under it (in texts). */
  stamp: string;
  stampNote?: string;
  /** e.g. "ไม่ใช่คำแนะนำการลงทุน" and "แหล่งข้อมูลทั้งหมดอยู่ใน description" (both in texts). */
  disclaimer: string;
  sources: string;
  /** Lines the disclaimer wraps to at w (sets the sources line's top; default 2). */
  disclaimerLines?: number;
  duration: number;
}

/** Every string the card renders (besides the stamp text, which is in BASE_TEXTS). */
export function endCardTexts(o: Pick<EndCardOpts, "stampNote" | "disclaimer" | "sources">): string[] {
  return [...(o.stampNote ? [o.stampNote] : []), o.disclaimer, o.sources];
}

export function endCard(ctx: Pick<SequenceCtx, "text" | "size">, o: EndCardOpts): Part<HTMLDivElement> {
  const { w: W, h: H } = ctx.size;
  const el = htmlEl("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px`, "fs-endcard");
  const sheet = htmlEl("div", `position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:var(--ground)`, "fs-endcard-sheet");
  el.append(sheet);
  const tl = tl0();
  const wipe = channel(0, (p) => { sheet.style.clipPath = `inset(${n3((1 - p) * 100)}% 0 0 0)`; });
  tl.to(wipe, { v: 1, duration: 0.55, ease: EASE.roll }, o.at);

  const a = o.at + 0.35;
  const stamp = asOfStamp(ctx, o.stamp, { x: o.x, y: o.y, enter: { at: a, kind: "stamp" }, duration: o.duration });
  el.append(stamp.el);
  tl.add(stamp.tl.paused(false), 0);

  let y = o.y + 62;
  const parts: { e: HTMLElement; at: number }[] = [];
  if (o.stampNote) {
    const n = htmlEl("div", `position:absolute;left:${n3(o.x + 4)}px;top:${n3(y)}px;white-space:nowrap;color:var(--ink-soft);`
      + "font:600 var(--fs-axis)/var(--lh-th) var(--font-body)", "fs-endcard-note");
    ctx.text.th(n, o.stampNote);
    el.append(n);
    parts.push({ e: n, at: a + 0.3 });
    y += 52;
  }
  const rule = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(y + 18)}px;width:${n3(o.w)}px;height:var(--line);background:var(--ink);transform-origin:0 50%`, "fs-endcard-rule");
  el.append(rule);
  gsap.set(rule, { scaleX: 0 });
  tl.to(rule, { scaleX: 1, duration: BEAT.enter + 0.1, ease: EASE.enter }, a + 0.35);
  y += 40;
  // The disclaimer is the card's headline: --fs-headline, wrapping by words inside w (`disclaimerLines` sets the lines it takes).
  const d = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(y)}px;width:${n3(o.w)}px;color:var(--ink);`
    + "font:var(--fw-display) var(--fs-headline)/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-endcard-disclaimer");
  ctx.text.th(d, o.disclaimer, { maxWidth: o.w });
  el.append(d);
  parts.push({ e: d, at: a + 0.45 });
  y += (o.disclaimerLines ?? 2) * 129 + 12;
  const s = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(y)}px;width:${n3(o.w)}px;color:var(--ink);`
    + "font:600 var(--fs-card-body)/var(--lh-th) var(--font-body)", "fs-endcard-sources");
  ctx.text.th(s, o.sources, { maxWidth: o.w });
  el.append(s);
  parts.push({ e: s, at: a + 0.6 });
  for (const p of parts) {
    gsap.set(p.e, { autoAlpha: 0, y: 14 });
    tl.to(p.e, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, p.at);
  }
  padTo(tl, o.duration);
  preroll(tl);
  return { el, tl };
}
