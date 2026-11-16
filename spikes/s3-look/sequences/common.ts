// Shared plumbing for the three S3 shots: pick the look, apply it, the ground, the main timeline, the cue reader,
// and the channel's fixed signature positions (as-of stamp top-left, source chip on the baseline above captions).
import type { Timeline } from "../../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";
import { KIT_TEXTS, SAFE, applyChannel, asOfText, ground } from "../../../channel/kit/index.ts";
import { AS_OF } from "../data.ts";
import { lookOf, type Look } from "../looks/index.ts";

export const STAMP_TEXT = asOfText(AS_OF);
export const BASE_TEXTS = [...Object.values(KIT_TEXTS), STAMP_TEXT];

/** Signature positions (world px = screen px: these shots never move the camera). */
export const POS = {
  stamp: { x: SAFE.left, y: SAFE.top + 18 }, // + room for a --stamp-rotate tilt (B: 2.5 deg over ~370 px)
  /** Chip bottom edge: 16 px above a 2-line caption plate. */
  chip: { x: SAFE.left, y: SAFE.captionTop2 - 16 },
  /** Text column: full width above the rail, narrow below it. */
  colW: SAFE.right - SAFE.left,
  colWRail: SAFE.railRight - SAFE.left,
} as const;

export interface Shot {
  look: Look;
  tl: Timeline;
  c(name: string): number;
}

export function setup(root: HTMLElement, ctx: SequenceCtx): Shot {
  const look = lookOf(ctx);
  applyChannel(root.ownerDocument, look.tokens, look.layout);
  ground(root, ctx.size);
  const tl = ctx.gsap.timeline({ paused: true });
  tl.to({}, { duration: ctx.duration }, 0);
  const c = (n: string) => {
    const v = ctx.cues[n];
    if (v === undefined) throw new Error(`missing cue ${n}`);
    return v;
  };
  return { look, tl, c };
}
