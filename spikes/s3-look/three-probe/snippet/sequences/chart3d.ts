// Route (a) paste-ready snippet (three-probe/REPORT.md). Three.js layer, seek-safe: one GSAP tween drives `drive.t`,
// its setter sets every object from t and calls renderer.render(). Transparent canvas over a DOM ground.
// Paths are valid from s3-look/<x>/<y>/sequences/ (e.g. looks/c/sequences/): core is 7 levels up, and three is
// taken from the probe's local install (three@0.187.0, MIT) so looks/c needs no install of its own.
import {
  BoxGeometry, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer,
} from "../../../three-probe/node_modules/three/build/three.module.js";
import type { SequenceCtx } from "../../../../../../../core/src/runtime/index.ts";

export const texts: string[] = [];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const c = (n: string) => { const v = ctx.cues[n]; if (v === undefined) throw new Error(`missing cue ${n}`); return v; };
  const doc = root.ownerDocument;
  const { w: W, h: H } = ctx.size;
  // DOM ground under the canvas (stands in for look C's flat ground/UI; shows that the canvas is transparent)
  const ground = doc.createElement("div");
  ground.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;` +
    "background:linear-gradient(180deg,#0b0f18 0%,#16233d 55%,#0b0f18 100%)";
  root.append(ground);
  const canvas = doc.createElement("canvas");
  canvas.width = W; canvas.height = H;
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  root.append(canvas); // world layer (camera moves it); use root.parentElement for a screen-space layer
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch (e) {
    throw new Error(`3D layer: WebGL unavailable (render WITHOUT --browser-gpu): ${e instanceof Error ? e.message : String(e)}`);
  }
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0); // transparent: the DOM ground shows through

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, W / H, 0.1, 100);
  camera.position.set(0, 4.5, 16); camera.lookAt(0, 2.2, 0);
  scene.add(new HemisphereLight(0xbfd4ff, 0x0b0f18, 0.7));
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(5, 9, 7); scene.add(key);
  const geo = new BoxGeometry(0.7, 1, 0.7); geo.translate(0, 0.5, 0); // base at y=0: scale.y = height
  const heights = [0.9, 1.3, 1.9, 2.8, 4.0]; // sample numbers
  const cols = heights.map((_, i) => {
    const m = new Mesh(geo, new MeshStandardMaterial({ color: i === 4 ? 0xffb020 : 0x3aa0ff, roughness: 0.45, metalness: 0.15 }));
    m.position.x = (i - 2) * 0.95; scene.add(m); return m;
  });

  const t0 = c("chart"); // the cue the columns rise on
  const out3 = (p: number) => 1 - (1 - Math.min(1, Math.max(0, p))) ** 3;
  const draw = (t: number) => { // EVERYTHING from t, nothing carried over from earlier calls
    cols.forEach((m, i) => { m.scale.y = Math.max(0.001, heights[i]! * out3((t - t0 - 0.28 * i) / 0.9)); });
    scene.rotation.y = -0.5 + 0.85 * Math.min(1, t / ctx.duration);
    renderer.render(scene, camera);
  };
  let cur = 0;
  const drive = { get t() { return cur; }, set t(v: number) { cur = v; draw(v); } };
  draw(0);
  const tl = ctx.gsap.timeline({ paused: true });
  tl.fromTo(drive, { t: 0 }, { t: ctx.duration, duration: ctx.duration, ease: "none" }, 0);
  return tl;
}
