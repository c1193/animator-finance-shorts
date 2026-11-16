// Route B: ffmpeg frames. The harness extracts the clip window at the composition fps (JPEG q2) into
// <build>/media/<dir>/f00001.jpg... and writes <build>/media/manifest.json { clips: { <dir>: count }, still: true }.
// Every frame is fetched and decode()d BEFORE the timeline registers, then drawn to one canvas by a tweened
// setter (pure function of time, no onUpdate/call()).
//
// SPIKE SHIM (stand-in for a P1 core hook): the sequence contract has no async step and startComposition awaits
// only fonts, so this module gates `document.fonts.load` on the preload. The runtime's fontsLoaded() awaits it,
// so mount and registration (HF render, snapshot and the anim check page alike) wait for every frame.
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";
import { DUR, MS, STILL_URL, T0, params, scaffold } from "../common.ts";

export const texts: string[] = [];

type Manifest = { clips: Record<string, number>; still?: boolean };
const frames = new Map<string, HTMLImageElement[]>();
const timing: { preloadMs?: number; frames?: number } = {};

async function preload(): Promise<void> {
  const t0 = performance.now();
  const res = await fetch("media/manifest.json");
  if (!res.ok) throw new Error(`route-b: media/manifest.json ${res.status}`);
  const m = (await res.json()) as Manifest;
  const urls: string[] = [];
  for (const [dir, n] of Object.entries(m.clips)) {
    const list: HTMLImageElement[] = [];
    for (let i = 1; i <= n; i++) {
      const img = new Image();
      img.decoding = "sync";
      img.src = `media/${dir}/f${String(i).padStart(5, "0")}.jpg`;
      list.push(img);
      urls.push(img.src);
    }
    frames.set(dir, list);
  }
  const all = [...frames.values()].flat();
  if (m.still) {
    const s = new Image();
    s.src = STILL_URL;
    all.push(s);
  }
  // 8 decodes in flight
  let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < all.length) {
      const img = all[next++]!;
      await img.decode();
    }
  }));
  timing.preloadMs = Math.round(performance.now() - t0);
  timing.frames = all.length;
  (window as unknown as { __s1?: unknown }).__s1 = timing;
}

if (typeof document !== "undefined" && document.fonts && typeof document.fonts.load === "function") {
  const gate = preload();
  gate.catch(() => undefined);
  const fonts = document.fonts;
  const orig = fonts.load.bind(fonts);
  fonts.load = ((font: string, text?: string) => gate.then(() => orig(font, text))) as typeof fonts.load;
}

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const tl = ctx.gsap.timeline({ paused: true });
  tl.to({}, { duration: ctx.duration }, 0);
  const p = params(ctx);
  const list = frames.get(p.src!);
  if (!list || list.length === 0) throw new Error(`route-b: no preloaded frames for ${p.src}`);
  const { w, h } = ctx.size;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;visibility:hidden`;
  const g = canvas.getContext("2d")!;
  // screen space: the sequence's clipped root (parent of the world); world: under the camera.
  (p.space === "screen" ? root.parentElement! : root).append(canvas);
  // Step 6 (i): HF-native soundbite audio, created at runtime (the only way a sequence can add one).
  const audioSrc = (p as { audio?: string }).audio;
  if (audioSrc) {
    const a = document.createElement("audio");
    a.id = "biteRuntime";
    a.className = "clip";
    a.src = audioSrc;
    a.dataset.start = String(p.t0 ?? T0);
    a.dataset.duration = String(p.dur ?? DUR);
    a.dataset.mediaStart = String(p.ms ?? MS);
    a.dataset.volume = "1";
    a.dataset.hasAudio = "true";
    root.append(a);
  }
  const fps = 30; // frames were extracted at the composition fps
  const c0 = p.t0 ?? T0;
  const cd = p.dur ?? DUR;
  let drawn = -1;
  scaffold(root, ctx, tl, (t) => {
    const on = t >= c0 && t < c0 + cd - 1e-9;
    canvas.style.visibility = on ? "visible" : "hidden";
    if (!on) return;
    // +1e-3 frame: GSAP rounds times to 1e-7 s, so (t - t0) * fps can land just under an integer (seen: 1/3 of frames late)
    const k = Math.min(list.length - 1, Math.max(0, Math.floor((t - c0) * fps + 1e-3)));
    if (k !== drawn) {
      g.drawImage(list[k]!, 0, 0, w, h);
      drawn = k;
    }
  }, p.still !== false);
  return tl;
}
