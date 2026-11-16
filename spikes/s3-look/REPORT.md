# S3 looks: REPORT (Task 3, steps 2, 3 and 5)

2026-11-16, overnight. Plan: `docs/superpowers/plans/2026-11-16-finance-shorts-p0-p2a.md`, Task 3. Steps 1 (sound) and 4 (3D probe) were done by another agent: see `sound/README.md` and `three-probe/REPORT.md`. No core edits (`git status` clean), nothing committed.
(Saved by the controller from the agent's hand-back: the subagent harness blocks subagents from writing report files.)

**Gallery:** `out/index.html` (a plain local page, relative paths).

## The three looks

Every look uses the same shots, narration, data and sequence files. Only the theme tokens, a few layout options and the sound package change.

| look | in one line | sound |
|---|---|---|
| **A "desk"** | Graphite ground (#121519) with one saffron accent (#ffb000), hard edges (radius 0–2 px), footage in a full-width window with a saffron sill, headline on flat graphite plates, flat bars | package 1 |
| **B "print"** | Newsprint paper (#e7e9e4) with ink type and one ultramarine accent (#2a3bd6); footage as a −1.6° white-margin photo print with the headline pasted on as paper strips; the as-of stamp as a −2.5° rubber stamp; a felt-marker loop on the chart's hero row | package 2 |
| **C "depth"** | Indigo ground (#11163a), rounded UI (pills, 24 px cards), gold accent (#ffd166); footage in a rounded inset window; the chart's bars are lit Three.js boxes under a slow camera drift, while the labels stay DOM | package 3 |

**Up/down vs status (spec §6).** Every look uses a teal "up" and a rose/crimson "down", and retunes `--ok`/`--bad` to yellow-green and orange. Market colours and status colours therefore sit in different hue families. No look uses Nvidia green.

| look | up | down | ok | bad |
|---|---|---|---|---|
| A | #2fc5c0 | #ff4f7b | #9bcd3a | #ff8c2b |
| B | #0b8577 | #c81e5b | #5a8a17 | #d9661a |
| C | #3fdcb4 | #ff6f9c | #b8e35a | #ffa04a |

## Content (all three looks)

Every look has three shots at 1080×1920, 30 fps, with captions on.

| shot | what is on screen | sources |
|---|---|---|
| s1 footage | A still of Jensen on stage with a slow push: register `fx-01`, file t = 21.2 s, `assets/fx-01-21.2s.jpg` (**FOOTAGE-PLACEHOLDER**). Headline `9 พ.ย. หุ้นชิปพุ่ง แต่ Nvidia ร่วง`, as-of stamp `ข้อมูล ณ 16 พ.ย. 2026 03:06 น.`, chip `ภาพ  NVIDIA · GTC Berlin keynote · 21 ต.ค. 2026`. No title for Jensen | c-nov9-nvda, c-nov9-sox |
| s2 chart | Title `ขึ้นลงในวันเดียว (%)`. Two bands, 5 พ.ย. (−9.3 / −4.4 / −6.4 / −12.2) and 9 พ.ย. (−4.3 / +2.3 / +3.4 / +6.9), for Nvidia, S&P 500, Nasdaq-100 and หุ้นชิป (SOX). Nvidia is the hero row. Chip `ที่มา  Yahoo Finance · CNBC · AP` | c-nov5-nvda/spx/ndx/sox, c-nov9-nvda/spx/ndx/sox |
| s3 watch | The `จุดเฝ้าระวัง` card: ดูอะไร `งบไตรมาส 3 ปีงบ 2027`; เมื่อไหร่ `เช้ามืดพุธ 18 พ.ย. ~04:20 น. (เวลาไทย)`; ทำไมสำคัญ `guidance รายได้ 108,000 ล้านดอลลาร์` and `ค่าเฉลี่ยนักวิเคราะห์ (LSEG) 108,900 ล้านดอลลาร์`. The illustration is the Fluent icon `fluent:document-data-24-regular`, recoloured. As-of stamp, plus chip `ที่มา  NVIDIA · CNBC (LSEG)` | c-q3fy27-period, c-earnings-date, c-earnings-thai-time, c-q3-rev-guide, c-consensus-rev-lseg |

- **Narration.** The three Zie lines are exactly as given (s1 as corrected by the controller), with no tags.
  - Cue markers were inserted with no change to the whitespace.
  - The sting plays at t = 0.
- **Data check.** `tools/check-data.ts` exits 0.
  - Each chart label equals the move recomputed from its claim's quoted raw closes, rounded to 1 decimal place. Bar lengths are the ledger `value`.
  - NVDA on Nov 5 is a quoted %, −9.26. It is shown as **−9.3%**, at the same 1 decimal place as the other seven labels.
  - The watch-card figures equal `c-q3-rev-guide` (108.0) and `c-consensus-rev-lseg` (108.9).
  - No claim used is `UNV`, and the stamp equals the ledger `asOf` (03:06).
- **Chart chip.** All eight bars rest on Yahoo Finance closes.
  - CNBC (Nov 5) and AP (Nov 9) corroborate only the two NVDA rows.
  - StockAnalysis.com, also on `c-nov5-nvda`, is left off the chip.

## Checks and measurements

**Check, zones and data.**

| | A | B | C |
|---|---|---|---|
| `anim check` (own `--out looks/<x>/out`) | **exit 0**, 14 times, 0 issues | **exit 0**, 14, 0 | **exit 0**, 14, 0 |
| zone + overlap check (`tools/stills.ts`) | 0 at 14 check times + 3 hero times | 0 | 0 |
| ledger check (`tools/check-data.ts`) | exit 0 (data shared by all looks) | | |

**Motion tests** (`--quality looks`):

| | A | B | C |
|---|---|---|---|
| duration | 24.07 s | 24.07 s | 24.07 s |
| render (HF) | **17.89 s (0.743×)** | **11.19 s (0.465×)** | **12.44 s (0.517×)** |
| CLI wall | 22.60 s | 13.46 s | 14.58 s |
| contention at start | load 2.31, 7 other HF render processes | load 3.14, 3 | load 3.95, 2 |
| mix out | −13.77 LUFS / −1.83 dBTP | −13.84 / −1.76 | −13.79 / −1.87 |
| SFX events | 10 (6 sounds) | 11 (7, adds `stamp`) | 10 (6) |

- **Zone check.** Every visible word box is checked numerically against the S2 union L-shape: x 120–888 for y 288–840, x 120–780 below that, bottom at 1248. Text other than the caption must stay above y 1056 and must not touch the caption plate or another part's text.
  - The check caught B's tilted stamp crossing y 288 (fixed). `anim check` had passed it.
- **Overlay stills.** `out/overlay/<look>-s<n>.png` composites `s2-vertical/safe-overlay.png` on each still.
- **Hero stills.** These are the `anim check` page at each shot's last caption end − 0.12 s: t = 8.229, 13.788 and 22.119 s.
- **Picture in the render.**
  - Frame 0 of look A's MP4 already shows the footage still (Review Focus 1 holds for this `<img>`).
  - Look C's MP4 shows the 3D bars, drawn the same as in the check stills, in the default GPU mode. `--browser-gpu` is never passed.
- **Footage scale.** The footage window sizes keep the 1080p frame at ≤ 1× scale before the push: no 1.8× full-bleed upscale.
- **Paid calls.**
  - TTS: 3 calls in total, paid once by look A. B and C hit the shared cache: each `looks/<x>/cache` is a symlink to `s3-look/cache`.
  - SFX: no sound was generated. All three packages' sounds were copied into `cache/sfx`. Renders added only the three stings' peak sidecars (`file-*.json`).
- **Clip length.** Each motion test is 24.07 s, over the 15–20 s target, because the narration alone is 18.04 s (7.85 + 4.36 + 5.83 at stability 0.0).
  - Lead-ins are 0.5 s ×3. The tails are 0.7, 2.0 and 1.8 s; the 2.0 s on s2 lets the 5 พ.ย. band land after its late cue.
  - Sequence windows: s1 0–9.05, s2 9.05–15.91, s3 15.91–24.04.

## Component API (channel kit, `project/finance-shorts/channel/kit/`): P1 candidates

Every part follows the core kit shape:
- It returns `{ el, tl }` with a paused timeline, and every `at` is a sequence time. Append `el`, then call `place(tl, part, 0)`.
- Colours, fonts, radii and line weights come only from CSS variables: 48 tokens in `CHANNEL_TOKENS`, in `tokens.ts`.
- Thai text goes only through `ctx.text.th`.

```ts
// tokens.ts
SAFE = { top: 288, left: 120, right: 888, railTop: 840, railRight: 780, bottom: 1248, captionTop2: 1056 }
CHANNEL_TOKENS: Record<TokenName, string>                    // 48 tokens with neutral defaults
applyChannel(doc: Document, tokens: Partial<ChannelTokens>, layout: { caption: "left" | "center"; captionWeight?: 400 | 600 }): void
  // sets every token on <html> (reaches captions + screen-space layers) + SPIKE HACK safe-area caption override (P1 item 3)
ground(root: HTMLElement, size: { w: number; h: number }): HTMLDivElement
// text.ts
KIT_TEXTS = { chipMedia: "ภาพ", chipData: "ที่มา" }
asOfText(iso: string): string        // "2026-11-16T03:06:00+07:00" -> "ข้อมูล ณ 16 พ.ย. 2026 03:06 น." (no Date)
pctText(v: number, decimals = 1): string   // U+2212 minus, explicit plus
// footage.ts (FOOTAGE-PLACEHOLDER: still today, S1 clip route later)
footageFrame(o: { src: string; box: Box; focus?: { x: number; y: number }; variant?: "bleed" | "window" | "print"; sill?: boolean;
  tint?: boolean; push?: { at: number; dur: number; from?: number; to?: number }; enter?: { at: number; kind?: "cut" | "wipe" | "drop" };
  exit?: { at: number }; duration?: number }): Part & { box: Box; img: HTMLImageElement }
// source-chip.ts
sourceChip(ctx, text: string, o: { x: number; y: number; anchor?: "bottom-left" | "bottom-right" | "top-left"; kind?: "media" | "data";
  maxWidth?: number; enter?: { at: number }; exit?: { at: number }; duration?: number }): Part & { out(tl, at): void }
// as-of.ts
asOfStamp(ctx, text: string, o: { x: number; y: number; enter?: { at: number; kind?: "stamp" | "fade" }; exit?: { at: number }; duration?: number }): Part
// headline.ts
headline(ctx, text: string, o: { x: number; y: number; w: number; plate?: "surface" | "none"; size?: "headline" | "title";
  enter?: { at: number }; exit?: { at: number }; duration?: number }): Part
// bar-chart.ts: grouped horizontal bars (one band per group, one row per series), shared scale, negatives, draw per group on a cue
barChart(ctx, o: { box: Box; series: { id: string; label: string; hero?: boolean }[];
  groups: { id: string; label: string; values: number[]; labels: string[]; at: number }[];
  rowH?: number; headH?: number; bandGap?: number; labelW?: number; valueW?: number; values?: "end" | "base"; valueGap?: number;
  thick?: number; domain?: [number, number]; drawDur?: number; stagger?: number; mute?: number; renderer?: BarRenderer; duration: number })
  : Part & { bars: BarGeom[]; height: number; rowBox(g: number, s: number): Box }
barChartTexts(o): string[]
flatBars: BarRenderer
type BarRenderer = (bars: BarGeom[], frame: { box; size; zeroX; rows; mute; duration }) =>
  { el: Element; draw(progress: number[], t: number): void; project?(p: Pt, t: number): Pt }
// watch-card.ts
watchCard(ctx, o: { x: number; y: number; w: number; rows: { key: "what" | "when" | "why"; value: string | { label: string; figure: string }[]; at: number }[];
  illustration?: string /* Iconify svg */; illustrationColor?: string; enter?: { at: number }; exit?: { at: number }; duration?: number })
  : Part & { rows: HTMLDivElement[] }
watchCardTexts(rows): string[];  WATCH_TEXTS = { title: "จุดเฝ้าระวัง", what: "ดูอะไร", when: "เมื่อไหร่", why: "ทำไมสำคัญ" }
// marker.ts
markerLoop(box: Box, o: { at: number; dur?: number; width?: number; seed?: number; duration?: number }): DrawnPath   // seeded, core drawPath
markerUnderline(box: Box, o): DrawnPath
```

**Design notes.**
- **The chart is one setter.** One driver tween runs from 0 to `duration` and draws the bars and labels as a pure function of t. This is seek-safe and lets a WebGL renderer redraw every frame.
- **Labels sit at the base by default** (`values: "base"`). Each value label sits just across the zero line, on the row's empty side. In the 660 px column, that gives the bars about 1.9× the length they would have with labels at the bar ends.
- **3D projection.** With a projecting renderer, the band and series labels are a flat column (fixed x, row y projected), so the camera never pushes them out of the safe area.
- **Look C's renderer** is `looks/c/bars3d.ts`.
  - It stays out of `channel/kit`, because `three` is the probe's local install (three@0.187.0, MIT).
  - Lighting: hemisphere + key light, with a 0.28 emissive so the faces stay near their token colours.
  - Camera: yaw drifts −21° → −9° and pitch 15° → 10°. `setViewOffset` keeps the chart's centre where the flat layout put it.
  - It reads the token colours once from `<html>`, and throws if WebGL is missing.

**A look** is `looks/<x>/theme.ts`: a full token map plus `layout`, `footage {variant, box, push, enter, sill, headline {y, w, plate}}`, `stamp`, `chart {titleY, y, mute, renderer?, marker, valueGap}` and `card {y}`. The sequences pick it from the beat param `look: a|b|c`. A look never forks a component.

## Failed, skipped, or I would change

1. **Shot 1 is still a still: the S1 route was not adopted.**
   - `spikes/s1-footage/REPORT.md` did not exist when I checked during orientation. I found it after the looks were built.
   - Its winning route B (ffmpeg frames → preload → canvas) runs only with two shims that break the sequence contract: a preload gate wrapping `document.fonts.load`, and the HF readiness hook. It also needs frames staged into `build/` before the render. That is P1 media-loader work.
   - `fx-01` also holds only 3.4 s of Jensen on stage (file 19.5–22.9 s), against an 8.2 s shot.
   - `footageFrame` keeps one slot (`src`, `box`, `focus`, `push`) for the route-B canvas.
2. **Caption split `…คือ 5 | พฤศจิกายน` in s2, in every look.** This is S2 chunker finding (d): a number gets split from its unit at a cue boundary. It needs the P1 chunker keep-together; a sequence can't fix it.
3. **The motion tests are 24 s, not 15–20 s.** See the clip-length note above.
4. **Package 2 (look B) is the riskiest by the numbers.**
   - Its raw sting is −33.9 LUFS / −18.1 dBTP and gets +12.1 dB at mix.
   - Its `stamp` SFX gets +30.1 dB, and look B plays it at 0.25 s, so any noise floor gets lifted.
   - Not listened to.
5. **`three` is bundled into every look.** The look registry imports all three themes. That is fine for the spike. In P1, a 3D renderer should enter the bundle only when it is used.
6. **Not built:**
   - `barChart` column orientation (rows only)
   - a value count-up
   - `ctx.safe` (positions come from the `SAFE` constants)
   - a 16:9 layout
7. **Watch-card wording.** The "why" row prints `108,900 ล้านดอลลาร์`, not the brief's `108,900 ล้าน`. Both lines carry the same unit, as label/figure pairs, so a number never wraps away from its unit.
8. **What I'd change next.**
   - Give the watch card's "when" row a figure-size date.
   - Move `tools/stills.ts`'s zone and text-overlap test into the core audit (P1 item 3c).
   - The bottom ~35% of every frame is bare ground under the platform UI. That is by design, and the overlay stills show why.

## Files

**Kit:** `project/finance-shorts/channel/kit/`:
- `index.ts`, `tokens.ts`, `text.ts`
- `footage.ts`, `source-chip.ts`, `as-of.ts`, `headline.ts`
- `bar-chart.ts`, `watch-card.ts`, `marker.ts`

**Spike:** `project/finance-shorts/spikes/s3-look/`:
- **Content and sequences:**
  - `data.ts`: the on-screen content and its claim ids
  - `sequences/common.ts`, `s1-footage.ts`, `s2-chart.ts`, `s3-watch.ts`, shared by all looks
- **Looks:**
  - `looks/types.ts`, `looks/index.ts`
  - `looks/<a|b|c>/`: `theme.ts`, `video.yaml`, `sfx.yaml` (package n plus a `sting` path) and `cache` (a symlink to `../../cache`)
  - `looks/c/bars3d.ts`
- **Assets:**
  - `assets/fx-01-21.2s.jpg`, `assets/icons/fluent/*.svg`
  - `assets.lock.json`, `LICENSES-assets.md`: the frame has a hand-written row
- **Tools:**
  - `tools/stills.ts`: the hero stills, plus the zone and overlap check
  - `tools/check-data.ts`: the ledger check
  - `tools/gallery.ts`: writes `out/index.html`
  - `tools/fetch-assets.ts`
- **Outputs:**
  - `out/<a|b|c>-s1..3.png`, `out/<a|b|c>-motion.mp4`
  - `out/overlay/<x>-s<n>.png`
  - `out/index.html`
  - per-look runs in `looks/<x>/out/`: `check/`, `stills/`, `zones-checktimes/stills/zones.json`, `report.json`, `s3-look-<x>.mp4`

Reproduce (from the animationTool root), one look at a time:

```sh
ANIMTOOL_TTS_CONCURRENCY=1 bun core/src/cli/anim.ts check  project/finance-shorts/spikes/s3-look/looks/a/video.yaml --out project/finance-shorts/spikes/s3-look/looks/a/out
bun project/finance-shorts/spikes/s3-look/tools/stills.ts project/finance-shorts/spikes/s3-look/looks/a/video.yaml project/finance-shorts/spikes/s3-look/looks/a/out a
ANIMTOOL_TTS_CONCURRENCY=1 bun core/src/cli/anim.ts render project/finance-shorts/spikes/s3-look/looks/a/video.yaml --quality looks --out project/finance-shorts/spikes/s3-look/looks/a/out
bun project/finance-shorts/spikes/s3-look/tools/check-data.ts && bun project/finance-shorts/spikes/s3-look/tools/gallery.ts
```
