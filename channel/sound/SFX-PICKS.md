# SFX picks: finance-shorts, look B "print" (2026-11-16)

This is the evidence-based choice of one sound per role. The tool is `tools/sfx-mcp` and the briefs are in `roles.yaml`.

**Status (final, 2026-11-16 v4; wired in and accepted by Shin):**
- Wired in through `channel/sound/sfx.yaml` and `ep01-nvidia/sfx.yaml`, both pointing at `picked/<role>.wav` with `{ normalize: false }` at sfx bus −8. Rendered as `ep01-nvidia/out/ep01-nvidia-final-v4.mp4`.
- **Controller overrides of this report** (RULINGS R25):
  - **whoosh** baked 1.4 dB quieter into `picked/whoosh.wav`, so it sits at −9.4, the level Shin called OK, not −8.
  - **chip_in = none** (`picked/silence.wav`, 50 ms). The HOLD below is resolved that way, and `picked/chip_in.wav` (C3) is kept but unused.
- Most ear numbers come from **`gemini-3-flash-preview`**; the pro ear (`gemini-3.1-pro-preview`) hit its daily quota mid-run. Optionally run `audition/selection/pro-recheck.py` once the quota resets. If it flips a pick, swap the file and re-render; nothing else changes.
- The per-role text below is the selection agent's original report. Its level figures for whoosh predate the −1.4 dB re-level.

## Picks

"vs speech" means the effect's maximum momentary loudness minus the speech's gated loudness around the cue: `sfx_in_context` `relativeDb`, the scale used in `roles.yaml`.
- **Today** is where the current v3 sound sits on that scale, at its own ep01 cues and at the engine's v3 settings.
- **Picked** is the median over all of the role's ep01 cues. It is measured through the engine's own mix path, rebuilt as described under "Level calibration".

"In context" gives two readings at the same level:
- **lm:** the source level-matched to the target. This reading entered the ranking.
- **eng:** the shipped `picked/<role>.wav` at its engine gain.

The flash in-context ear swings between calls at an identical level, so only "heard" and masksSpeech are stable. sticksOut and context fit are weak evidence; see "The ear changed mid-run".

| role | winner | source / licence | today → picked (dB vs speech) | key evidence | runner-up |
|---|---|---|---|---|---|
| whoosh | **"Page Turn 01"**, LilMati, Freesound 397548 | recorded foley, **CC0** | −9.4 → **−7.5** (target −8) | pro 3/3: fit 10, vocalLike 1, no negatives. Flash 3 runs: fit 9, vocal 1, no negatives. In context: lm masks 1 / sticks 2 / fit 9.5; eng masks 2 / sticks 5 / fit 5. 67 % above 300 Hz, unpitched, audible 0.38 s. Reaches the target with its peak at −2 dBFS. 81 ratings at 4.8, 4,156 downloads. | today's `whoosh.wav` (9.25; pro fit 10; passes) |
| card_in | **"SlidePaperOnPaper"**, Korczu, Freesound 648387 | recorded foley, **CC0** | −3.7 → **−9.3** (target −10) | Flash 3 runs: fit 9, vocal 1, no negatives ("a card slid across a table"). In context: lm masks 1 / sticks 2 / fit 9.5; eng masks 1.5 / sticks 5 / fit 5.5. 98 % above 300 Hz, audible 0.45 s. | Freesound 843344 "Card slide" (BapttX, CC0), high-passed 200 Hz (9.30) |
| chart_draw | **"Sharpie marker drawing circle 01"**, elliott.klein, Freesound 321137 | recorded foley, **CC0** | +5.7 → **−9.7** (target −10) | Flash 3 runs: fit 9, vocal 1, no negatives ("a felt-tip marker on paper"). In context: lm masks 1 / sticks 2 / fit 10; eng masks 2 / sticks 5 / fit 5.5, and after the 50 ms head trim masks 1.5 / sticks 2.5 / fit 9.5. 99.8 % above 300 Hz, unpitched, audible 0.54 s. 44 ratings at 4.8, 5,341 downloads. | D7 highlighter swipe (ElevenLabs, 9.05) |
| number_tick | **T2 "soft typewriter key"** | ElevenLabs (audition) | +2.1 → **−13.4** (target −12; peak-limited, see below) | Flash 3 runs: fit 9, vocal 2, no negatives. **Pro 3 runs: fit 7, vocal 3, no negatives** ("pencil tap"). In context: masks 1, sticks 2.5, fit 10; at the engine level: masks 1, sticks 3, fit 9. Audible 0.075 s, 98 % above 300 Hz. | Freesound 469987 paper tap (aabbccddee123, CC0), high-passed 200 Hz (8.95) |
| chip_in | **HOLD: don't wire yet.** C3 "label pressed" is prepared. | ElevenLabs (audition) | −5.0 → **−12.0** (target −12) if wired | Flash 3 runs isolated: fit 9, no negatives ("flicking a thick paper tab"). **In context the flash ear splits:** 5 of 8 runs hear "an electronic chirp / UI blip", and context fit swings from 2 to 10 at the same level. **The shipped file at engine gain fails the context gate** (sticksOut 7, UI blip in both runs); 2 of its 4 context pairs fail. No pro answer. | Freesound 590303 "docket_29" (MrFossy, CC0, 8.45); its context runs split the same way |
| stamp | **"Stamp"**, kermite607, Freesound 362623 (first hit only) | recorded foley, **CC0** | −14.1 → **−9.8** (target −10) | Flash 3 runs: fit 9, vocal 2, no negatives ("a muted thud, a stamp on a stack of paper"). In context: masks 1, sticks 2, fit 9; at the engine level: masks 1.5, sticks 2.5, fit 9.5. 76 % above 300 Hz, audible 0.16 s. | Freesound 362624 "Stamp" (same author, other take, CC0), high-passed 200 Hz (9.20) |

