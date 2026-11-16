# S3 step 4: 3D probe (2026-11-16)

**Question:** can look C have a real 3D element under HyperFrames in WSL, and at what render cost?

**Answer:** yes. Three.js WebGL works in the **default** GPU mode, which uses SwiftShader software WebGL2. It draws correctly in the HyperFrames render and in the `anim check` stills, and three runs gave bit-identical frames.
- `--browser-gpu` kills WebGL: the context cannot be created.
- CSS 3D works the same in both modes and costs about half as much per output second.
- Route (b), pre-rendered 3D, was not tried. Blender is not installed (`which blender`: not found), so that route would come in as footage through the S1 route.

## Setup

- **Anim sequences** (`video.yaml`, `voice.provider: fake`, 9:16 1080×1920, 30 fps, 4.00 s = 120 frames, captions on):
  - `sequences/webgl.ts`: route (a)
  - `sequences/css3d.ts`: route (c)
- **Same scene in both routes:** 5 columns rise on a stagger (power3.out), the group turns −0.5 → +0.35 rad, and there is a grid floor. The heights are sample numbers, not data.
- **Build:** `bun core/src/cli/anim.ts build|check …/three-probe/video.yaml --sequence <id> --out <scratch>`.
- **Render:** the pinned CLI is run directly in the build dir (`tools/render.sh`). It uses core's spawn env (`HYPERFRAMES_NO_TELEMETRY/NO_UPDATE_CHECK/NO_AUTO_INSTALL`, `DO_NOT_TRACK`) and runs `render -c index.html -f 30 -q looks` with auto workers, which resolved to 4. The second variant adds `--browser-gpu`.
- **Seek-safety:**
  - (a): one GSAP tween drives `drive.t` from 0 to the duration with `ease: none`. Its setter computes every object from `t` and calls `renderer.render()`. There is no rAF, no clock and no `setAnimationLoop`.
  - (c): only GSAP tweens on transforms (`scaleY` per box, `rotationY` on the scene, opacity on an outer wrapper).
  - HF captured with 4 workers interleaving frames, so the seek order was out of sequence.
- **Self-check in the frame:**
  - Route (a) writes the GL renderer string, or the WebGL error, at the top of the frame.
  - Both routes show a DOM twin (`t=… h5=…` plus a bar) driven by the same `t`.
  - "Frames OK" means frames at t = 0, 1.5 and 3.5 s were extracted with ffmpeg and looked at: the column heights match the twin and the expected rise. Sheets are in `out/frames/*-sheet.png`.
- **three:** `three@0.187.0` is installed **only here** (`package.json` pins the exact version, plus `bun.lock`).
  - Licence: **MIT** (`node_modules/three/LICENSE`, "Copyright © 2010-2026 three.js authors").
  - No TS types ship with it (`@types/three` is not installed). Bun bundles it fine; `tsc` would complain.
  - `git status` stayed clean after the install.

## Results

The **median of 3 runs** per row (`out/runs.tsv`). Output is 4.0 s.
- "HF s" is HyperFrames' own `rendered in`.
- "wall s" is the whole CLI process (startup, lint, GPU probe, render).
- "capture" is HF's capture-phase time over 120 frames with 4 workers.

| route | mode (flag) | job `browserGpuMode` | `parseGpuMode` | GL actually used | HF s | **HF s per output s** | wall s | wall s per output s | capture s per output s | capture ms/frame (4 workers) | HF calibration ms/frame (p95, 1 worker) | frames OK |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| (a) Three.js | default (auto) | auto | software | WebGL2, ANGLE Vulkan SwiftShader | 5.2 | **1.30** | 8.7 | 2.18 | 0.98 | 32.5 | 59 | **yes**: 3D correct at 0 / 1.5 / 3.5 s, matches the twin |
| (a) Three.js | `--browser-gpu` | hardware | software (*) | **none**: context creation fails, the 2D fallback drew | 2.7 | 0.68 | 6.3 | 1.56 | 0.45 | 15.0 | 27 | **no 3D**: the 2D fallback is correct at all 3 times |
| (c) CSS 3D | default (auto) | auto | software | n/a (compositor) | 3.1 | **0.78** | 6.9 | 1.73 | 0.53 | 17.5 | 40 | **yes** |
| (c) CSS 3D | `--browser-gpu` | hardware | software (*) | n/a | 3.2 | 0.80 | 7.1 | 1.77 | 0.55 | 18.3 | 40 | **yes**: identical look to default |

(*) See finding 1 below.

**Determinism:** three renders of each route in default mode gave identical decoded frames (`framemd5` of all 120 frames, one hash per route across runs).

**`anim check`:** exit 0 with 0 issues for both sequences, after the debug labels were given `line-height: var(--lh-th)`. The check page is a separate puppeteer browser, and its still for route (a) shows the same SwiftShader WebGL2 string and correct 3D (`out/frames/s01-webgl-check-at-1.780s.png`).

**Variance:**
- Route (a) default ranged from HF 3.1 s to 5.6 s over 5 renders (wall 6.1–9.1 s). The calibration estimate varied from 59 to 84 ms/frame.
- Another `hyperframes render` was running before 4 of the 12 timed runs (`render.sh` logs the `pgrep` count and the load average in `runs.tsv`). Those runs include both wall outliers (18.3 s and 16.6 s); HF's own time did not move.
- A 4 s clip is mostly startup. For longer clips, compare the capture column: full-frame 1080×1920 MSAA WebGL costs about **+0.45 s of capture per output second** over CSS 3D.

### The exact log lines

