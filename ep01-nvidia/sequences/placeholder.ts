// Placeholder world for any sequence not built yet: a flat ground. Lets the whole clip build, time and render
// (voice, captions, music, SFX) before the storyboard shots exist. Replaced per sequence by sequences/<id>.ts.
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export const texts: string[] = [];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const bg = document.createElement("div");
  bg.style.cssText = `position:absolute;inset:0;background:var(--ground, #1d232b)`;
  (root.parentElement ?? root).prepend(bg);
  const tl = ctx.gsap.timeline({ paused: true });
  tl.to({}, { duration: ctx.duration }, 0);
  return tl;
}