**"None":** no role came out "none".
- whoosh, card_in, chart_draw, number_tick and stamp each have a winner that passes the rule set before ranking.
- **chip_in is on HOLD, which is not "none".**
  - Its isolated evidence is good.
  - In context the flash ear can't settle it: at the same level it called the v3 chip, a pure 525 Hz tone, "a sticker snap".
  - The pro re-check decides. If pro also hears C3 as a blip in context, make chip_in "none": there are only 2 cues in ep01, and the source chip is a visual that already lands on its number's own cue. The runner-up has the same in-context split.

**Two level flags.** These come from the brief's targets, not from the picks:
- **whoosh at −8 dB is 1.4 dB *hotter* than today's whoosh,** the one Shin called OK (−9.4 on the same scale). To keep today's level, give the whoosh events `gainDb: -1.4`, or bake 1.4 dB less into `picked/whoosh.wav`.
- **stamp at −10 dB is 4.1 dB hotter than today's v3 stamp.** The v3 stamp has 0 % of its power above 300 Hz, though, so on a phone it barely plays today, and the new stamp will be clearly heard.
- Every other role drops by 6 to 16 dB, chart_draw the most (+5.7 → −9.7). This is what "too loud" was about.

## Why, per role

**whoosh: page turn 397548.**
- Leaders on 3-run medians: 397548 at 9.35, today's synth whoosh at 9.25, page turn 484968 at 9.10.
- Both ears hear 397548 as a clean page turn.
- **The deciding reason is measured: 484968 can't reach the level.**
  - Its crest factor is 26 dB. Landing at −8 would take +4.45 dB, which puts its peak at +2.6 dBFS.
  - Capped at −1 dBFS, it ends up about 3.6 dB under target, and its placed peak would sit in the master limiter.
  - 397548 reaches −8 with its peak at −2 dBFS.
- 397548 is also the most proven file in the search: 81 ratings against 484968's 8.
- The in-context difference (sticksOut 2 vs 4.5) is not used; that reading is too noisy.
- **Today's whoosh checked out fine:** pro fit 10 in 3 of 3 runs, and it passes everything. One flash run heard it as faintly vocal (vocal spread 6). It is the fallback.
- `sfx_rank` (call A only, 2 runs) put 484968 first by 0.01. The third run reversed it, and I follow the 3 runs.
- The ears disagree on FS 442857: flash says gulp in 2 of 2 runs, pro says clean in 3 of 3. It fails here either way.

**card_in: paper slid on paper, 648387.**
- Three CC0 recordings sit within 0.1 points: 648387 at 9.35, 843344-hp200 at 9.30 and 470189-hp200 at 9.25. Any of the three is defensible.
  - 648387 has the top score.
  - It is unprocessed: no high-pass needed.
  - 98 % of its power is above 300 Hz.
- **Watch:** the preview is very quiet (peak −41 dBFS), so it carries +25.8 dB of gain. Listen for hiss.
- 470189-hp200 is the shortest (0.16 s) and is literally "a photo slid on wood". Swap it in if 648387's 0.45 s feels long.
- Today's `card_in.wav` fails:
  - 93 % of its power is under 300 Hz;
  - the flash ear heard a gulp in 1 of 2 calibration runs;
  - the earlier trial heard "swallow".

  The old ElevenLabs card_in is a gulp in 2 of 2 flash runs.
- The trial's pro pick K1 still passes (9.05), but one of its flash runs heard "a tongue click".

**chart_draw: Sharpie marker 321137.**
- A real felt-marker stroke, the strongest leader in any role:
  - 9.40 against 9.05 for D7;
  - clean in every run;
  - in-context fit 10.
- The v3 sound is rejected by the hard gate: a pitched glide of +48.9 semitones (383 → 6476 Hz) and audible 1.48 s. That is the measured "ปิ้ว", and it sits at +5.7 dB over the voice today.

**number_tick: T2.**
- T2 is the only tick that both ears call clean: pro fit 7 and vocal 3 over 3 runs, flash fit 9.
- Flash scored T1 highest (9.43), but **pro vetoes it**: a UI blip in 3 of 3 runs, vocalLike 6, "a tongue click". This is exactly the blind spot the flash calibration showed.
- The best CC0 tick, 469987-hp200, is 0.40 behind, which is not a tie.
- The v3 tick fails three ways:
  - the length gate (audible 0.48 s);
  - pro hears "an electronic double beep", UI blip 3/3;
  - it sits at +2.1 dB over the voice today.

**chip_in: on HOLD, with C3 prepared.**
- Isolated, C3 is the best paper click: 9.25 against 8.45 for the best CC0.
- At the level that entered the ranking, it passed in context (masks 1, sticks 2, fit 8.5).
- The shipped file at engine gain failed the context gate: sticksOut 7 and UI blip in both runs. A fresh pair at each level split again.
- The v3 chip measures as a clean 525 Hz tone, but flash passed it as "a pen click" (isolated) and "a sticker snap" (in context). That is flash's tone blind spot. So flash can neither clear nor condemn C3 in context, and the pro re-check decides.
- The re-check dry run on flash (`audition/selection/recheck-gemini-3-flash-preview/`) FLAGs C3 and passes the other five winners and all six runners-up.

**stamp: kermite607 "Stamp" 362623, first hit only.**
- 362623 (9.30) and the other take of the same session, 362624-hp200 (9.20), are a CC0 tie; 362623 has the higher score and needs no filtering.
- `sfx_rank` (2 runs) picked S1, an ElevenLabs file, but its third run heard a gulp, which drops it to 8.50.
- S3 and FS 362622 are rejected as gulps in 2 of 2 runs.
- The v3 stamp fails:
  - 100 % of its power is under 300 Hz;
  - audible 0.6 s, over the 0.4 s maximum.

## Level calibration (exactly how)

