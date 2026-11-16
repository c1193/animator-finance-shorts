// Shared plumbing for every ep01 sequence: the channel look (channel/look.ts), the ground, the main timeline, a cue
// reader that throws, the beat lookup, the R19 zones, and the media register (credits come from it, never typed).
import type { Timeline } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import { KIT_TEXTS, SAFE, ZONE, applyChannel, asOfText, ground, mediaCredit } from "../../channel/kit/index.ts";
import { channelLook, type ChannelLook } from "../../channel/look.ts";
import register from "../media/register.yaml";

/** Research snapshot (research/ledger.yaml asOf). Shown as the as-of stamp. */
export const AS_OF = "2026-11-16T03:06:00+07:00";
export const STAMP_TEXT = asOfText(AS_OF);
export const BASE_TEXTS = [...Object.values(KIT_TEXTS), STAMP_TEXT];

/**
 * Layout (R19, channel/kit/tokens.ts): TOP y 240..420, STAGE y 440..1290, CAPTION y 1308..1440 (engine captions
 * only). Text stays in x 70..1010 above y 840 and x 70..850 below it.
 */
export const POS = {
  stamp: { x: SAFE.left, y: SAFE.top + 14 },
  left: SAFE.left,
  /** Full width above the button column, and the width that may run below y 840. */
  colW: SAFE.right - SAFE.left,
  colWRail: SAFE.railRight - SAFE.left,
  zone: ZONE,
} as const;

interface RegisterRow { id: string; credit?: string }
const ROWS = register as RegisterRow[];

/** A register row's on-screen credit for a "ภาพ" chip (the chip prints "ภาพ" itself). Throws on an unknown id. */
export function credit(id: string): string {
  const r = ROWS.find((x) => x.id === id);
  if (!r?.credit) throw new Error(`register: no credit for ${id}`);
  return mediaCredit(r.credit);
}

export interface Shot {
  look: ChannelLook;
  tl: Timeline;
  /** Cue time (throws on a misspelt cue). */
  c(name: string): number;
  /** Beat window by id (throws on an unknown id). Times are sequence-relative. */
  beat(id: string): { start: number; end: number };
}

export function setup(root: HTMLElement, ctx: SequenceCtx): Shot {
  const look = channelLook;
  applyChannel(root.ownerDocument, look.tokens, look.layout);
  ground(root, ctx.size);
  const tl = ctx.gsap.timeline({ paused: true });
  tl.to({}, { duration: ctx.duration }, 0);
  const c = (n: string) => {
    const v = ctx.cues[n];
    if (v === undefined) throw new Error(`missing cue ${n}`);
    return v;
  };
  const beat = (id: string) => {
    const b = ctx.beats.find((x) => x.id === id || x.id.startsWith(`${id}-`));
    if (!b) throw new Error(`missing beat ${id}`);
    return { start: b.start, end: b.end };
  };
  return { look, tl, c, beat };
}
