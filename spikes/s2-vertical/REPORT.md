# S2 REPORT: 9:16 safe area + captions

Plan: `docs/superpowers/plans/2026-11-16-finance-shorts-p0-p2a.md`, Task 2. Run 2026-11-16, about 02:45–03:20 +07:00. Throwaway spike: nothing committed, `core/` untouched (`git status --short` clean).
(Saved by the controller from the agent's hand-back, verbatim: the subagent harness blocks subagents from writing report files.)

## Verdict

1. **The core 9:16 layout is not usable on any of the three platforms, and `anim check` does not notice.**
   - The stock caption sits at `bottom: 240px`, which puts the plate at y 1488–1680.
   - The union bottom UI zone starts at y = 1248. Every caption, at every check time, is inside the bottom zone of all three platforms.
   - The stock headline at `top: 240` crosses the Reels and Shorts top zones.
   - Stock `anim check` still exits 0 with 0 issues: the audit checks only a symmetric `--safe-x`/`--safe-y`, which is itself wrong.
2. **The proposed asymmetric safe area passes.**
   - In 20 of 20 check stills, no caption or text box crosses any platform zone. This is checked numerically, and the overlay is composited on every still.
   - `anim check` exits 0, and the draft MP4 is 1080×1920.
   - It needs a **right-rail notch**: TikTok's button column covers x > 780 from y = 840 down, and the caption band lives entirely inside that notch.
3. **38 graphemes holds, but only on an off-centre plate.**
   - The plate spans x 120–780 (660 wide, centred at x = 450). On it, all 14 cues at 38 graphemes are ≤ 2 lines: 12 two-line, 2 one-line.
   - On a frame-centred plate that stays clear of the rail (480 wide), 38 gives 3 lines on 11 of 14 cues. That plate needs ≈22 graphemes, which is choppy (23 cues for 6 sentences).
4. **The chunker splits English terms and number+unit at cue boundaries.**
   - At 38 graphemes it split `108,000|ล้าน`, `data|center` and `Jensen|Huang`. All three are visible in the rendered clip.
   - Cause: `canBreak` allows a break at any space. This needs a P1 fix.

## Proposed 9:16 tokens (P1 item 3)

```css
:root[data-aspect="9:16"] {
  --safe-top: 288px;         /* YouTube vertical video ads (Google Ads Help 9128498 SVG). TikTok 240, Reels 269 */
  --safe-bottom: 672px;      /* YouTube 672 = Reels 35% of 1920. TikTok std template 660 */
  --safe-left: 120px;        /* TikTok std template side band 80@720 x1.5. Reels 65, YouTube 48 */
  --safe-right: 192px;       /* YouTube. TikTok 120, Reels 65 */
  --safe-rail-right: 300px;  /* TikTok std template: button column 120@720 + side band 80@720, x1.5 */
  --safe-rail-top: 840px;    /* TikTok: the button column is 720@1280 tall from the bottom -> starts at 1920-1080 */
  --caption-max-w: 660px;    /* 1080 - 120 - 300: the plate lives inside the rail band */
  /* caption plate: bottom = --safe-bottom, left = --safe-left, right = --safe-rail-right (centre x = 450) */
  /* unchanged: --fs-caption 52px, --caption-pad-x 32px (text wraps at 596), --caption-pad-y 10px */
}
```

- Every figure, with its URL, quote and access date, is in `safe-zones.md`.
- The union safe area is the L-shape (120,288) (888,288) (888,840) (780,840) (780,1248) (120,1248):
  - 768 wide above y = 840
  - 660 wide from y = 840 to 1248
  - 960 tall
- If P1 wants a single rectangle: `--safe-right: 300px` everywhere is simple and safe. It costs 108 px of width in the top half, where the headline lives.
- The 16:9 tokens are unaffected. For 16:9, `--safe-top`/`--safe-bottom` = 54 and `--safe-left`/`--safe-right` = 96, with no rail.
- **Caption settings for 9:16:** `maxGraphemes` 38, bottom offset 672 (the plate's bottom edge at y = 1248), plate at most 660 wide, in the off-centre position above.

## What was run

| run | yaml | layout | `anim check` | zone crossings (20 stills) |
|---|---|---|---|---|
| stock (baseline) | `video-stock.yaml` → `out/stock/` | core tokens as they are | **exit 0, 0 issues** | caption: 20/20 cross the bottom zone of every platform. Most also cross TikTok left/right/rail and the Shorts right zone. headline: Reels top, Shorts top, TikTok left, Shorts right. chip: TikTok right, Shorts right. label: Shorts right |
| proposed | `video.yaml` → `out/` | spike-local override (below) | **exit 0, 0 issues** | **none.** Caption/box overlaps: none |

- **Voice and narration.** ElevenLabs `eleven_v4`, Zie `bcdIY58WBBzAMmef52NW`, `stability: 0.0`, `ANIMTOOL_TTS_CONCURRENCY=1`. Six plain lines, no tags. Both yamls share the narration word for word, so one paid TTS run (6 calls) served everything.
- **Clip.** 46.63 s, 14 caption cues, 20 check times.
- **MP4.** `out/s2-vertical-proposed.mp4`: h264 **1080×1920**, 30/1 fps, 46.633 s, AAC 48 kHz. Measured −13.88 LUFS, −1.75 dBTP. Draft render took 11.21 s (0.24× realtime, software GL), exit 0.
  - Frames pulled from the MP4 at 3, 9, 15.5, 30 and 40 s, with the overlay (`out/mp4-frames/`), match the check stills: the caption override and the rail-safe chip survive into the HyperFrames render.
- **Narration design (Review Focus 5).** Each risky term was placed so that a cue boundary can fall inside it at 38 graphemes: `108,000 ล้านดอลลาร์`, `data center` and `Jensen Huang`. Line 6 is 117 graphemes. `74%` and `guidance` are in too.
  - The numbers are plausible but unverified, and the clip is never published.
  - Voice rules (spec §5.2) were checked: no banned phrases, no มัน/มึง/กู, companies and people named, `ทีนี้` and `แต่ประเด็นคือ` used once each.

**The spike hack, so P1 knows what to build properly.** In the proposed run, `sequences/s01-vertical.ts` does three things from `mount`:
- sets `--safe-x: 120px`, `--safe-y: 672px` and `--caption-max-w: 660px` inline on `<html>`
- injects `.caption{left:120px !important;right:300px !important}`, because core sets `left:0;right:0` inline
- hard-codes the zone numbers for its own layout

A sequence must not do this in production. It belongs in tokens and the captions layer.

## Caption measurements

Font: IBM Plex Sans Thai at 52px, measured in the HyperFrames Chrome on the composition page itself. `tools/measure.ts` lays every cue out on three plates. The sweep uses core `segmentTexts` and `chunkCaptions`; the 38 sweep reproduces the CLI's 14 cues exactly.

**Lines per cue:**

| maxGraphemes | cues | proposed plate 660 (text 596) | frame-centred 480 (text 416) | stock 920 (text 856) | widest one-line text | watched splits at cue boundaries |
|---|---|---|---|---|---|---|
| **38** (rendered) | 14 | 1L×2, **2L×12**, 3L×0 | 1L×1, 2L×2, **3L×11** | 1L×6, 2L×8 | **1107 px** (36 g) | `108,000\|ล้าน`, `data\|center`, `Jensen\|Huang` |
| 34 | 15 | 1L×4, 2L×11 | 1L×1, 2L×3, 3L×11 | 1L×7, 2L×8 | 1014 px (33 g) | `data\|center` |
| 30 | 18 | 1L×4, 2L×14 | 1L×3, 2L×10, 3L×5 | 1L×16, 2L×2 | 871 px (29 g) | none watched. But `ตัว\|เลขที่` (the word ตัวเลข split across cues: newmm segments `ตัว`+`เลขที่`) and `ไม่\|กี่` |
| 26 | 18 | 1L×4, 2L×14 | 1L×1, 2L×15, 3L×2 | 1L×18 | 799 px (26 g) | none watched. In-plate wrap `ล้าน/ดอลลาร์` (proposed) and `Jensen/Huang` (480 plate) |
| 22 | 23 | 1L×15, 2L×8 | 1L×5, 2L×18 | 1L×23 | 701 px (22 g) | `ล้าน\|ดอลลาร์`, plus wraps `data/center` and `Jensen/Huang` on the 480 plate |

- **Widest cue against the union safe width.**
  - At 38 the widest cue is 1107 px on one line. The union is 768 wide (top half) and 660 wide (caption band), so in 9:16 **every cue over ~20 graphemes is 2 lines**.
  - Width per grapheme runs 26–31 px. The text box (596) holds ~19–23 graphemes per line.
  - Headroom at 38: the worst cue is 1107 px against 2 × 596 = 1192 px of two-line capacity, about 7 %. Wrapping at word boundaries wastes part of each line, so a 38-grapheme cue heavy in wide Latin could reach 3 lines.
  - Not observed here: **unverified risk**, see P1 item (c).
- **Plate geometry (proposed).**
  - 2 lines: 660 × 192, y 1056–1248.
  - 1 line: 106 tall, y 1142–1248, shrink-wrapped and centred at x = 450.
- **`thai-word-broken`:** none, on any plate or limit, and the audit reports 0.
- **Wraps inside the 38 plate:** none splits a watched pair. Line 1/2 breaks fall at word boundaries such as `Nvidia/ทำ`, `อยู่/แถว` and `มากกว่า/ตัว` (ตัวเลข stays whole).
- **Weak but legal break at 38:** `guidance ของ | ไตรมาสหน้า` ends a cue on a function word.
- **Number + unit on screen too.** The label `รายได้ 2 ไตรมาส 108,000 ล้านดอลลาร์` wraps `ล้าน/ดอลลาร์` in the 660 px card (598 px text width). The headline `ทำไม Nvidia ตัวเดียวลากทั้งตลาดได้` at `--fs-title` 96 px in 768 px wraps to 3 lines, as `ตัว/เดียว` and `ตลาด/ได้`, because newmm segments ตัวเดียว as two words. `ctx.text.th` wrapping has the same keep-together gap as the chunker.

## Findings for P1 item 3 (9:16 ready: tokens + audit)

a. **Tokens.**
   - Add the asymmetric tokens above, plus the rail pair.
   - Keep `--safe-x`/`--safe-y` only as 16:9 aliases, or drop them.
   - The tokens.css rule (plain literals) still holds.

b. **Captions layer** (`core/src/runtime/captions-layer.ts`).
   - Position the plate with `bottom: var(--safe-bottom)`, `left: var(--safe-left)` and `right: var(--safe-rail-right)`, not `left:0;right:0;margin:auto`.
   - Whether the plate is centred at 450 or left-aligned at 120 is a look call for S3. Either way, a frame-centred plate cannot exceed 480.

c. **Audit** (`core/src/runtime/audit.ts`).
   - `caption-outside-safe-area` must use the four insets plus the rail.
   - The audit must also check **every** visible text box, not only the caption: stock passed with a headline inside two top zones.
   - Proposed new issues:
     - `caption-lines > 2`
     - `text-overlaps-caption`: label vs caption plate. The audit misses this today. Here the proposed label ended 8 px above the plate.
   - The first proposed run is a real example: a chip aligned to the 888 edge landed under a 3-line headline at y 787–849 and crossed TikTok's rail by 8 px. Only the numeric zone check caught it.

d. **Chunker keep-together** (`core/src/captions/chunk.ts` `canBreak`).
   - Treat a space between two non-Thai tokens (`data center`, `Jensen Huang`) as non-breaking.
   - Treat number + space + unit word (`ล้าน`, `พันล้าน`, `ดอลลาร์`, `บาท`; `%` is already covered) as non-breaking.
   - Better still: a project keep-together list, such as a lexicon-like `keep.txt`.
   - The same groups should become one nowrap span in `ctx.text.th`, so on-screen wraps respect them.
   - Trade-off: long English phrases become one unit, possibly over max, and get a cue of their own.

e. **Measured caption budget.** Grapheme count is only a proxy (26–31 px each here). A px budget would be more robust: measure in Bun with the font metrics, or let `check` flag a cue over 2 lines. Otherwise keep 38 and rely on (c).

f. **`ctx.safe`.** Expose the safe area (top, bottom, left, right, rail) to sequences, so the kit and shots stop hard-coding numbers, as this spike had to.

g. **Dictionary.** Words newmm mis-segmented in this text: `ตัวเดียว` (→ ตัว+เดียว), `เทรน` (→ เท+รน), `ตัวเลข` (→ ตัว+เลขที่ in `ตัวเลขที่`). These are candidates for `core/thai/dict.txt` or a channel `dict.txt`. Not tested whether a dict entry fixes `ตัวเลขที่` (newmm's maximal matching may still prefer `เลขที่`).

## Findings for S3 (look)

- **The text canvas is small.**
  - Above the captions, usable text space is x 120–888 × y 288–1056: 768 × 768, narrowing to 660 wide below y = 840. A 1-line caption gains 86 px of height.
  - Backgrounds, footage and graphics may run full-bleed: the zones constrain text and key information only.
- **`--fs-title` 96 px is big for 9:16.** A Pūd-style question headline (~33 graphemes) takes 3 lines and ~475 px of the 768 px band. Test 72–80 px in S3; this is a suggestion, not measured.
- **Mind the right edge.** Anything right-aligned that reaches y ≥ 840 must stop at x = 780: chips, labels, a chart's right axis.
- **The captions sit off-centre** (centre x = 450) unless S3 accepts a 480 plate at ≈22 graphemes. Judge the look of that offset in the style frames.
- **Two lines is the default caption height** (192 px). Content above must leave the band y 1056–1248 clear, or use the overlap audit once P1 adds it.

## Not verified / open

- **All official figures are ads specs.** No official organic UI figure was found for TikTok, Reels or Shorts. Organic UI (long captions expanded, music line, Shorts title/channel row) may differ in either direction. Check on a real phone with a test upload before the first publish.
- **The two official TikTok files disagree on the button rail.**
  - Anchor file: right 240 from y = 360 (at 1080).
  - Standard file: right 300 from y = 840.
  - This is not an anchor effect. I used the standard file: the help page tells all non-Arabic regions to download it, and the anchor templates show an older-looking app UI. That is a judgement call.
  - The conservative reading would also cap text at x ≤ 840 for y 360–840, which cuts into the headline band.
- **TikTok, other:**
  - The standard template does not say which caption length its 440@1280 bottom assumes. The anchor template shows ~67 px@1080 more per caption line, so keep post captions short.
  - The blue side band has no legend; it is treated as a zone.
- **Meta:** the quotes are model-extracted (WebFetch), because curl got Meta's error page. Two locales agree on 14/35/6. The related help page body (help/980593475366490) could not be read.
- **YouTube:** the figure is Google Ads' "YouTube | Vertical Video Ads" safe zone, not organic Shorts.
- **38-grapheme headroom:** 7 % on this text. A Latin-heavy 38-grapheme cue was not tested.
- **The audio was not listened to.** Whether v4 reads `108,000`, `74%` and the English terms correctly in Thai context was outside this spike's scope.

## Files

`project/finance-shorts/spikes/s2-vertical/`:

- **Deliverables**
  - `safe-zones.md`: sources, quotes, px rects, union
  - `safe-overlay.png`: 1080×1920 RGBA. Per-platform dashed boundaries, the union L-shape filled faintly, zones hatched, legend at the bottom (y ≥ 1694). Source: `tools/safe-overlay.html`
- **Clip**
  - `video.yaml` (proposed), `video-stock.yaml` (baseline)
  - `sequences/s01-vertical.ts`
- **Tools**
  - `tools/measure.ts`: zone and overlap check per still, plus the caption sweep. Writes `out/measure-proposed.json` and `out/stock/measure-stock.json`
  - `tools/sweep-text.ts`: quick chunk sweep of a text file, used to place the risky terms
  - `tools/shot.ts`: puppeteer screenshot
  - `tools/composite.sh`: overlay onto stills
- **Proposed run output**
  - `out/check/` (20 stills + report.json), `out/overlay/` (stills with the overlay)
  - `out/s2-vertical-proposed.mp4` / `.srt`, `out/timing.json`, `out/mp4-frames/`
- **Baseline run output**
  - `out/stock/check/`, `out/stock/overlay/`

Reproduce (from the animationTool root):

```sh
ANIMTOOL_TTS_CONCURRENCY=1 bun core/src/cli/anim.ts check  project/finance-shorts/spikes/s2-vertical/video.yaml --out project/finance-shorts/spikes/s2-vertical/out
ANIMTOOL_TTS_CONCURRENCY=1 bun core/src/cli/anim.ts render project/finance-shorts/spikes/s2-vertical/video.yaml --quality draft --out project/finance-shorts/spikes/s2-vertical/out
ANIMTOOL_TTS_CONCURRENCY=1 bun core/src/cli/anim.ts check  project/finance-shorts/spikes/s2-vertical/video-stock.yaml --out project/finance-shorts/spikes/s2-vertical/out/stock
ANIMTOOL_TTS_CONCURRENCY=1 bun project/finance-shorts/spikes/s2-vertical/tools/measure.ts project/finance-shorts/spikes/s2-vertical/video.yaml project/finance-shorts/spikes/s2-vertical/out proposed
(cd project/finance-shorts/spikes/s2-vertical && tools/composite.sh out/check out/overlay)
```