`picked/<role>.wav` is built for **`{ path: picked/<role>.wav, normalize: false }` at sfx bus `gainDb: -8`**. Every ep01 event has a placement gain of 0, which was checked: all 46 events resolve to −8.

The mapping comes from core's `sfx-track.ts` and `mix.ts` `finalizeAudio`, the same path the earlier pass rebuilt bit-exactly:
1. With `normalize: false`, the file is summed into the premix at file + (−8 dB), with no peak normalisation.
2. The whole premix (narration, ducked bed and SFX) then gets one gain, G = output I − premix I. That is the limiter's pre-gain plus a linear loudnorm to −14 LUFS. For ep01 without SFX, G0 = **+7.27 dB** (premix −21.19 → −13.92 LUFS).
3. The tool's background is that final no-SFX mix. So at cue k: `rel_k = M + g − 8 + G0 − BG_k`.
   - M is the source's maximum momentary loudness;
   - g is the gain baked into the file;
   - BG_k is the background's gated loudness over the 6 s around the cue.
4. **g = target + 8 − G0 + median_k(BG_k) − M**: the median over all of the role's ep01 cues lands on the target. The sample peak is capped at −1 dBFS.

**Verification, two ways:**
- **Engine path, no ear:**
  - `selection/calibrate.ts` rebuilds the whole ep01 mix with core's `buildSfxTrack` and `finalizeAudio` (via `audition/episode.ts`), all six picks swapped in, and finds its own G1 = 7.25.
  - It subtracts the no-SFX mix scaled by 10^((G1 − G0)/20); what is left is the SFX bus as it sits in the final mix.
  - Each event's level is that residual's maximum momentary loudness near the cue, minus the cue's background.
- **The tool itself:** `sfx_in_context` on each picked file at fixed `gainDb = −8 + G0 = −0.73` (no peak normalisation), at the role's cue.

| role | target | source M (LUFS) | cue background median (LUFS) | baked gain | peak-cap shortfall | file peak (dBFS) | file M (LUFS) | engine path: median (min to max over cues) | tool at the cue |
|---|---|---|---|---|---|---|---|---|---|
| whoosh | −8 | −25.59 | −13.95 (12 cues) | +4.37 | 0 | −2.02 | −21.22 | −7.51 (−8.91 to −6.02) | −8.04 |
| card_in | −10 | −48.66 | −13.61 (7 cues) | +25.78 | 0 | −15.19 | −22.88 | −9.32 (−10.43 to −8.84) | −10.00 |
| chart_draw | −10 | −33.65 | −13.94 (7 cues) | +10.44 | 0 | −14.96 | −23.21 | −9.74 (−10.34 to −8.75) | −10.00 |
| number_tick | −12 | −25.47 | −13.74 (7 cues) | 0.00 | **0.46** | −1.00 | −25.47 | **−13.42** (−14.38 to −11.73) | −12.45 |
| chip_in | −12 | −24.57 | −14.30 (2 cues) | −1.00 | 0 | −3.55 | −25.58 | −12.03 (−12.76 to −11.31) | −11.93 |
| stamp | −10 | −23.57 | −14.12 (10 cues) | +0.17 | 0 | −2.26 | −23.40 | −9.84 (−12.12 to −8.54) | −9.96 |

**Reading the table:**
- Across a role's cues the level spreads by about ±1.5 dB, because the speech level varies from window to window.
- chart_draw's picked copy has the first 50 ms of dead air cut (`headCutS` in its sidecar), so the cue hits the stroke, not silence. The evaluated candidate and its ear answers are the untrimmed file; the loud part, and so its loudness, is unchanged.
- The engine path reads up to 0.7 dB hotter than the prediction. That gap comes from where the 400 ms loudness blocks fall and from the master limiter.
- **number_tick lands 1.4 dB under target.** T2's crest factor is 23 dB:
  - its peak hits the −1 dBFS cap in the file;
  - in the final mix it would peak at about −1.7 dBFS, above the limiter's −2.65 dBFS ceiling, so the limiter shaves it.

  If −12 is a must, raise the number_tick placement gain by about +1.4 dB and accept more limiting. Quieter is in line with "too loud".
- **Short sounds** (the tick at 75 ms, chip_in at 70 ms) are measured as one zero-padded 400 ms block. Over their own length they are about 7 dB hotter than the number says, which is why their placed peaks are given.

To wire it in, use something like this in `ep01-nvidia/sfx.yaml` (left for the controller):

```yaml
whoosh:      { path: ../channel/sound/picked/whoosh.wav, normalize: false }       # or gainDb -1.4 on its events to keep today's level
card_in:     { path: ../channel/sound/picked/card_in.wav, normalize: false }
chart_draw:  { path: ../channel/sound/picked/chart_draw.wav, normalize: false }
number_tick: { path: ../channel/sound/picked/number_tick.wav, normalize: false }
# chip_in:   { path: ../channel/sound/picked/chip_in.wav, normalize: false }      # HOLD until pro-recheck.py passes it (else drop chip_in)
stamp:       { path: ../channel/sound/picked/stamp.wav, normalize: false }
```

## How this was decided

**Roles and briefs:** `roles.yaml`. Each role is a ready `role` argument for `sfx_rank`, and all six share four negatives:
- a gulp or swallowing sound;
- a rising sine sweep "piew";
- an electronic UI blip or notification;
- cartoon.

**Candidates:** 8 to 13 per role, 67 in total. The full list is in `audition/selection/manifest.json`.
- **Existing:** the ElevenLabs and synth audition files (`audition/candidates/<id>.wav`, already trimmed), the v3 sound for each role, and today's `whoosh.wav` and `card_in.wav`.
- **Freesound:**
  - CC0 only, 2 to 4 queries per role, sorted both by rating and by downloads (`audition/selection/search/`).
  - The top hits that also looked like a single event were fetched as HQ mp3 previews into `audition/freesound/`: 28 sounds.
  - Each was trimmed to its event: leading silence cut, and only the first hit kept when there were several. A 3 ms fade-in and a 20 ms fade-out stop the cuts from clicking.
  - `selection/trim.ts` made the trims and recorded each one in the sidecars (`trim`, `trims`).
  - The duration filter is the role's maximum, except for stamps: CC0 stamps of 0.4 s or less returned only 2 unrelated sounds, so stamps were searched up to 1.5 s and trimmed to the first hit.
