// Shared S1 sequence parts: the clip window, the camera script and the Ken Burns still.
// Times are sequence-relative; the spike has one sequence starting at 0, so they are also composition times.
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";
import still from "./src/still.png";

/** Clip window: starts at T0, shows media from MS, lasts DUR. */
export const T0 = 1.0;
export const MS = 0.5;
export const DUR = 12.5;
/** Still: visible from STILL_FROM; camera Ken Burns 1.0 -> KB_ZOOM between KB_FROM and KB_TO (linear). */
export const STILL_FROM = 14.0;
export const KB_FROM = 14.0;
export const KB_TO = 17.0;
export const KB_ZOOM = 1.15;
export const STILL_URL = still;

// SPIKE SHIM (stand-in for a P1 change in core/src/render/write.ts's generated entry): HyperFrames' own protocol for
// async timeline registration. While window.__hfTimelinesBuilding is true the HF runtime keeps __renderReady false;
// "hf-timelines-built" makes it re-check. Without it `hyperframes snapshot` captured the stage before mount whenever
// registration took longer than HF's own init (route B's preload). Set at bundle evaluation, cleared in mount on the
// next macrotask, i.e. after the entry has registered window.__timelines["root"].
type HfWin = { __hfTimelinesBuilding?: boolean; __hf?: { buildReady?: Record<string, Promise<void>> } };
/** Which HF readiness hook the shim uses: "flag" (__hfTimelinesBuilding + hf-timelines-built, runtime internal) or
 *  "buildReady" (window.__hf.buildReady[key], documented in HF's runtimes.md / path-tracing.md). */
const SHIM: "flag" | "buildReady" = (globalThis as { __S1_SHIM?: "flag" | "buildReady" }).__S1_SHIM ?? "buildReady";
let releaseBuild: () => void = () => undefined;
if (typeof window !== "undefined") {
  const w = window as unknown as HfWin;
  if (SHIM === "flag") {
    w.__hfTimelinesBuilding = true;
    releaseBuild = () => {
      w.__hfTimelinesBuilding = false;
      window.dispatchEvent(new Event("hf-timelines-built"));
    };
  } else {
    w.__hf = w.__hf ?? {};
    w.__hf.buildReady = w.__hf.buildReady ?? {};
    w.__hf.buildReady.animtool = new Promise<void>((r) => { releaseBuild = r; });
  }
}
function releaseHfBuilding(): void {
  setTimeout(() => releaseBuild(), 0);
}

export interface Params {
  route: string; src?: string; srcFps?: number; space?: string; audio?: string;
  /** clip window overrides (steps 7-8) and whether the Ken Burns still part runs */
  t0?: number; ms?: number; dur?: number; still?: boolean;
}

export function params(ctx: SequenceCtx): Params {
  return (ctx.beats[0]?.params ?? {}) as unknown as Params;
}

type TL = ReturnType<SequenceCtx["gsap"]["timeline"]>;

/**
 * Camera: push 1.0 -> 1.5 on the frame centre (3..6 s, power2.inOut), back to 1.0 (13.5..13.9 s),
 * then the Ken Burns 1.0 -> 1.15 (14..17 s, linear). The still sits in the world, full frame.
 * `onTime` gets the sequence time through a tweened setter (pure function of time, no onUpdate).
 */
export function scaffold(root: HTMLElement, ctx: SequenceCtx, tl: TL, onTime?: (t: number) => void, withStill = true): void {
  const { w, h } = ctx.size;
  const img = document.createElement("img");
  img.src = still;
  img.decoding = "sync";
  img.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;visibility:hidden`;
  root.append(img);

  ctx.camera.set({ x: w / 2, y: h / 2, zoom: 1 });
  ctx.camera.to(tl, 3.0, { x: w / 2, y: h / 2, zoom: 1.5 }, 3.0);
  if (withStill) {
    ctx.camera.to(tl, 13.5, { x: w / 2, y: h / 2, zoom: 1.0 }, 0.4);
    ctx.camera.to(tl, KB_FROM, { x: w / 2, y: h / 2, zoom: KB_ZOOM }, KB_TO - KB_FROM, "none");
  }

  const apply = (t: number) => {
    img.style.visibility = withStill && t >= STILL_FROM ? "visible" : "hidden";
    onTime?.(t);
  };
  let now = 0;
  const clock = { get t() { return now; }, set t(v: number) { now = v; apply(v); } };
  tl.fromTo(clock, { t: 0 }, { t: ctx.duration, duration: ctx.duration, ease: "none", immediateRender: false }, 0);
  apply(0);
  releaseHfBuilding();
}
