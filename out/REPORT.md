# v4 (2026-11-16 evening): sound effects chosen by evidence

**Watch:** `ep01-nvidia/out/ep01-nvidia-final-v4.mp4`. Picture, voice and timing match v3; only the SFX changed. 2:58.4, −13.92 LUFS, check 0 issues, no black frames.

**How the effects were chosen (Shin: build a system, not an audition page):**
- `tools/sfx-mcp/` is a new MCP server and CLI. Its tools:
  - Freesound search with license filtering (CC0), ratings, downloads and Freesound's audio descriptors
  - ElevenLabs generation
  - signal measurements: pitch glide, tonality, tail, energy above 300 Hz, level vs speech
  - a Gemini "proxy ear", run more than once
  - in-context mixing against the real narration
  - a ranking with hard gates
- **Validation:** the ear reproduces Shin's two verdicts. The old chart_draw is a "laser / piew" (+48.9 semitones, +5.2 dB over the speech). The old card_in is a "person swallowing".
- **Picks** (`channel/sound/SFX-PICKS.md`, rationale per role):

| role | pick | source | level vs speech (was → now) |
|---|---|---|---|
| whoosh | "Page Turn 01" (LilMati, Freesound 397548) | real foley, CC0 | about −9.4 → −9.4 (the level Shin OK'd) |
| card_in | "SlidePaperOnPaper" (Korczu, 648387) | CC0 | −3.7 → about −10 |
| chart_draw | "Sharpie marker drawing circle 01" (elliott.klein, 321137) | CC0 | +5.7 → about −10 |
| number_tick | soft typewriter key (ElevenLabs) | generated | +2.1 → about −13 |
| stamp | "Stamp" (kermite607, 362623), first hit only | CC0 | −14.1 → about −10 (now audible on phones) |
| chip_in | **none**: its only candidate read as a UI blip in context | — | — |

- **Freesound** files are ~128 kbps previews, which is fine under a voice. CC0 attributions are recorded in `ep01-nvidia/LICENSES-assets.md`.
- **Caveat:** the pro ear (`gemini-3.1-pro-preview`) hit its daily quota mid-run, so most ear scores come from `gemini-3-flash-preview`, which is less consistent. A one-command pro re-check, `channel/sound/audition/selection/pro-recheck.py`, is ready for when the quota resets (~20 h).
- **Final-mix check:** the flash ear on 5-s snippets of the v4 mix heard no gulp, piew or "too loud" negative in both runs. Its descriptions vary between runs.

**Repo note:** the root `.gitignore` is a whitelist, so `tools/` and `.mcp.json` aren't tracked until `!/tools/` and `!/.mcp.json` are added. That's Shin's call.

---

# v3 (2026-11-16 ~17:40, Shin's listen notes on v2)

**Watch:** `ep01-nvidia/out/ep01-nvidia-final-v3.mp4`
- 2:58.4, −13.93 LUFS
- check 0 issues at 260 times
- no black frames
- every footage stretch is playing (SSIM 1 s apart 0.54–0.93)
- the narration on its own: `ep01-nvidia/out/script-read.mp3`

**Changes:**
- **Script v5.2** (`script.md`; v5.1 is in `script-v5.1.md`):
  - "guidance" became "ตัวเลขคาดการณ์รายได้ที่ Nvidia ให้ไว้เอง", on screen too: "Nvidia คาดการณ์ไว้เอง"
  - the 5 Nov line became "ตลาดกลัวว่าการลงทุน AI จะชะลอตัว วันนั้น Nvidia ลงไป 9.3% …"
  - new bridge after the soundbite: "ถ้าความต้องการใช้ชิปสูงขนาดนี้จริง คำถามคือตัวเลขรายได้ของ Nvidia จะออกมาเป็นยังไง …"
  - **length trims:** "ลูกค้าของ Nvidia ในสิงคโปร์" leaves the narration (it stays on screen as Megaspeed's chip); "ภาพกลับด้าน" is cut; the sequence tails are shortened
- **"Megaspeed"** goes to the TTS as "เมก้าสปีด" (lexicon). It was read with a high-tone สปี๊ด.
- **ASR check:**
  - Scribe hears every changed line as written.
  - Gemini misheard the end of the bridge as "นั่งเก้าอี้ CFO". Scribe hears "รักษาการ CEO", so listen to confirm (about 2:20).
- **No end card.** The last line cuts to a paper card with the open question (`// LOGO SLOT` in `s07-close.ts`), and the music rises for about 2.6 s (`make-music.ts`, +9 dB). `ไม่ใช่คำแนะนำการลงทุน` stays in the description.
- **New SFX.** `whoosh` and `card_in` are now synthetic noise (`channel/sound/make-sfx.ts`). The old generated `card_in` had a pitch glide from 264 to 120 Hz, which is the likely "gulp". The old ones can be put back from the cache.
- **Media credits:** one line, 20 px (16 px floor), in the print's bottom margin. On footage they go on a small dark chip.

**Order to rebuild:** gen-video-yaml → anim build → `make-music.ts` → check → render. The music file is derived from timing.

**Core gap noted:** a `--sequence` render plays the music from 0, not from the sequence's offset. The full render is correct.

---

# v2 (2026-11-16 afternoon, after Shin's review of final-v1)

**Watch:** `ep01-nvidia/out/ep01-nvidia-final-v2.mp4`
- 1080×1920, 2:58.4, h264/AAC, −13.96 LUFS
- `anim check` over the whole clip: 0 issues at 257 times
- no black frames
- every footage stretch is playing: SSIM between frames 1 s apart is 0.53–0.93 (a frozen frame would be ~1.0)

**Also:**
- `ep01-nvidia/out/script-read.mp3`: the v5.1 narration on its own
- `ep01-nvidia/out/description.txt`: 27 sources and 12 media credits

**What changed (Shin's 9 points), with rulings R19–R22:**
1. **Story order.** Part 1 is the Jensen story in real date order (late Oct → 8 → 9 → 11 → 12 Nov), with the date rail labelled US time. Part 2 is "does it drag the market" over 5 → 9 → 12 Nov on one chart. Part 3 is the soundbite and then the earnings watch.
2. **Footage plays the whole time it is on screen.** Windows are chosen from measured hard cuts (`media/ASSETS-v2.md`). Each sequence throws if a shot would outlast its clip.
3. **Layout.** The organic 9:16 safe area (R19) gives a text box of x 70–1010 × y 240–1440. Zones: TOP is the rail and headline, STAGE is the hero, and CAPTION is captions only. Credits sit on their media, and sources sit under their numbers.
4. **Captions.** Phrase chunks, fixed at lower centre, 68 px, one line, `maxGraphemes` 14.
   - New core `breakAt: phrase`: cues break at the script's Thai–Thai spaces (phrase boundaries), and short words like แต่/ส่วน/โดย start the next cue instead of ending one.
   - New core `fit: shrink`: a long cue gets a smaller font (floor 55 px) instead of wrapping.
   - Vendor char times now survive lexicon hits.
   - Project `dict.txt` adds ผู้ร่วมก่อตั้ง, บอกว่า, ตั้งแต่ต้น, หน่วยข่าวกรอง(สหรัฐฯ), รายได้ที่, เวลาไทย.
   - Known leftover: `หลัง` shows alone for 0.28 s before `New York Times`. At 15 graphemes that cue fixes, but `เกือบ | 7%` and `วันที่ | 11` break.
5. **Charts are 2D.**
6. **People have photos.** Jensen (im-01), Alice Huang (im-04, R20, Shin approved; labelled "หญิงที่ Reuters ระบุว่าเป็น") and Kress (im-05).
7. **"guidance"** is respelled "ไกด์แดนซ์" for the TTS through the lexicon; the screen still shows guidance.
8. **Logos.** NVIDIA, Megaspeed, NYT and CNBC mastheads.
9. **Allegation back in, Congress cut.** The allegation is spoken again, attributed, with China's and Megaspeed's responses and the board's dated "no reason to believe". The Congress material is cut.

**Script:** v5.1 (R22). Shin approved v5; an independent fact-check found 15 pass, 3 fix, 0 drop, and the fixes are applied (`ep01-nvidia/factcheck-v5.md`).

**Core** (uncommitted on `main`, patch `p1-patches/core-all-main.patch`, 47 files). Suite: 422 pass, 3 skip, 0 fail (controller re-run). `tsc` clean.
- lexicon-aware char times
- caption layout keys (`align`, `fontPx`, `bottomPx`, `maxWidthPx`, `fit`, `minFontPx`, `breakAt`) and a `caption-wraps` audit
- the organic 9:16 safe area

**Known weak spots:**
- **The end card** fills only the top third.
- **Empty moments:** a few 1–2 s stretches with an empty stage, at the start of s02 and of s04, plus the watch card's first moment (blank card before its rows).
- **On-screen text** was read once by the controller (every sequence's `texts`). It was not independently fact-checked; only the spoken lines were.
- **Small text.** The date-rail text and the source chips are small.
- **The Alice photo** is a soft TV frame.
- **The 12 พ.ย. SOX −0.5% bar** is a tiny bar inside the TikTok button column. Its label is outside the column.
- **Kit gaps** (worked around locally in sequences):
  - `columnPanels` can't draw positive values
  - `pctText` rounds −12.25 to −12.3 (labels are hard-coded to the script's −12.2 and +6.9)
  - `watchCard` is too small for this layout
  - `endCard` can't scale
- **Length is 2:58.4,** close to the 3:00 Shorts limit. The tails (s03 1.5, s07 3.5) are the knob.

---

# finance-shorts: overnight report (2026-11-16, ~02:45–05:40 +07:00)

Shin asked for P0 + P2a, then (~03:15) said to pick one option at each gate and go all the way to a final clip. Every gate pick below is **provisional**, and the options are kept. Details and reasons: `RULINGS.md` (R1–R18).

## Watch / read first

| what | where |
|---|---|
| **The clip** (1080×1920, 2:48, h264 + AAC, −13.9 LUFS) | `ep01-nvidia/out/ep01-nvidia-final-v1.mp4` (+ `.srt`) |
| The script (v4.1, fact-checked) | `ep01-nvidia/script.md` |
| The narration take on its own (the same takes as the clip) | `ep01-nvidia/out/script-read.mp3` |
| The description, with every source | `ep01-nvidia/out/description.txt` |
| **The look options** (3 looks, 3 sound packages) | `spikes/s3-look/out/index.html` |
| Rulings made on your behalf | `RULINGS.md` |

## What the clip says

Hook: on Mon 9 Nov the chip index rose ~7% while Nvidia was the only chip stock to fall. So does Nvidia alone really drag the market?

1. **Context.** That day was the first after the board opened its probe ("Jensen the target of a foreign intelligence operation"). He resigned two days later, and Nvidia gave no reason. Three House chairs want him to testify; Moolenaar says he agreed, but there is no date yet.
2. **The weight.** Nvidia is ~6% of an S&P 500 fund, #2 after Apple.
3. **The real drag day was 5 Nov.** It was AI-capex fear after the midterms (40 of 41 local votes against data centers), and the chip index fell more than Nvidia did.
4. **The reading.** When the news is about AI spending, chips fall together. When it is Nvidia's own news, others barely follow (12 Nov: Nvidia −4.3%, chips −0.5%, Nasdaq-100 −0.3%).
5. **Soundbite.** Jensen at GTC Berlin (21 Oct): "GPU demand has really gone through the roof". Then: will the numbers confirm it, with Kress (CFO and interim CEO) presenting?
6. **Watch points.**
   - Wed 18 Nov ~04:20 Thai time.
   - Guidance $108.0 bn vs LSEG consensus $108.9 bn.
   - Q4 is a 14-week quarter.
7. **Close.** If the numbers are good but chips don't move, the worry may be bigger than one quarter: AI spending, and the December rate hike the market expects.

**Pre-earnings framing.** The data is as of 16 Nov 03:06 (US close 13 Nov). Earnings land ~04:20 on 18 Nov Thai time, and after that the "what to watch" half goes stale. A post-earnings version means re-researching the situation lines: the ledger, register, engine and channel kit are reusable as-is.

## Provisional gate picks (all reversible)

- **G-script:** script v4.1 (R9).
  - Every Task 8 fact-check fix is applied: 20 pass / 6 fix / 1 drop, and every number held.
  - Cut for length (R10): the NYT/Megaspeed allegation lines. With them the clip ran 3:08, over the Shorts limit. The checked text is shelved in `ep01-nvidia/factcheck.md` §L19.
  - Title (R11): "Nvidia ตัวเดียวลากทั้งตลาดได้จริงไหม".
- **G-S:** look **B "print"** (R12) with sound package **3** (R13).
  - I chose the sound by measurement only; **I have not listened to any of it.**
  - Listen first: the bed and sting in the clip, and `spikes/s3-look/sound/<n>/reel.mp3`.
- **Soundbite:** sb-02 (R3). It is the only on-point candidate under 8 s. sb-01 ("$1T through 2027") would need a waiver to cut inside a pause.

## What was built

**P0 spikes:**
- **S1 footage:** route B (ffmpeg frames → canvas) is exact in render, snapshot and check; `<video>` fails check.
- **S2 9:16 safe area:** sourced from the platforms' ads specs. The old tokens put every caption under the platform UI.
- **S3:** 3 looks, 3 sound packages, and a 3D probe (Three.js works on software GL; never pass `--browser-gpu`).

REPORTs are in `spikes/s{1,2,3}-*/`, plus `three-probe/` and `sound/`.

**P2a research:**
- Ledger: `ep01-nvidia/research/ledger.yaml`, 154 claims with exact quotes, plus notes covering the do-not-say list and 8 angles.
- Media register: `media/register.yaml`, official @NVIDIA clips, transcripts via Scribe.
- `factcheck.md`.

**P1 core** (uncommitted, in the main tree on `main`). Only the main tree and `p1-patches/core-all-main.patch` hold the reviewed fixes. The worktree `../animationTool-p1` and the per-task `t1`–`t5` patches are **stale**, so don't apply them. P1 core covers:
- per-line audio tags
- the 9:16 asymmetric safe area plus `ctx.safe`
- caption keep-together
- footage and stills (`media` + `footage()`)
- soundbite beats (audio-first, loudness-matched)
- `meta.captions.maxGraphemes`

Tests: 291 → 363 pass, 3 skip, 0 fail; `tsc --noEmit` is clean. SKILL.md is updated.

**Core review + fix pass (R18).** An independent review of the whole core diff found no blocker. It found 2 should-fix bugs, both fixed test-first:
- Footage frames came out 1–2 frames early when a clip starts off a source-frame boundary. In ep01, fx-04 and fx-05 were 1 frame early.
- EXIF-rotated stills were cropped. ep01 has none.

Four small fixes went in with them:
- an empty `captions:` no longer crashes the loader
- audio tags are sent only to `eleven_v3` and `eleven_v4`
- the prune no longer deletes another build's temp dir
- the test-fixture noise is gone

The clip was re-checked (0 issues) and re-rendered after the fix. `ep01-nvidia-final-v1.mp4` was **overwritten in place** with that render, so the pre-fix render is gone. The only difference is that fx-04 and fx-05 now show the correct source frame, which is one frame later. I spot-checked the soundbite, fx-04 and fx-05 frames in the final mp4 and they draw correctly.

Fix caveats:
- The 29.97 fps extraction test was added after the fix, so it was never seen failing.
- Still images are now re-encoded at build, so JPEGs lose one generation at q2.
- These cases are unverified: a PNG `eXIf` rotation, ICC profiles, CMYK JPEGs and animated WebP.

**Channel:** `channel/` holds `look.ts`, `STYLE.md`, `kit/` (16 components) and `sound/`.

**ep01 (P2):**
- 8 sequences, every on-screen number tied to a ledger id.
- `anim check` over the whole clip: 0 issues at 120 times.
- Live footage in 4 shots plus the soundbite. The A/V offset was ≤ 10 ms, measured before R18. R18 moved the picture frames only, onto the exact source frame, and the audio cut is unchanged.
- Tools: `gen-video-yaml.ts` (script.md → video.yaml), `lint-script.ts`, `asr-check.ts`, `read-through.ts`, `gen-description.ts`.

## Known gaps / not verified

- **Nobody has listened to it.** The voice was checked by ASR: Gemini, plus Scribe as a second opinion. The music and SFX levels were measured. The soundbite sits about 1 LU above the narration around it.
- **The 720p source footage** looks soft under a push. yt-dlp offers 1080p only with a JS runtime (deno or the EJS solver, which downloads remote code). That's your call.
- **The safe area is from ads specs.** Organic UI may differ. Test on a phone before publishing.
- **Check and render can wrap a nearly full line differently.** Seen once (s06 quote) and fixed with explicit lines. The audit can't see it.
- **Rights.**
  - The ElevenLabs commercial licence is still unverified on the payg plan, so upgrade before monetising (spec §12).
  - Zie is a shared voice.
  - The soundbite keeps original audio, so a Content ID claim is untested.
- **Not done:**
  - spec P1 item 2 (the banned-word check in core) and item 5 (fact lock): `lint-script.ts` covers both for ep01
  - the register-row check in `anim check`
  - the core audit for all text boxes and caption line count
- **Review notes for you (not changed):**
  - T3 keep-together changes two caption splits in the old 16:9 `plms-explainer` project the next time it's built. Accept or opt out.
  - Comma lists such as "A, B, C, D, E" can still split oddly; it's in SKILL.md as a known limit.
  - Audio tags match exact model ids only (`eleven_v3`, `eleven_v4`), so a renamed variant gets its tags stripped, not read aloud.
  - A `.tmp-*` media dir left behind by a killed build is never cleaned up.
  - A build over about 3,500 footage frames hits the 45 s readiness timeout. ep01 has 454.
- **P3 baseline:** ~63 min wall clock from the provisionally approved script to the delivery render, with 2–3 agents in parallel (`ep01-nvidia/TIMELOG.md`).