- **High-passed variants:** 8 of the best-rated recordings had most of their power under 300 Hz, from desk thump or mic rumble. Each got a 200 Hz high-passed copy (`*.trim.hp200.wav`, 4th order), so real foley stays in without the low end that risks the gulp read.

**Evidence per candidate.** All of it goes through `bun tools/sfx-mcp/cli.ts`; the drivers are in `audition/selection/`.
1. **`sfx_measure`, on all 67.** Candidates that fail on measurement alone got no ear calls, because of the quota:
   - a pitched glide over 3 st;
   - audible longer than the role's maximum;
   - under 50 % of power above 300 Hz.

   That covered 18 role entries, among them the v3 chart_draw, tick and stamp, today's `card_in.wav`, D3 for whoosh, and the low-frequency originals of the high-passed variants. Five of them have pro answers from before the cap. `sfx_rank` still listened to all of them with flash; see `rank-<role>.md`.
2. **`sfx_listen`, 3 runs:** the 2 runs of call A, plus the first run of call B. Call B ran in a separate cache, so it is a fresh answer. The table reports the median and the spread (max − min). Call B was spent only on candidates still passing.
   - Ear spread is large, as expected. Single scores move up to 6–8 points between runs (for example K1's fit 9 ± 5, D7-as-whoosh's fit ± 7), and the tables print every spread.
3. **`sfx_in_context`:** at one real ep01 cue per role, with speech running at the cue and a window loudness near the role's median.
   - The background is ep01's narration and bed without any SFX (`audition/sfx-mcp/work/nosfx.mix.wav`, rebuilt from core by `audition/episode.ts`).
   - Each candidate is level-matched to the role's target.
   - The cues are `audition/selection/cues.json`. The cue list comes from `ep01-nvidia/out/report.json`; there is no `out/build/report.json`.
4. **`sfx_rank`:** run per role on all candidates, with the same cue and the flash ear (`audition/selection/rank-<role>.md`, `results/rank-<role>.json`). It scores call A's 2 runs and applies no pro veto, so it disagrees with the 3-run evidence on whoosh, number_tick and stamp, as explained per role above.

**Pass rule.** It was fixed before ranking, in `selection/aggregate.py`. A candidate passes when:
- the tool's hard gates pass: licence, glide, isolated median vocalLike ≥ 6, audible length;
- the median fit is ≥ 6;
- no negative is heard in 2 or more runs;
- at least 50 % of its power is above 300 Hz;
- in context it is heard, with masksSpeech ≤ 4 and sticksOut ≤ 5.

**Pro veto:** where pro answers exist, a negative pro hears in 2 or more runs, or a pro median vocalLike ≥ 6, also fails the candidate.

**Score:** `sfx_rank`'s own formula, fed the medians.

**Tie rule.** Among sounds within 0.3 points, prefer CC0. Between CC0 sounds, the higher score wins.
- I first wrote "then more energy above 300 Hz". Taken literally, that would have decided whoosh (0.74 vs 0.67) and card_in (1.00 vs 0.98) on immaterial share differences, with every share well above 0.5.
- So the share now breaks only a near-exact tie, or one involving a sound close to the 0.5 line. I am stating that change here rather than hiding it.

### The ear changed mid-run: read this before trusting a number

**What happened:**
- The tool's default ear, `gemini-3.1-pro-preview`, hit its **Tier-1 cap of 250 requests per day per model** during this pass. The cap was shared with the earlier sfx-mcp trial. About 38 requests went on a third listen call that I later dropped.
- The API said the reset is about 20 h away. Every other "pro" alias shares that bucket, `gemini-2.5-pro` returns 404 on this key, and the omni flash models refuse inline WAV.

**Flash ears were calibrated before use** (`audition/selection/calib/`), on references with known answers and the same briefs:

| reference | expected | gemini-3.8-flash | gemini-3.7-flash | **gemini-3-flash-preview** |
|---|---|---|---|---|
| old ElevenLabs card_in (owner: gulp) | gulp | missed (fit 10 / 7) | missed | **gulp 2/2, vocalLike 8 / 7** |
| today's `card_in.wav` (trial: still a gulp) | gulp | gulp 1/2 | missed | **gulp 1/2** (pro under this brief: 0/6) |
| v3 number_tick (pro: electronic beep) | UI blip | missed ("papery tap", fit 9) | missed | **UI blip 2/2, fit 2 / 3** |
| T1 (pro: "tongue click", vocalLike 6) | blip or vocal | missed | missed | **missed** |
| T2, FS 168102, FS 346835 (pro: clean) | clean | clean | clean | clean, except one run that heard FS 168102 as a gulp |

**What that means:**
- `gemini-3-flash-preview` is the **ranking ear for every role**: one ear per ranking, never mixed.
- Pro answers exist for all whoosh and number_tick candidates and for part of card_in. There they are a second witness and a veto, and the veto removed T1.
- Flash's blind spots are short pops (T1) and clean tones (the v3 chip).
- **The flash in-context ear is noisy.** The same file at the same level got context fit 9.5 in one call and 5 in another, and C3 got 10 and 2. Read the in-context columns as "heard, not masking", not as a verdict on character.

**Before wiring, run the pro re-check:**

```
python3 -I project/finance-shorts/channel/sound/audition/selection/pro-recheck.py
```

