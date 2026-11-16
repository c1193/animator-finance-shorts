// Route A: HyperFrames-native <video>.
//   a1: the clip is a static <video data-start ...> in index.html, a root child (screen space). The harness
//       patches it into the built index.html; this module only runs the camera and the still.
//   a2: this module creates the <video data-start ...> inside the camera-moved world (1.5x push).
// Note the contract tension: sequences "never touch HyperFrames APIs", yet a2 writes HF's data-* timing attributes,
// and data-start must be a COMPOSITION time (ctx has no absolute sequence start; the spike's one sequence starts at 0).
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";
import { DUR, MS, T0, params, scaffold } from "../common.ts";

export const texts: string[] = [];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const tl = ctx.gsap.timeline({ paused: true });
  tl.to({}, { duration: ctx.duration }, 0);
  const p = params(ctx);
  if (p.route === "a2") {
    const { w, h } = ctx.size;
    const v = document.createElement("video");
    v.id = "clipA2";
    v.className = "clip";
    v.src = p.src!;
    v.muted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.preload = "auto";
    v.dataset.start = String(p.t0 ?? T0);
    v.dataset.duration = String(p.dur ?? DUR);
    v.dataset.mediaStart = String(p.ms ?? MS);
    v.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;object-fit:contain`;
    root.append(v);
  }
  scaffold(root, ctx, tl, undefined, p.still !== false);
  return tl;
}
