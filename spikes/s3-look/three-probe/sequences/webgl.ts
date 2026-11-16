// S3 step 4 route (a): Three.js / WebGL inside an anim sequence. 5 extruded columns rise, the group turns.
// Seek-safe: ONE GSAP tween drives `drive.t` (0..duration, ease none); its setter computes the whole scene from t
// and calls renderer.render(). No rAF, no clock, no setAnimationLoop. preserveDrawingBuffer so screenshots see it.
// Self-reporting: the GL renderer string (or the WebGL error) is written into the frame; on error a 2D-canvas
// fallback draws the same columns. A DOM twin (number + bar) is driven by the same t, to check canvas == timeline.
import {
  BoxGeometry, Color, DirectionalLight, GridHelper, Group, HemisphereLight, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, WebGLRenderer,
} from "three";
import type { SequenceCtx } from "../../../../../../core/src/runtime/index.ts";

export const texts: string[] = [];

const H = [0.9, 1.3, 1.9, 2.8, 4.0]; // sample heights (not data)
const RISE = { first: 0.3, stagger: 0.28, dur: 0.9 };
const out3 = (p: number) => 1 - (1 - p) ** 3; // power3.out
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const heightAt = (i: number, t: number) => H[i]! * out3(clamp01((t - RISE.first - RISE.stagger * i) / RISE.dur));
const turnAt = (t: number, d: number) => { const p = clamp01(t / d); return -0.5 + 0.85 * (p * p * (3 - 2 * p)); }; // smoothstep

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const doc = root.ownerDocument;
  const { w: W, h: HH } = ctx.size;
  const el = (tag: string, css: string) => { const e = doc.createElement(tag); e.style.cssText = css; root.append(e); return e; };
  el("div", `position:absolute;left:0;top:0;width:${W}px;height:${HH}px;background:#0b0f18`);
  const canvas = el("canvas", `position:absolute;left:0;top:0;width:${W}px;height:${HH}px`) as HTMLCanvasElement;
  canvas.width = W;
  canvas.height = HH;
  const info = el("div", "position:absolute;left:40px;top:120px;width:1000px;color:#8fa3c7;font-family:var(--font-body);" +
    "font-size:22px;line-height:var(--lh-th);overflow-wrap:anywhere");
  const twin = el("div", "position:absolute;left:40px;top:220px;width:600px;color:#e8eefc;font-family:var(--font-body);" +
    "font-size:40px;line-height:var(--lh-th);font-variant-numeric:tabular-nums");
  const twinBar = el("div", "position:absolute;left:40px;top:280px;height:16px;width:0;background:#ffb020");

  let draw3d: ((t: number) => void) | undefined;
  try {
    const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.setSize(W, HH, false);
    renderer.setClearColor(new Color("#0b0f18"));
    const gl = renderer.getContext();
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const glName = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    info.textContent = `${renderer.capabilities.isWebGL2 ? "WebGL2" : "WebGL1"} | ${glName}`;
    (doc.defaultView as unknown as { __probe?: unknown }).__probe = { route: "webgl", glName };

    const scene = new Scene();
    const camera = new PerspectiveCamera(32, W / HH, 0.1, 100);
    camera.position.set(0, 4.5, 16);
    camera.lookAt(0, 2.2, 0);
    scene.add(new HemisphereLight(0xbfd4ff, 0x0b0f18, 0.7));
    const key = new DirectionalLight(0xffffff, 2.2);
    key.position.set(5, 9, 7);
    const rim = new DirectionalLight(0x6aa8ff, 0.8);
    rim.position.set(-6, 4, -5);
    scene.add(key, rim);
    const group = new Group();
    scene.add(group);
    const grid = new GridHelper(8, 16, 0x2a3550, 0x1a2236);
    group.add(grid);
    const geo = new BoxGeometry(0.7, 1, 0.7);
    geo.translate(0, 0.5, 0); // base at y = 0, so scale.y is the height
    const cols = H.map((_, i) => {
      const m = new Mesh(geo, new MeshStandardMaterial({ color: i === H.length - 1 ? 0xffb020 : 0x3aa0ff, roughness: 0.45, metalness: 0.15 }));
      m.position.x = (i - (H.length - 1) / 2) * 0.95;
      group.add(m);
      return m;
    });
    draw3d = (t) => {
      cols.forEach((m, i) => { m.scale.y = Math.max(0.001, heightAt(i, t)); });
      group.rotation.y = turnAt(t, ctx.duration);
      renderer.render(scene, camera);
    };
  } catch (e) {
    // WebGL unavailable: same columns on a 2D canvas (fresh canvas: the failed one may hold no usable context)
    const c2 = doc.createElement("canvas");
    c2.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${HH}px`;
    canvas.replaceWith(c2); // same stacking slot: under the info and twin text
    c2.width = W;
    c2.height = HH;
    const g = c2.getContext("2d")!;
    info.textContent = `WebGL unavailable: ${e instanceof Error ? e.message : String(e)} | 2D canvas fallback`;
    draw3d = (t) => {
      g.fillStyle = "#0b0f18";
      g.fillRect(0, 0, W, HH);
      H.forEach((_, i) => {
        const h = heightAt(i, t) * 160, x = W / 2 + (i - 2) * 150 - 55, base = 1250;
        g.fillStyle = i === H.length - 1 ? "#f2a51a" : "#2f8de4";
        g.fillRect(x, base - h, 110, h);
      });
    };
  }

  const draw = (t: number) => {
    draw3d!(t);
    const h5 = heightAt(H.length - 1, t);
    twin.textContent = `t=${t.toFixed(3)} h5=${h5.toFixed(3)}`;
    twinBar.style.width = `${Math.round((h5 / H[H.length - 1]!) * 600)}px`;
  };
  let cur = 0;
  const drive = { get t() { return cur; }, set t(v: number) { cur = v; draw(v); } };
  draw(0);
  const tl = ctx.gsap.timeline({ paused: true });
  tl.fromTo(drive, { t: 0 }, { t: ctx.duration, duration: ctx.duration, ease: "none" }, 0);
  return tl;
}