- It takes about 50 requests.
- Each winner and runner-up gets a pro listen, and each winner is heard at its exact calibrated engine level.
- Any FLAG reopens that role.
- The script has been dry-run with `EAR_MODEL=gemini-3-flash-preview` (output `audition/selection/recheck-gemini-3-flash-preview/`), almost all of it from cache. It FLAGs only chip_in.
- After that, Shin listens.

## Other caveats

- Freesound gives previews only (about 128 kbps mp3). They are fine for short effects under a voice, but for masters download the originals by hand and re-run `trim.ts` and `calibrate.ts`. The trims and gains are recorded.
- A candidate that fails on measurement is still a "fail" even where an ear liked it. Examples are FS 632474 (the pencil-on-paper tap, 23 % above 300 Hz) and K3; their high-passed copies are the version tested.

## All candidates

Generated by `audition/selection/tables.py` from `audition/selection/results/summary.json`.

- Score is `sfx_rank`'s formula with 3-run medians.
- "Pro" is the 3.1-pro ear, where it exists.
- In context: "heard" is out of 2 runs; masks and sticks are means.
- "Not listened" means the candidate failed on measurement first.

#### whoosh: all candidates (target -8 dB vs speech, max 0.6 s, cue b03.sfx[1] at 25.33 s)

| candidate | source | verdict | score | flash fit / annoy / vocal / tonal (median, spread) | flash negatives | pro fit / vocal (median) | pro negatives | audible s | >300 Hz | in context (flash): heard / masks / sticks / fit | why not |
|---|---|---|---|---|---|---|---|---|---|---|---|
| FS 397548 | CC0 Freesound | pass | 9.35 | 9 / 2 / 1 / 1 (n3, fit ±2, vocal ±1) | - | 10 / 1 (n3) | - | 0.38 | 0.67 | 2/2 / 1 / 2 / 9.5 | - |
| whoosh v3 (current synth) | synth | pass | 9.25 | 9 / 2 / 3 / 1 (n3, fit ±6, vocal ±6) | - | 10 / 1 (n3) | - | 0.32 | 1.00 | 2/2 / 1.5 / 2.5 / 9.5 | - |
| FS 484968 | CC0 Freesound | pass | 9.10 | 10 / 2 / 2 / 2 (n3, fit ±1, vocal ±1) | - | 10 / 1 (n3) | - | 0.20 | 0.74 | 2/2 / 1 / 4.5 / 6 | - |
| FS 346835 | CC0 Freesound | fail | 8.20 | 10.0 / 2.0 / 1.0 / 1.5 (n2, fit ±0, vocal ±0) | - | 10 / 1 (n3) | - | 0.45 | 0.99 | 2/2 / 1.5 / 8 / 1 | sticksOut 8 |
| FS 164678 | CC0 Freesound | fail | 6.15 | 5.0 / 4.0 / 6.0 / 2.0 (n2, fit ±8, vocal ±6) | gulp 1/2 | 9 / 1 (n3) | - | 0.24 | 0.98 | 2/2 / 1.5 / 5 / 5.5 | vocalLike 6.0; fit 5.0<6 |
| FS 442857 | CC0 Freesound | fail | 4.17 | 1.5 / 5.0 / 8.5 / 3.0 (n2, fit ±1, vocal ±1) | gulp 2/2 | 10 / 1 (n3) | - | 0.55 | 0.87 | 2/2 / 1 / 4 / 5.5 | vocalLike 8.5; fit 1.5<6; negative a gulp or swal 2/2 |
| D7 highlighter swipe | ElevenLabs | fail | 4.08 | 5.5 / 3.0 / 4.0 / 3.5 (n2, fit ±7, vocal ±4) | gulp 1/2, piew 1/2, UI blip 1/2, cartoon 1/2 | 10 / 1 (n3) | - | 0.29 | 1.00 | 2/2 / 2 / 5.5 / 5 | fit 5.5<6; sticksOut 5.5 |
| D3 paper sheet slide | ElevenLabs | fail | - | not listened | - | 2 / 1 (n3) | - | 0.79 | 1.00 | - | audible 0.79>0.6; no flash ear (measurement fail, not listened) |

#### card_in: all candidates (target -10 dB vs speech, max 0.6 s, cue b05.sfx[1] at 45.19 s)

