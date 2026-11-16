# S1 footage + soundbite spike: REPORT

2026-11-16. Plan: `docs/superpowers/plans/2026-11-16-finance-shorts-p0-p2a.md`, Task 1. Throwaway spike: no core edits, nothing committed.
(Saved by the controller from the agent's hand-back, verbatim: the subagent harness blocks subagents from writing report files.)
Every number below was measured by `decode.py` (barcode, luma and audio-onset decoder, stdlib Python run with `python3 -I`) from the outputs in `out/` and the JSON files in `results/`.

## Verdict

**Route B wins and passes every cell measured.** Route B means ffmpeg frames → preload → a canvas drawn by a tweened setter. It passes:
- render, on every frame
- `hyperframes snapshot`
- the `anim check` path
- world space under a 1.5× push, and screen space
- 30 fps and 23.976 fps sources
- the Ken Burns still

**Caveats.**
- **It runs with two spike shims** that stand in for P1 core changes (see "Shims").
  - **The HF readiness hook is measured as necessary.** Without it, route B's snapshot was 3 of 3 blank (the bare stage).
  - **The preload gate is necessary by inference only.** B was never run without it. Without it, no async step waits for the frames before the first seek.
- **The frame floor needs a +1e-3-frame epsilon.** This is separate from the shims.
  - With 1e-6, 125 of 375 render frames were one frame late.
  - The three probe times (7.3/1.1/4.6 s) all sit on composition frames divisible by 3, a class the old epsilon never broke. The snapshot and check stills therefore could not catch this. The per-frame render is what covers the fix.

**Route A (HyperFrames-native `<video>`) fails the `anim check` path in every variant.**
- The check page has no HF runtime, so the `<video>` shows source frame 0 at every seek time. That is Review Focus 1, confirmed.
- A2, a `<video>` that `mount` creates in the world, also renders a frozen frame 0 under `hyperframes render`. HF discovers runtime-created media only when an inline `<script>` matches its heuristic, and our bundle is an external file.

**Soundbite audio: the sfx-library `{ path }` route passes.**
- Every beep is in the final MP4 exactly once, 0.00–0.02 ms from its source event.
- HF-native media audio is dropped from the final MP4 every time, because `muxVideoAudio` maps only `mix.wav`.

## Measured matrix

Clip window for every variant:
- `data-start`/T0 = 1.0 s, media-start = 0.5 s, duration 12.5 s. That gives 375 output frames at 30 fps.
- The camera pushes 1.0 → 1.5 between 3 and 6 s, centred on the frame.
- The still shows from 14 s, with a camera Ken Burns 1.0 → 1.15 between 14 and 17 s (linear).

Probe order:
- Snapshot and check: 7.3, 1.1 and 4.6 s for the clip, then 16.2, 14.3 and 15.5 s for the still.
- Render: every frame of an 18.1 s draft render.
- Expected frame index = `floor((t − T0 + mediaStart) × srcFps)`. Error = decoded − expected, so −1 means the picture lags by one frame.

The A1 and A2 rows ran with the earlier `__hfTimelinesBuilding` flag shim and an earlier `common.ts`. The no-hook A1 and A2 runs in `results/noshim/` gave the same outcome.

### Picture: frame error per route × capture path

| variant | render: exact / ±1 / >1 / blank (of 375) | flash frames 45/152/301 | snapshot err @7.3/1.1/4.6 | anim-check err @7.3/1.1/4.6 | still visible render / snap / check | result |
|---|---|---|---|---|---|---|
| A1 H.264 30 (static `<video>`, screen) | 375 / 0 / 0 / 0 | all on the right frame | 0 / 0 / 0 | **−204 / −18 / −123** (frame 0) | 123/123, 3/3, **0/3** (video covers it) | FAIL: check |
| A1 VP9 30 (webm + Opus) | 0 / **375 (all −1, late)** / 0 / 0 | right frames, each 1 frame late | −1 / −1 / −1 | **−204 / −18 / −123** | 123/123, 3/3, **0/3** | FAIL: check |
| A1 H.264 23.976 | 375 / 0 / 0 / 0 | right | 0 / 0 / 0 | **−163 / −14 / −98** | 123/123, 3/3, **0/3** | FAIL: check |
| A2 H.264 30 (`mount`-created, world) | **0 / 0 / 369 / 6** (frozen on frame 0) | none | 0 / 0 / 0 | **−204 / −18 / −123** | 123/123, 3/3, 3/3 | FAIL: render, check |
| A2 VP9 30 | **0 / 0 / 369 / 6** | none | −1 / −1 / −1 | **−204 / −18 / −123** | 123/123, 3/3, 3/3 | FAIL: render, check |
| A2 H.264 23.976 | **0 / 0 / 369 / 6** | none | 0 / 0 / 0 | **−163 / −14 / −98** | 123/123, 3/3, 3/3 | FAIL: render, check |
| A2 + inline-script marker (probe) | 375 / 0 / 0 / 0 | right | not run | (same as A2) | 123/123 | render only |
| **B world 30** | **375 / 0 / 0 / 0** | right | **0 / 0 / 0** | **0 / 0 / 0** | 123/123, 3/3, 3/3 | **PASS** |
| **B world 23.976** | **374 / 1 / 0 / 0** | right | **0 / 0 / 0** | **0 / 0 / 0** | 123/123, 3/3, 3/3 | **PASS** |
| **B screen 30** | **375 / 0 / 0 / 0** | right | **0 / 0 / 0** | **0 / 0 / 0** | 123/123, 3/3, 3/3 | **PASS** |
| B world 30, **no readiness hook, 1e-6 epsilon** (preload gate on; `results/noshim/`) | 250 / **125 late** / 0 / 0 (stale 125) | 45 shown twice, 301 never shown | **blank / blank / blank** | 0 / 0 / 0 | 123/123, **0/3**, 3/3 | FAIL: snapshot (no hook), render (epsilon) |

**Still sharpness.** The metric is the per-row standard deviation of a 4 px grating, divided by the same crop of `still.png` bicubic-scaled to that instant's zoom.
- Render: ≥ 0.976 (draft encode).
- Snapshot and check: ≥ 0.989.
- It is the same in every route.

The still is a plain `<img>` imported from the sequence, in the world.
- It was visible in every path except A1-check, where the unmanaged `<video>` (z-index 5) covers it.
- The grating metric covers only this `<img>` still, not canvas footage frames under zoom.

**Stale and flicker.**
- B has 0 repeated or backward frames, except the single ±1 frame at 23.976.
- In the 1e-6 run, 1 frame in 3 was late.
  - The likely cause, inferred from the 1-in-3 pattern, is GSAP rounding times to 1e-7 s, so `(t − t0) × fps` lands just under an integer.
  - The fix is a +1e-3-frame epsilon.

**The A1/A2 VP9 −1 bias.**
- Every frame is one late, in render and in snapshot.
- The likely cause is the webm's Opus track and container starting at −0.007 s. That is not verified.
- It stays inside the ±1 pass band, but it is systematic.

### Sound: soundbite sync (step 6, route B picture)

| method | source | beeps in final MP4 (want 3) | onset − flash frame (ms) | onset − source event (ms) | burst length | result |
|---|---|---|---|---|---|---|
| (ii) audio cut (`-ss` after `-i`) as sfx `{ path, normalize: false }`, `renderVideo` | 30 | **3**, one per event | +0.02 / +0.02 / 0.00 | +0.02 / +0.02 / 0.00 | 34 ms (1 frame) | **PASS** |
| (ii) same | 23.976 | **3** | −23.1 / −27.0 / −12.5 | +0.01 / +0.02 / 0.00 | 43/43/42 ms | **PASS**¹ |
| (i) HF-native `<audio data-start data-media-start>` created at runtime, `renderVideo` | 30 | **0** | – | – | – | FAIL² |
| (i′) HF-native static `<audio>` in index.html (renderVideo replica) | 30 | **0** in final; **3** in HF's own `build/video.mp4` (+0.02/+0.02/0.00) | – | – | 34 ms | FAIL³ |
| (i′) same | 23.976 | **0** in final; **3** in HF's own output (+0.01/+0.02/0.00 vs source) | – | – | 43 ms | FAIL³ |

¹ At 23.976, a source frame starts between two 30 fps output frames. The flash therefore lands on the next output frame, 12–27 ms after the beep. The sound itself sits on the source frame's start, 0.02 ms off.
² HF never discovers the runtime-created `<audio>`, so its `video.mp4` has no audio stream.
³ HF mixes media audio frame-accurately into its own output. `muxVideoAudio` maps `-map 1:a:0` (our `mix.wav`) only, so that audio is dropped by construction. The (i′) rows use a replica of `renderVideo` (`buildNarrationTrack` → `finalizeAudio` → `renderHyperFrames` → `muxVideoAudio`), because `renderVideo` rebuilds `index.html` and would wipe the patch.

No method put a beep in twice: there was at most one onset within ±250 ms of each event. A doubling would appear only if a future mux kept HF's audio **and** the sfx cut was added.

### Real footage (step 7)

Setup:
- Official NVIDIA channel, AV1 720p (see "Test clips").
- Route B, upscaled to 1080p at extraction (lanczos).
- Placed in the world under the 1.5× push, rendered with `renderVideo --quality draft`.

Results:
- 375 clip frames, mean luma ≥ 29.2, **0 black frames**.
- Eye check of 3 frames pulled mid-push (3.75, 4.5 and 5.25 s, in `out/s7-real-b/mid-*.png`):
  - **No tearing, no black or blank frames, no seams.**
  - **Soft, with visible compression blocking.** By eye this matches a 720p AV1 source shown at 2.25× its native size (1.5× upscale × 1.5× push). The route's own resampling on canvas frames was not isolated.
- A1 with the raw AV1 webm also rendered: HF's ffmpeg extraction takes AV1, with 0 black frames. A1 still fails the check path, as above.

### Render cost (step 8)

Setup:
- A 10 s footage composition: real footage under the push, fake narration.
- `pgrep -f "[h]yperframes render"` was empty before and after every run.
- Load average was 1.9–5.1 on 16 threads, from other agents' non-render work.
- Render seconds are the `hyperframes render` wall time only (`report.json` `renderSeconds`, or `renderHyperFrames().seconds` for A1). Build, TTS and mux are excluded.
- HF auto chose 6 workers.
- **Peak RSS is an upper bound.** It is the sum of every `chrome-headless-shell`, ffmpeg and HF process on the machine (other agents' included), and RSS double-counts shared pages.

| composition | route | quality | render wall s | output s | **s per output s** | peak RSS (upper bound) |
|---|---|---|---|---|---|---|
| 10 s footage | B | draft | 12.17, 12.45 (2 runs) | 10.0 | **1.22, 1.25** | 7.5 GB |
| 10 s footage | B | looks | 13.43 | 10.0 | **1.34** | 8.0 GB |
| 10 s footage | A1 | draft | 9.14, 8.85 | 10.0 | **0.91, 0.89** | 5.2 GB |
| 10 s footage | A1 | looks | 10.28 | 10.0 | **1.03** | 5.7 GB |
| 59.6 s, 1770 frames (60 s memory test) | B | draft | 43.56 | 59.6 | **0.73** | 9.1 GB |

Route B's own costs:
- **Frame extraction:** 0.32 s per 10 s of footage, 2.4 s per 59 s.
- **JPEG q2 at 1080p:** 101 KB per frame (10 s real), 145 KB per frame (60 s), 18 KB per frame (synthetic).
- **Preload + `decode()` in one page:** 3.0 s for 300 frames, 3.8 s for 376 frames, 19.1 s for 1770 frames. That is about 10.8 ms per frame.
- Every render worker preloads every frame.
- `anim check` on route B takes about 4 s instead of 0.5 s. Snapshot takes about 9–11 s instead of about 6 s.

The matrix render "wall" numbers in `results/<variant>.json`, such as 24 s for b-world-30 in the first run, include queue time. **HF serializes renders per user:** the log shows "Waiting for another render to finish (pid …, project …/probe-out/…)" from another agent. Parallel agents therefore never render in parallel.

## Shims (spike only; these are the P1 changes)

Both shims live in the spike's sequence modules, so `renderVideo` and `runChecks` run unmodified. **Both break the sequence contract**: "sequences never touch HF APIs", and no DOM at top level beyond a guard. Neither belongs in a real sequence.

1. **The preload gate** (`route-b/seq.ts`).
   - When the bundle evaluates the module, the module starts fetching `media/manifest.json` and every frame, then calls `img.decode()`, 8 at a time.
   - It wraps `document.fonts.load`, so `compose.ts`'s `fontsLoaded()` awaits the preload.
   - Mount and timeline registration therefore wait for every frame in all three paths.
   - Not measured without it.
2. **The HF readiness hook** (`common.ts`).
   - `window.__hf.buildReady.animtool` is a promise resolved on the macrotask after `mount`, which is after the entry registers `window.__timelines["root"]`.
   - This is HF's documented setup hook (`runtimes.md`, `path-tracing.md`: "the first seek waits for every buildReady promise").
   - The undocumented `__hfTimelinesBuilding` flag plus the `hf-timelines-built` event gave the same result: B snapshot 6 of 6 exact (`results/flagshim/`).
   - **Measured without it:** HF marked the page ready before our async registration finished, and B's snapshots captured the bare stage, 3 of 3 blank.
   - It is also what lets HF's render probe see the mounted DOM. The A2 + marker probe ran with it.
   - Today's fonts-only async registration has the same race in principle (inferred, not observed). The no-hook A1/A2 snapshots passed because fonts load quickly.

## Copy-paste usage (route B, as it works today with the shims)

```yaml
# video.yaml (one beat): the clip starts 0.5 s after the beat start, and so does its soundbite
      - id: b03-jensen
        source: "NVIDIA GTC Berlin 2026 keynote highlights, youtube.com/watch?v=rF1EsryCAwc, 00:30-00:45"
        params: { route: "b", src: "frames-keynote", t0: 1.0, ms: 0.5, dur: 12.5 }
        sfx:
          - { sound: bite-keynote, offset: 0.5 }   # beat start + 0.5 = clip t0 (keep these equal by hand: P1 fixes this)
        narration: |
          ...
# sfx.yaml
bite-keynote: { path: media/bite-keynote.wav, normalize: false }
```

```sh
# picture: resample to the composition fps at extraction (round=up = floor semantics, measured), scale to the box
ffmpeg -ss 0.5 -i keynote.webm -t 12.5 -vf "fps=30:round=up,scale=1920:1080:flags=lanczos" -q:v 2 \
  <out>/build/media/frames-keynote/f%05d.jpg          # + <out>/build/media/manifest.json {"clips":{"frames-keynote":375}}
# sound: -ss AFTER -i (sample-accurate), the same window
ffmpeg -i keynote.webm -ss 0.5 -t 12.5 -vn -ac 2 -ar 48000 -c:a pcm_s16le media/bite-keynote.wav
```

```ts
// sequence: frames preloaded + decoded before registration (shim today), drawn by a tweened setter
const k = Math.min(n - 1, Math.max(0, Math.floor((t - t0) * 30 + 1e-3)));   // +1e-3 frame: GSAP likely rounds time to 1e-7 s
if (k !== drawn) { g.drawImage(frames[k], 0, 0, w, h); drawn = k; }          // canvas in `root` (world) or root.parentElement (screen)
```

The full working modules are `route-b/seq.ts` and `common.ts`. The order matters: `buildVideo` → stage media into `<out>/build/media` → `renderVideo`. `buildVideo` never wipes `build/`.

## Known limits

**Codecs.**
- Route B: anything this ffmpeg (6.1.1) decodes. Tested H.264, VP9 and AV1.
- Route A in render and snapshot: HF's ffmpeg extraction, same as B. Tested H.264, VP9 and AV1 (render only).
- The check page's own Chrome showed the first frame for both H.264 and VP9, so chrome-headless-shell 152 decodes both. It never seeks them.

**fps.**
- B resamples to the composition fps at extraction. `fps=30:round=up` gave 374/375 exact on 23.976.
  - The default `round=near` gave 225/375 exact with 150 off by one.
  - `round=down` gave 75 exact.
- 60 fps and VFR sources were **not measured**. HF itself refuses VFR, HDR and alpha in its fast path.

**Memory and preload (route B).**
- Each of HF's 6 workers fetches and decodes every frame.
- Peak RSS (upper bound) was 7.5 GB for 10 s of 1080p and 9.1 GB for 60 s. The WSL box has 30 GB.
- At about 10.8 ms per frame **in one page**, the 45 s readiness budget (HF and `anim check` alike) would run out near 4,000 frames, about 2.2 min of 30 fps footage per build.
  - **That limit is an extrapolation.** Six workers preloading at once beyond 1,770 frames was not measured.
  - The pilot's expected 20–40 s of footage is well inside the measured range.
- Fewer `--workers`, smaller frames (scaled to the placed box) or a lower JPEG quality should cut both. None of these was measured.

**Resolution.**
- yt-dlp without a JS runtime offers only ≤ 720p ("No supported JavaScript runtime").
- 1080p needs deno, or yt-dlp's EJS solver: `--remote-components ejs:github` downloads remote code, and `yt-dlp[default]` installs it. Both are Shin's call.
- P2a footage is 720p until then, and by eye 720p under a push looks soft.

**`renderVideo` rebuilds `index.html`.** Anything patched into it is lost, including A1's static `<video>`. This is one more reason route A cannot go through the CLI as-is.

**Disk.** `out/` is 535 MB, mostly frames. It is throwaway and can be deleted.

## P1 core changes this implies

These are the smallest set, in order of necessity.

1. **The entry registers an HF build-ready promise** (the generated entry in `core/src/render/write.ts`).
   - Set `window.__hf.buildReady["animtool"]` to the `main()` promise. It resolves after `window.__timelines["root"]` is set and rejects with the page error.
   - Measured: route-B snapshots went from 3/3 blank to 3/3 exact. It also lets HF's probe page see the mounted DOM.
   - About 5 lines, plus a test with a slow async registration.
2. **An async `prepare` step in the sequence contract** (`runtime/compose.ts`, `runtime/types.ts`).
   - `export async function prepare?(ctx)` is awaited before `mount`, with the same 45 s budget.
   - It replaces the fonts-load gate shim. Media preload and decode live here.
3. **A media layer** (a kit part plus the build step): the route-B pipeline made first-class.
   - Footage (in/out, `t0`, a screen or world box, cover/contain) is extracted at build time into `build/media/<content-hash>/`, with `fps=<comp>:round=up` and scaled to the placed box.
   - A manifest is written. `prepare()` preloads and decodes, and a tweened setter draws to a canvas with the +1e-3-frame epsilon.
   - Stills go through the same preload and get Ken Burns from the camera or a tween.
   - Every item must have a register row, or `check` fails (spec §9 P1-7).
   - Unit tests must probe frames that are not divisible by 3. The plan's 7.3/1.1/4.6 s probes miss the epsilon bug.
4. **A soundbite track.**
   - One spec item (media file, in, out, start) produces both the picture clip and the audio cut (`-ss` after `-i`, `normalize: false`), so the two cannot drift. Today they are two numbers kept equal by hand: the sfx `offset` and the clip `t0`.
   - It ducks the music and SFX underneath it, and its length is audio-first (spec §9 P1-9).
   - **Never also emit HF media audio.** It is dropped today, and would double the beeps if the mux ever kept it.
5. **Check-time cost.** `anim check` now pays the preload, about 4 s per 375 frames. It is acceptable, but `--sequence` stays the way to iterate.
6. **Not proposed: route A.** Making HF-native `<video>` pass the check path would need either:
   - `runChecks` switched to `hyperframes snapshot` (≈ 6–11 s and a second browser), or
   - our runtime seeking `<video>` elements and waiting for `seeked` in our own Chrome, which is a different decoder from the render's ffmpeg.

   A2 also needs an inline-script marker to be discovered at all. Route B is simpler and already exact everywhere.

**Fallback (if P1 slips).** Route B as written here, with the two shims inside a project-local helper module, works today with no core change. It is the floor, not the plan: it breaks the "sequences never touch HF APIs" rule.

## Test clips (S1 only; not in `ep01-nvidia/media/register.yaml`)

| file | source | details |
|---|---|---|
| `src/src30.mp4`, `src/src30.webm`, `src/src2397.mp4`, `src/still.png` | generated by `gen-sync-source.ts` | **14 s.** The plan said 12 s; changed so that frame 301 exists at 23.976 with a 0.5 s trim. 1080p, with a barcode of the frame index, and flashes plus 1 kHz one-frame beeps at frames 45/152/301. The flash leaves the gray barcode plate in place, so flash frames stay decodable. H.264 CRF 16 + AAC; VP9 CRF 24 + Opus. Instrument check: every source frame decodes exactly, and the beeps are within 0.02 ms of their frames |
| `real/raw/nvidia-gtc-berlin-2026-highlights_rF1EsryCAwc_0030-0045.webm` | https://www.youtube.com/watch?v=rF1EsryCAwc, "Jensen Huang’s Keynote Highlights at NVIDIA GTC Berlin 2026", channel **NVIDIA** (`UCHuiy8bXnmK5nisYHUd1J5g`, @NVIDIA), uploaded 2026-10-25, 239 s. Tier 1 (the company's own) | Requested `*00:30-00:45`. Got 16.97 s (509 frames; the cut is keyframe-aligned). **AV1 Main 1280×720 yuv420p bt709, 30/1 CFR**, Opus 48 kHz, webm, start_time −0.007 s. `-f "bv*[height<=1080]+ba/b"` picked AV1 720p because no 1080p was offered (no JS runtime). Content: the audience, Jensen on stage, the DSX slide. Downloaded 2026-11-16 |

## Other deviations from the plan

- The still's Ken Burns move is a camera zoom (the still sits in the world), not an element scale.
- Step 6(i′) uses a `renderVideo` replica, as explained under the sound table.

## Not measured

- **60 fps and VFR sources.** None were tested.
- **Route B with fewer workers.** Memory and time at `--workers 2` were not tried.
- **Concurrent preload in 6 workers past 1,770 frames.**
- **Route B without the preload gate.**
- **Soundbite level.** Only timing was measured, not loudness in the mix or ducking.
- **Chrome-native `<video>` seek.** A `seeked` wait in the check page (a route-A rescue) was not tried.
- **AV1 under `hyperframes snapshot`.** AV1 was rendered only.
- **9:16 placement.** That is S2's job.
- **HF-native audio with the inline marker through `renderVideo`.** It would still be dropped by the mux.
- **Frame-level accuracy on the real footage.** It is covered by the synthetic barcode runs, which use the same pipeline. A PSNR spot check was attempted, but its output was unusable, so it is not reported.

## Files

Code: `gen-sync-source.ts`, `decode.py`, `common.ts`, `route-a/seq.ts`, `route-b/seq.ts`, `harness.ts` (the steps 3–4 matrix), `step6.ts`, `step78.ts`, `matrix.py`.

Results:
- `results/*.json` and `results/*-render.csv` hold the per-frame data.
- `noshim/`, `flagshim/` and `s8-run1/` hold the earlier runs.

Reproduce, from this directory:
- `bun gen-sync-source.ts`
- `bun harness.ts b-world-30,…`
- `bun step6.ts s6-sfx-30,…`
- `ANIMTOOL_TTS_CONCURRENCY=1 bun step78.ts s8-b-10s`
- `python3 -I matrix.py`
