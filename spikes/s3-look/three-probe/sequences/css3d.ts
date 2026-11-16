// S3 step 4 route (c): the same 5 columns as real CSS 3D boxes (perspective + preserve-3d), driven by GSAP tweens.
// Seek-safe: only GSAP tweens on transforms (scaleY per column, rotationY on the scene). Flat shading per face
// (no lights, no blur, no shadows). Fades go on an OUTER wrapper: opacity/overflow/clip-path/filter on a
// preserve-3d element flattens it. A DOM twin (number + bar) shows the expected height from t, as in route (a).
import type { SequenceCtx } from "../../../../../../core/src/runtime/index.ts";

export const texts: string[] = [];

const H = [0.9, 1.3, 1.9, 2.8, 4.0]; // sample heights (not data)
const RISE = { first: 0.3, stagger: 0.28, dur: 0.9 };
const PX = 160, COL_W = 110, COL_D = 110, GAP = 150, BASE_Y = 1250;
const BLUE = { front: "#2f8de4", side: "#1f5f9e", top: "#6fb8ff" };
const HOT = { front: "#f2a51a", side: "#a8700f", top: "#ffd27a" };

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const doc = root.ownerDocument;
  const { w: W, h: HH } = ctx.size;
  const div = (css: string, parent: HTMLElement) => { const e = doc.createElement("div"); e.style.cssText = css; parent.append(e); return e; };
  div(`position:absolute;left:0;top:0;width:${W}px;height:${HH}px;background:#0b0f18`, root);

  // wrapper (fades) > stage (perspective) > scene (preserve-3d, turns) > col (preserve-3d, x) > box (preserve-3d, scaleY) > faces
  const wrap = div(`position:absolute;left:0;top:0;width:${W}px;height:${HH}px`, root);
  const stage = div(`position:absolute;left:0;top:0;width:${W}px;height:${HH}px;perspective:2200px;perspective-origin:50% 40%`, wrap);
  const scene = div(`position:absolute;left:${W / 2}px;top:${BASE_Y}px;width:0;height:0;transform-style:preserve-3d`, stage);
  const grid = div(`position:absolute;left:-450px;top:-450px;width:900px;height:900px;transform-style:preserve-3d;` +
    `background:repeating-linear-gradient(0deg,#2a3550 0 2px,transparent 2px 56px),repeating-linear-gradient(90deg,#2a3550 0 2px,transparent 2px 56px)`, scene);
  ctx.gsap.set(grid, { rotationX: 90 });

  const tl = ctx.gsap.timeline({ paused: true });
  H.forEach((v, i) => {
    const c = i === H.length - 1 ? HOT : BLUE, h = v * PX;
    const col = div("position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d", scene);
    ctx.gsap.set(col, { x: (i - (H.length - 1) / 2) * GAP });
    const box = div(`position:absolute;left:${-COL_W / 2}px;top:${-h}px;width:${COL_W}px;height:${h}px;transform-style:preserve-3d`, col);
    ctx.gsap.set(box, { transformOrigin: "50% 100% 0", scaleY: 0.001 });
    const face = (css: string, bg: string) => div(`position:absolute;${css};background:${bg};backface-visibility:hidden`, box);
    face(`left:0;top:0;width:${COL_W}px;height:${h}px;transform:translateZ(${COL_D / 2}px)`, c.front);
    face(`left:0;top:0;width:${COL_W}px;height:${h}px;transform:rotateY(180deg) translateZ(${COL_D / 2}px)`, c.front);
    face(`left:${(COL_W - COL_D) / 2}px;top:0;width:${COL_D}px;height:${h}px;transform:rotateY(90deg) translateZ(${COL_W / 2}px)`, c.side);
    face(`left:${(COL_W - COL_D) / 2}px;top:0;width:${COL_D}px;height:${h}px;transform:rotateY(-90deg) translateZ(${COL_W / 2}px)`, c.side);
    face(`left:0;top:${(h - COL_D) / 2}px;width:${COL_W}px;height:${COL_D}px;transform:rotateX(90deg) translateZ(${h / 2}px)`, c.top);
    tl.fromTo(box, { scaleY: 0.001 }, { scaleY: 1, duration: RISE.dur, ease: "power3.out" }, RISE.first + RISE.stagger * i);
  });
  // same turn as route (a): -0.5 rad -> +0.35 rad, smoothstep ~ sine.inOut; looking slightly down
  ctx.gsap.set(scene, { rotationX: -16, rotationY: -28.6 });
  tl.fromTo(scene, { rotationY: -28.6 }, { rotationY: 20, duration: ctx.duration, ease: "sine.inOut" }, 0);
  tl.fromTo(wrap, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, 0);

  // DOM twin: expected h5 from t (same formula as route a), via a tweened setter
  const twin = div("position:absolute;left:40px;top:220px;width:600px;color:#e8eefc;font-family:var(--font-body);" +
    "font-size:40px;line-height:var(--lh-th);font-variant-numeric:tabular-nums", root);
  const twinBar = div("position:absolute;left:40px;top:280px;height:16px;width:0;background:#ffb020", root);
  const info = div("position:absolute;left:40px;top:120px;width:1000px;color:#8fa3c7;font-family:var(--font-body);font-size:22px;line-height:var(--lh-th)", root);
  info.textContent = "CSS 3D (perspective + preserve-3d), GSAP transforms";
  const last = H.length - 1;
  const draw = (t: number) => {
    const p = Math.min(1, Math.max(0, (t - RISE.first - RISE.stagger * last) / RISE.dur));
    const h5 = H[last]! * (1 - (1 - p) ** 3);
    twin.textContent = `t=${t.toFixed(3)} h5=${h5.toFixed(3)}`;
    twinBar.style.width = `${Math.round((h5 / H[last]!) * 600)}px`;
  };
  let cur = 0;
  const drive = { get t() { return cur; }, set t(v: number) { cur = v; draw(v); } };
  draw(0);
  tl.fromTo(drive, { t: 0 }, { t: ctx.duration, duration: ctx.duration, ease: "none" }, 0);
  return tl;
}