| candidate | source | verdict | score | flash fit / annoy / vocal / tonal (median, spread) | flash negatives | pro fit / vocal (median) | pro negatives | audible s | >300 Hz | in context (flash): heard / masks / sticks / fit | why not |
|---|---|---|---|---|---|---|---|---|---|---|---|
| FS 648387 | CC0 Freesound | pass | 9.35 | 9 / 2 / 1 / 1 (n3, fit ±1, vocal ±1) | - | - | - | 0.45 | 0.98 | 2/2 / 1 / 2 / 9.5 | - |
| FS 843344 hp200 | CC0 Freesound | pass | 9.30 | 9 / 2 / 2 / 2 (n3, fit ±1, vocal ±1) | - | - | - | 0.27 | 0.62 | 2/2 / 1 / 2 / 9 | - |
| FS 470189 hp200 | CC0 Freesound | pass | 9.25 | 9 / 2 / 1 / 2 (n3, fit ±1, vocal ±0) | - | - | - | 0.16 | 1.00 | 2/2 / 1.5 / 2.5 / 9.5 | - |
| K1 card slid onto desk | ElevenLabs | pass | 9.05 | 9 / 2 / 2 / 2 (n3, fit ±5, vocal ±6) | - | 7 / 3 (n3) | - | 0.09 | 0.89 | 2/2 / 1.5 / 3.5 / 8.5 | - |
| K2 index card dropped | ElevenLabs | pass | 8.05 | 9 / 2 / 2 / 2 (n3, fit ±3, vocal ±3) | gulp 1/3 | 7 / 3 (n3) | - | 0.36 | 0.89 | 2/2 / 1 / 3.5 / 5.5 | - |
| FS 96127 | CC0 Freesound | fail | 7.55 | 8 / 2 / 4 / 4 (n3, fit ±5, vocal ±5) | gulp 2/3 | - | - | 0.07 | 0.91 | 2/2 / 1 / 2 / 10 | negative a gulp or swal 2/3 |
| K4 synth slide + tap | synth | fail | 6.80 | 8.5 / 2.5 / 3.5 / 3.0 (n2, fit ±3, vocal ±5) | gulp 1/2 | 7.0 / 3.0 (n2) | - | 0.11 | 0.94 | 2/2 / 2 / 8 / 1 | sticksOut 8 |
| FS 19244 hp200 | CC0 Freesound | fail | 5.20 | 4.5 / 4.5 / 5.0 / 3.0 (n2, fit ±3, vocal ±6) | gulp 1/2, UI blip 1/2 | - | - | 0.07 | 0.77 | 2/2 / 1 / 5 / 5.5 | fit 4.5<6 |
| card_in v3 (current synth) | synth | fail | - | not listened | - | 5 / 3 (n3) | - | 0.25 | 0.07 | - | >300Hz 0.07<0.5; no flash ear (measurement fail, not listened) |
| K3 thick card placed | ElevenLabs | fail | - | not listened | - | 7 / 3 (n3) | - | 0.23 | 0.40 | - | >300Hz 0.40<0.5; no flash ear (measurement fail, not listened) |
| FS 470189 | CC0 Freesound | fail | - | not listened | - | 7 / 3 (n3) | - | 0.34 | 0.39 | - | >300Hz 0.39<0.5; no flash ear (measurement fail, not listened) |
| FS 19244 | CC0 Freesound | fail | - | not listened | - | - | - | 0.07 | 0.12 | - | >300Hz 0.12<0.5; no flash ear (measurement fail, not listened) |
| FS 843344 | CC0 Freesound | fail | - | not listened | - | - | - | 0.23 | 0.11 | - | >300Hz 0.11<0.5; no flash ear (measurement fail, not listened) |

#### chart_draw: all candidates (target -10 dB vs speech, max 1.2 s, cue b09.sfx[2] at 97.32 s)

| candidate | source | verdict | score | flash fit / annoy / vocal / tonal (median, spread) | flash negatives | pro fit / vocal (median) | pro negatives | audible s | >300 Hz | in context (flash): heard / masks / sticks / fit | why not |
|---|---|---|---|---|---|---|---|---|---|---|---|
| FS 321137 | CC0 Freesound | pass | 9.40 | 9 / 2 / 1 / 2 (n3, fit ±1, vocal ±0) | - | - | - | 0.54 | 1.00 | 2/2 / 1 / 2 / 10 | - |
| D7 highlighter swipe | ElevenLabs | pass | 9.05 | 10 / 2 / 1 / 2 (n3, fit ±1, vocal ±1) | - | - | - | 0.29 | 1.00 | 2/2 / 1.5 / 4.5 / 6 | - |
| D2 pencil line | ElevenLabs | pass | 8.90 | 10 / 3 / 1 / 1 (n3, fit ±1, vocal ±0) | - | - | - | 0.96 | 0.91 | 2/2 / 1.5 / 4.5 / 6 | - |
| FS 173079 | CC0 Freesound | pass | 8.60 | 9 / 2 / 2 / 1 (n3, fit ±8, vocal ±6) | gulp 1/3 | - | - | 0.10 | 0.98 | 2/2 / 1 / 2 / 9.5 | - |
| D1 felt-tip line | ElevenLabs | pass | 8.15 | 9 / 4 / 1 / 3 (n3, fit ±1, vocal ±1) | cartoon 1/3 | - | - | 0.96 | 0.97 | 2/2 / 1.5 / 2.5 / 9 | - |
| FS 321133 | CC0 Freesound | fail | 8.05 | 9.5 / 2.5 / 1.0 / 1.5 (n2, fit ±1, vocal ±0) | - | - | - | 0.41 | 0.97 | 2/2 / 2 / 7 / 1.5 | sticksOut 7 |
| FS 683424 | CC0 Freesound | fail | 6.72 | 5.5 / 3.0 / 3.5 / 3.5 (n2, fit ±7, vocal ±3) | gulp 1/2 | - | - | 0.38 | 0.81 | 2/2 / 1 / 3 / 5.5 | fit 5.5<6 |
| D5 synth marker | synth | fail | 6.00 | 4 / 7 / 1 / 3 (n3, fit ±6, vocal ±3) | UI blip 1/3 | - | - | 0.79 | 1.00 | 2/2 / 1.5 / 2.5 / 9.5 | fit 4<6 |
| FS 632473 | CC0 Freesound | fail | 5.78 | 5.5 / 4.0 / 4.5 / 2.5 (n2, fit ±7, vocal ±7) | gulp 1/2 | - | - | 0.25 | 0.98 | 2/2 / 1.5 / 6.5 / 1.5 | fit 5.5<6; sticksOut 6.5 |
| D6 synth pencil grain | synth | fail | 4.10 | 5.5 / 4.5 / 3.5 / 5.0 (n2, fit ±7, vocal ±5) | gulp 1/2, piew 1/2, UI blip 1/2, cartoon 1/2 | - | - | 0.71 | 0.99 | 2/2 / 2 / 4.5 / 6.5 | fit 5.5<6 |
| chart_draw v3 (rising sine) | ElevenLabs | fail | - | not listened | - | - | - | 1.48 | 1.00 | - | glide +48.9 st; audible 1.48>1.2; no flash ear (measurement fail, not listened) |

#### number_tick: all candidates (target -12 dB vs speech, max 0.3 s, cue b09.sfx[3] at 101.84 s)