Default mode probe: the HF probe says no WebGL, yet the page gets SwiftShader WebGL2.
```
[hyperframes] browserGpuMode probe → software (WebGL unavailable)
[hyperframes] browserGpuMode probe → software (without WAYLAND_DISPLAY: WebGL renderer vendor="Google Inc. (Mesa)" renderer="ANGLE (Mesa, llvmpipe (LLVM 20.1.2 256 bits), OpenGL ES 3.2)")
page: WebGL2 | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)
```
Each frame also logs a harmless `GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels`.

`--browser-gpu`: WebGL is unavailable, and three throws. VENDOR 0x1414 is Microsoft (the WSL D3D12 path).
```
[hyperframes] browserGpuMode=hardware was requested, but the WebGL probe found no hardware GPU, so Chrome will silently fall back to software WebGL and the capture will run at CPU speed. Honouring the explicit request anyway.
[Browser:ERROR] THREE.WebGLRenderer: A WebGL context could not be created. Reason:  Could not create a WebGL context, VENDOR = 0x1414, DEVICE = 0x008e, Sandboxed = yes, Optimus = no, AMD switchable = no, Reset notification strategy = 0x0000, ErrorMessage = BindToCurrentSequence failed: .
[Browser:ERROR] THREE.WebGLRenderer: THREE.WebGLRenderer: Error creating WebGL context.
```
HF's message is wrong: there is **no** silent fall back to software WebGL.
- three has no software renderer (its old Canvas and Software renderers were removed long ago), so a 2D fallback must be hand-written.
- The probe's 2D-canvas fallback drew correctly, in the same stacking slot.

### Findings for core (P1 proposals, core untouched)

1. **`parseGpuMode` misreports `--browser-gpu` runs.** It prefers the `probe →` line, so it returns `software` even when the job ran with `"browserGpuMode":"hardware"`; HF's summary line says `hardware gpu`. It should report the mode the job actually used, plus the probe result separately.
2. **Never pass `--browser-gpu` in WSL** when a page uses WebGL. `renderHyperFrames` passes no GPU flag today, which is the right default. Keep it that way, or add a guard.
3. **`hyperframes lint` with three in the bundle** (1.16 MB vs 0.20 MB for the CSS route) reports `missing_timeline_registry` instead of the usual 2 GSAP `non_deterministic_code` errors. It apparently stops scanning a large bundle. Render is not blocked, since we never use `--strict`.
4. **Dependency:** if look C is chosen, `three` (MIT, exact pin) becomes a core dependency for P1, plus a seek-safe `three` layer helper (the setter pattern below).

## Recommendation for look C

**Use route (a), Three.js in the default GPU mode, for the one real 3D element.**
- It is proven on both seams, render and check stills.
- It is deterministic and lit for real.
- It costs about 1 s of capture per output second at full frame, which is small when 3D is one shot of a short.

Rules:
- Keep text in the DOM, not on 3D surfaces. Thai text must go through `ctx.text.th` and the audit can't see canvas pixels.
- Use **no** `--browser-gpu`.
- Make a WebGL failure fail loudly (throw), not degrade silently.
- Make every state a function of `t` only.

Use **route (c) CSS 3D** when the 3D is only boxes and planes, such as a tilted card stack or an iso layer behind flat UI:
- It has no dependency and looks the same in both GPU modes.
- It is cheaper.
- It is DOM, so it is audited.
- Faces are hand-shaded (no lights), and fades go on an outer wrapper.

### Snippet: route (a), paste into a look C sequence

**`snippet/sequences/chart3d.ts`** is a tested file, not just text. It sits at the same folder depth as `looks/c/sequences/` (`s3-look/<x>/<y>/sequences/`), so both import strings work there verbatim:
- core: seven `../`
- three: from the probe's local install, so `looks/c` needs no install of its own

Its own `snippet/video.yaml` (fake voice, `{{cue:chart}}`) was tested three ways:
- `anim build` passed.
- `anim check` exited 0 with 0 issues.
- One default render: HF 4.5 s, wall 8.1 s, load 5.2.

The `alpha: true` canvas is transparent over a non-black DOM gradient ground. Frames at 0.5, 1.6 and 3.5 s are correct: flat before the cue, then rising (`out/frames/snippet-chart3d-default-sheet.png`, `out/snippet-chart3d-default.mp4`).

```ts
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
```

### Snippet: route (c), the CSS 3D box (if (c) is picked)

See `sequences/css3d.ts`. It nests wrapper (fades), then stage (`perspective`), then scene (`preserve-3d`, GSAP `rotationX/Y`), then col (`x`), then box (`preserve-3d`, GSAP `scaleY` from `transformOrigin "50% 100% 0"`), then 5 faces:
- front and back: `translateZ(d/2)` and `rotateY(180deg) translateZ(d/2)`
- sides: `rotateY(±90deg) translateZ(w/2)`
- top: `rotateX(90deg) translateZ(h/2)`

## Files

- `video.yaml`, `sequences/webgl.ts`, `sequences/css3d.ts`: the probe
- `snippet/video.yaml`, `snippet/sequences/chart3d.ts`: the paste-ready route (a) sequence, built, checked and rendered
- `tools/render.sh`: the HF CLI with core's env. It prints the `pgrep` count and load before each run, the wall time, and the gpuMode lines.
- `out/*.mp4`: run 1 of each route × mode
- `out/frames/`: t = 0 / 1.5 / 3.5 PNGs, `*-sheet.png`, and the `anim check` stills
- `out/logs/`: full HF logs (run 1)
- `out/runs.tsv`: all 12 timed runs. Columns: route, mode, run, wall s, HF s, capture s, calibration ms/frame, parseGpuMode, job mode, glfail count, load.
- `package.json`, `bun.lock`, `node_modules/`: the local three install
