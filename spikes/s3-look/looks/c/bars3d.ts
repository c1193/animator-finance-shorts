// Look C bar marks: lit Three.js boxes for barChart() (channel kit BarRenderer). Route (a) of the 3D probe
// (three-probe/REPORT.md): default GPU mode = SwiftShader WebGL2; never render with --browser-gpu.
// Seek-safe: barChart's single driver calls draw(progress, t) every frame; the camera pose, every bar and the
// render are computed from (progress, t) only. Labels stay DOM: project() maps the chart's world points through
// the same camera, so Thai text still goes through ctx.text.th and the audit still sees it.
// Kept out of channel/kit on purpose: `three` is a spike-local install (three-probe/node_modules, three@0.187.0, MIT).
import {
  BoxGeometry, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from "../../three-probe/node_modules/three/build/three.module.js";
import type { BarRenderer } from "../../../../channel/kit/index.ts";

const DEG = Math.PI / 180;
/** Bar depth (px) and the camera drift over the chart's duration: yaw (around the vertical), pitch (from above). */
const DEPTH = 96;
const YAW: [number, number] = [-21, -9];
const PITCH: [number, number] = [15, 10];
const FOV = 22;

export const bars3d: BarRenderer = (bars, frame) => {
  const doc = document;
  const { w: W, h: H } = frame.size;
  const canvas = doc.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  canvas.className = "fs-bars-3d";
  canvas.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch (e) {
    throw new Error(`bars3d: WebGL unavailable (render WITHOUT --browser-gpu): ${e instanceof Error ? e.message : String(e)}`);
  }
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);

  // Token colours, read once from <html> (applyChannel ran before the chart mounted). Not a layout measurement.
  const cs = getComputedStyle(doc.documentElement);
  const tok = (n: string) => {
    const v = cs.getPropertyValue(n).trim();
    if (!/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`bars3d: token ${n} must be a #rrggbb literal, got ${JSON.stringify(v)}`);
    return new Color(v);
  };
  const ground = tok("--ground");
  const rule = tok("--rule");

  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, ground, 1.25));
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(-0.55, 1, 0.7);
  scene.add(key);

  // World px (x right, y down) -> three (x right, y up), origin at the frame centre.
  const X = (x: number) => x - W / 2;
  const Y = (y: number) => H / 2 - y;
  const pos = new BoxGeometry(1, 1, 1); pos.translate(0.5, 0, -0.5); // x in [0,1], front face at z = 0
  const neg = new BoxGeometry(1, 1, 1); neg.translate(-0.5, 0, -0.5); // x in [-1,0]
  const meshes = bars.map((b) => {
    const c = tok(`--${b.dir}`);
    if (!b.hero) c.lerp(ground, frame.mute);
    // A little emissive keeps the front faces near their token colour under the lights.
    const m = new Mesh(b.len < 0 ? neg : pos, new MeshStandardMaterial({ color: c, emissive: c.clone().multiplyScalar(0.28), roughness: 0.55, metalness: 0.05 }));
    m.position.set(X(b.zeroX), Y(b.yc), 0);
    m.scale.set(0.001, b.thick, DEPTH);
    scene.add(m);
    return m;
  });
  for (const r of frame.rows) {
    const z = new Mesh(new BoxGeometry(3, r.bottom - r.top + 16, DEPTH + 24), new MeshStandardMaterial({ color: rule, roughness: 0.9 }));
    z.position.set(X(frame.zeroX), Y((r.top + r.bottom) / 2), -DEPTH / 2);
    scene.add(z);
  }

  // Camera orbits the chart centre; setViewOffset keeps that centre where the 2D layout put it, so at yaw = pitch = 0
  // the z = 0 plane maps 1:1 onto the flat layout.
  const cx = frame.box.x + frame.box.w / 2;
  const cy = (frame.rows[0]!.top + frame.rows.at(-1)!.bottom) / 2;
  const pivot = new Vector3(X(cx), Y(cy), 0);
  const camera = new PerspectiveCamera(FOV, W / H, 10, 40000);
  const dist = H / 2 / Math.tan((FOV / 2) * DEG);
  camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  const pose = (t: number) => {
    const k = Math.min(1, Math.max(0, t / frame.duration));
    const s = k * k * (3 - 2 * k);
    const yaw = (YAW[0] + (YAW[1] - YAW[0]) * s) * DEG;
    const pitch = (PITCH[0] + (PITCH[1] - PITCH[0]) * s) * DEG;
    camera.position.set(
      pivot.x + dist * Math.sin(yaw) * Math.cos(pitch),
      pivot.y + dist * Math.sin(pitch),
      pivot.z + dist * Math.cos(yaw) * Math.cos(pitch),
    );
    camera.lookAt(pivot);
    camera.updateMatrixWorld();
  };
  const v = new Vector3();

  return {
    el: canvas,
    draw(progress, t) {
      pose(t);
      progress.forEach((p, i) => { meshes[i]!.scale.x = Math.max(0.001, Math.abs(bars[i]!.len) * p); });
      renderer.render(scene, camera);
    },
    project(p, t) {
      pose(t);
      v.set(X(p.x), Y(p.y), 0).project(camera);
      return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
    },
  };
};