| candidate | source | verdict | score | flash fit / annoy / vocal / tonal (median, spread) | flash negatives | pro fit / vocal (median) | pro negatives | audible s | >300 Hz | in context (flash): heard / masks / sticks / fit | why not |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T2 soft typewriter key | ElevenLabs | pass | 9.35 | 9 / 2 / 2 / 3 (n3, fit ±3, vocal ±1) | - | 7 / 3 (n3) | - | 0.07 | 0.98 | 2/2 / 1 / 2.5 / 10 | - |
| FS 469987 hp200 | CC0 Freesound | pass | 8.95 | 9 / 2 / 1 / 2 (n3, fit ±1, vocal ±0) | - | - | - | 0.08 | 0.68 | 2/2 / 1 / 3.5 / 7 | - |
| FS 115489 | CC0 Freesound | pass | 8.70 | 9 / 2 / 2 / 3 (n3, fit ±3, vocal ±1) | - | 6 / 3 (n3) | - | 0.10 | 0.74 | 2/2 / 1.5 / 4.5 / 6 | - |
| FS 632474 hp200 | CC0 Freesound | pass | 8.60 | 9 / 2 / 2 / 4 (n3, fit ±4, vocal ±2) | UI blip 1/3 | - | - | 0.06 | 0.51 | 2/2 / 1 / 2 / 9.5 | - |
| T4 synth pencil tick | synth | pass | 8.55 | 9 / 2 / 1 / 3 (n3, fit ±4, vocal ±1) | UI blip 1/3 | 7 / 3 (n3) | UI blip 1/3 | 0.03 | 1.00 | 2/2 / 1 / 2.5 / 9.5 | - |
| T1 pencil tap | ElevenLabs | fail | 9.43 | 9.5 / 2.0 / 1.5 / 2.0 (n2, fit ±1, vocal ±1) | - | 3 / 6 (n3) | UI blip 3/3, cartoon 1/3 | 0.09 | 0.93 | 2/2 / 1 / 2.5 / 9 | PRO veto: an electronic  3/3; PRO veto: vocalLike 6 |
| FS 168102 | CC0 Freesound | fail | 6.25 | 5 / 3 / 8 / 4 (n3, fit ±4, vocal ±6) | gulp 2/3 | 7 / 3 (n3) | - | 0.21 | 0.89 | 2/2 / 1 / 2.5 / 9.5 | vocalLike 8; fit 5<6; negative a gulp or swal 2/3 |
| number_tick v3 (digital tick) | ElevenLabs | fail | - | not listened | - | 3 / 3 (n3) | UI blip 3/3 | 0.48 | 1.00 | - | audible 0.48>0.3; no flash ear (measurement fail, not listened); PRO veto: an electronic  3/3 |
| T3 fingertip paper tap | ElevenLabs | fail | - | not listened | - | 5 / 5 (n3) | UI blip 1/3 | 0.11 | 0.17 | - | >300Hz 0.17<0.5; no flash ear (measurement fail, not listened) |
| FS 632474 | CC0 Freesound | fail | - | not listened | - | 7 / 3 (n3) | - | 0.06 | 0.23 | - | >300Hz 0.23<0.5; no flash ear (measurement fail, not listened) |
| FS 469987 | CC0 Freesound | fail | - | not listened | - | 7 / 3 (n3) | - | 0.09 | 0.44 | - | >300Hz 0.44<0.5; no flash ear (measurement fail, not listened) |

#### chip_in: all candidates (target -12 dB vs speech, max 0.3 s, cue b03.sfx[2] at 27.19 s)

| candidate | source | verdict | score | flash fit / annoy / vocal / tonal (median, spread) | flash negatives | pro fit / vocal (median) | pro negatives | audible s | >300 Hz | in context (flash): heard / masks / sticks / fit | why not |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C3 label pressed | ElevenLabs | pass | 9.25 | 9 / 2 / 2 / 3 (n3, fit ±2, vocal ±3) | - | - | - | 0.07 | 0.90 | 2/2 / 1 / 2 / 8.5 | - |
| FS 590303 | CC0 Freesound | pass | 8.45 | 7 / 3 / 2 / 3 (n3, fit ±2, vocal ±3) | - | - | - | 0.17 | 0.55 | 2/2 / 1 / 2 / 9 | - |
| C1 sticker press | ElevenLabs | pass | 7.95 | 7 / 2 / 1 / 3 (n3, fit ±2, vocal ±1) | - | - | - | 0.04 | 0.81 | 2/2 / 1.5 / 4.5 / 5.5 | - |
| C4 synth paper pat | synth | pass | 7.50 | 8 / 2 / 3 / 2 (n3, fit ±2, vocal ±6) | gulp 1/3 | - | - | 0.06 | 0.88 | 2/2 / 1.5 / 5 / 5.5 | - |
| chip_in v3 (digital blip) | ElevenLabs | pass | 7.45 | 6 / 2 / 2 / 3 (n3, fit ±3, vocal ±3) | gulp 1/3 | - | - | 0.15 | 1.00 | 2/2 / 1 / 2 / 8.5 | - |
| FS 469987 hp200 | CC0 Freesound | fail | 7.92 | 8.5 / 2.0 / 1.5 / 3.0 (n2, fit ±1, vocal ±1) | - | - | - | 0.08 | 0.68 | 2/2 / 1.5 / 6.5 / 2 | sticksOut 6.5 |
| FS 140459 | CC0 Freesound | fail | 7.25 | 5.5 / 3.5 / 4.5 / 4.0 (n2, fit ±1, vocal ±7) | - | - | - | 0.17 | 1.00 | 2/2 / 1.5 / 4 / 5.5 | fit 5.5<6 |
| FS 590274 | CC0 Freesound | fail | 6.40 | 5.5 / 3.5 / 5.5 / 3.5 (n2, fit ±5, vocal ±5) | gulp 1/2 | - | - | 0.04 | 0.99 | 2/2 / 1.5 / 5 / 5.5 | fit 5.5<6 |
| FS 590266 | CC0 Freesound | fail | 5.55 | 5 / 3 / 3 / 2 (n3, fit ±4, vocal ±3) | gulp 1/3, UI blip 1/3 | - | - | 0.03 | 0.74 | 2/2 / 2 / 4.5 / 5.5 | fit 5<6 |
| C2 paper tab flick | ElevenLabs | fail | - | not listened | - | - | - | 0.07 | 0.05 | - | >300Hz 0.05<0.5; no flash ear (measurement fail, not listened) |
| FS 469987 | CC0 Freesound | fail | - | not listened | - | - | - | 0.09 | 0.44 | - | >300Hz 0.44<0.5; no flash ear (measurement fail, not listened) |

