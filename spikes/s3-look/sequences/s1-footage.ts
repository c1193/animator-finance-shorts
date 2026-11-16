// Shot 1: Jensen at GTC Berlin (register fx-01) with the as-of stamp, a hook headline and the picture credit.
// FOOTAGE-PLACEHOLDER: a still pulled from fx-01 at file t = 21.2 s with a slow push. Swap for the S1 clip route
// (spikes/s1-footage/REPORT.md) when it lands; the frame, push and overlays stay.
import { place, preroll } from "../../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";
import { asOfStamp, footageFrame, headline, sourceChip } from "../../../channel/kit/index.ts";
import fxStill from "../assets/fx-01-21.2s.jpg";
import { FOOTAGE } from "../data.ts";
import { BASE_TEXTS, POS, STAMP_TEXT, setup } from "./common.ts";

export const texts = [...BASE_TEXTS, FOOTAGE.credit, FOOTAGE.headline];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { look, tl } = setup(root, ctx);
  const f = look.footage;
  const D = ctx.duration;

  const pic = footageFrame({
    src: fxStill, box: f.box, focus: FOOTAGE.focus, variant: f.variant, sill: f.sill,
    push: { at: 0, dur: D, from: f.push.from, to: f.push.to },
    enter: { at: 0, kind: f.enter }, duration: D,
  });
  const head = headline(ctx, FOOTAGE.headline, { x: POS.stamp.x, y: f.headline.y, w: f.headline.w, plate: f.headline.plate, enter: { at: 0.45 }, duration: D });
  const stamp = asOfStamp(ctx, STAMP_TEXT, { ...POS.stamp, enter: { at: 0.25, kind: look.stamp }, duration: D });
  const chip = sourceChip(ctx, FOOTAGE.credit, { ...POS.chip, kind: "media", enter: { at: 0.9 }, duration: D });

  for (const p of [pic, head, stamp, chip]) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