#### stamp: all candidates (target -10 dB vs speech, max 0.4 s, cue b04.sfx[0] at 31.55 s)

| candidate | source | verdict | score | flash fit / annoy / vocal / tonal (median, spread) | flash negatives | pro fit / vocal (median) | pro negatives | audible s | >300 Hz | in context (flash): heard / masks / sticks / fit | why not |
|---|---|---|---|---|---|---|---|---|---|---|---|
| FS 362623 | CC0 Freesound | pass | 9.30 | 9 / 2 / 2 / 3 (n3, fit ±2, vocal ±1) | - | - | - | 0.16 | 0.76 | 2/2 / 1 / 2 / 9 | - |
| FS 362624 hp200 | CC0 Freesound | pass | 9.20 | 9 / 2 / 2 / 2 (n3, fit ±0, vocal ±1) | - | - | - | 0.11 | 0.68 | 2/2 / 1.5 / 2.5 / 9 | - |
| FS 256763 hp200 | CC0 Freesound | pass | 8.65 | 9 / 2 / 2 / 3 (n3, fit ±2, vocal ±3) | gulp 1/3 | - | - | 0.27 | 0.88 | 2/2 / 1 / 2 / 10 | - |
| S1 rubber stamp soft thud | ElevenLabs | pass | 8.50 | 9 / 2 / 2 / 2 (n3, fit ±1, vocal ±2) | gulp 1/3 | - | - | 0.14 | 0.88 | 2/2 / 1.5 / 2.5 / 9.5 | - |
| S2 stamp on paper stack | ElevenLabs | pass | 8.30 | 9 / 2 / 2 / 3 (n3, fit ±5, vocal ±5) | gulp 1/3 | - | - | 0.14 | 0.69 | 2/2 / 2 / 3 / 8.5 | - |
| FS 844058 hp200 | CC0 Freesound | fail | 6.85 | 7 / 3 / 3 / 3 (n3, fit ±4, vocal ±7) | gulp 2/3 | - | - | 0.18 | 0.94 | 2/2 / 1.5 / 2.5 / 9 | negative a gulp or swal 2/3 |
| S3 office rubber stamp | ElevenLabs | fail | 6.70 | 6.0 / 2.0 / 6.0 / 3.5 (n2, fit ±2, vocal ±0) | gulp 2/2 | - | - | 0.12 | 0.92 | 2/2 / 1.5 / 2.5 / 9.5 | vocalLike 6.0; negative a gulp or swal 2/2 |
| FS 362622 | CC0 Freesound | fail | 5.97 | 4.5 / 3.0 / 7.5 / 3.5 (n2, fit ±3, vocal ±1) | gulp 2/2 | - | - | 0.23 | 0.60 | 2/2 / 1.5 / 2.5 / 9 | vocalLike 7.5; fit 4.5<6; negative a gulp or swal 2/2 |
| stamp v3 (electronic thump) | ElevenLabs | fail | - | not listened | - | - | - | 0.60 | 0.00 | - | audible 0.60>0.4; >300Hz 0.00<0.5; no flash ear (measurement fail, not listened) |
| S4 synth thud + paper | synth | fail | - | not listened | - | - | - | 0.12 | 0.01 | - | >300Hz 0.01<0.5; no flash ear (measurement fail, not listened) |
| FS 362624 | CC0 Freesound | fail | - | not listened | - | - | - | 0.14 | 0.42 | - | >300Hz 0.42<0.5; no flash ear (measurement fail, not listened) |
| FS 844058 | CC0 Freesound | fail | - | not listened | - | - | - | 0.33 | 0.30 | - | >300Hz 0.30<0.5; no flash ear (measurement fail, not listened) |
| FS 256763 | CC0 Freesound | fail | - | not listened | - | - | - | 0.34 | 0.41 | - | >300Hz 0.41<0.5; no flash ear (measurement fail, not listened) |

## Files

All paths are under `project/finance-shorts/channel/sound/`.

| path | what |
|---|---|
| `roles.yaml` | the six role briefs, ready `sfx_rank` roles |
| `picked/<role>.wav` (+ `.wav.json`) | the winners: 48 kHz stereo s16, trimmed and calibrated; the sidecar holds source, licence, trim and calibration |
| `audition/freesound/` | the Freesound previews, their sidecars, trims (`*.trim.wav`) and high-passed copies (`*.trim.hp200.wav`) |
| `audition/selection/rank-<role>.md` | the `sfx_rank` reports (flash ear, call A) |
| `audition/selection/results/` | every measure, listen and context answer, `summary.json`, `rank-<role>.json` |
| `audition/selection/context/<role>/<candidate>/with.wav`, `without.wav` | the in-context snippets, for listening |
| `audition/selection/context-final/<role>/` | the winners at their calibrated engine level |
| `audition/selection/calibration.json` | the calibration and the engine-path verification per event |
| `audition/selection/{manifest.py,trim.ts,evaluate.py,aggregate.py,rank.py,calibrate.ts,pro-recheck.py,calib.py,cues.ts}` | the pipeline, re-runnable (cached answers are reused) |
| `../ep01-nvidia/LICENSES-assets.md` | the attribution rows for the 4 CC0 picks and the 2 ElevenLabs picks |
