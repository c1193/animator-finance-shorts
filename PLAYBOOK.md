# Finance Shorts Playbook: how to make an episode at ep01-v4 quality

This is a recipe distilled from ep01 (Nvidia, 2026-11-15/16): v1 overnight, then v2–v4 after Shin's reviews.
- **Audience:** the next session, or an agent working from a fresh context.
- **Goal:** a new topic should reach v4 quality on its first pass.

**Where things live**
- Every path is relative to `project/finance-shorts/` unless it starts with `core/` or `tools/`.
- The engine manual is `core/skills/animtool/SKILL.md`.
- The channel art direction is `channel/STYLE.md`.
- Every decision taken on Shin's behalf is in `RULINGS.md`.

> ⚠️ `project/` and `docs/` are **local-only**: the root `.gitignore` is a whitelist that publishes only `core/`, `tools/` and root files. The whole channel lives on this disk alone (kit, sound, ledger, scripts, this playbook). Back it up, e.g. as a private repo. **Core and `tools/sfx-mcp` are on `main` of `c1193/animator-core`** (pushed 2026-11-16, `2e1bd90`; repo rules in the root `CLAUDE.md`). `p1-patches/*.patch` and `p1-patches/tools-sfx-mcp.tgz` are superseded; keep them only as history.

---

## 0. Pipeline at a glance

| # | Step | Who | Output | Gate |
|---|---|---|---|---|
| 1 | Research → ledger | agent | `research/ledger.yaml`, `research/notes.md` | none |
| 2 | Script | controller | `script.md` (lint 0 errors, ≤ 2:58 estimate) | — |
| 3 | Independent fact-check | agent (fresh context) | `factcheck.md` table; fixes applied | — |
| 4 | **G-script** | **Shin** reads the script | approval | ✋ |
| 5 | TTS build + read-through + ASR ×2 | controller | `out/script-read.mp3`, ASR report | Shin may listen |
| 6 | Media: footage, people photos, logos | agent (parallel with 2–5) | `media/register.yaml` rows, `media/ASSETS-*.md` | — |
| 7 | Storyboard | controller | `storyboard.md` (zones + a row per line) | — |
| 8 | **Reference sequence** (the hardest Part-1 sequence) | agent | one sequence + contact sheet | controller judges the look |
| 9 | Fan-out: the other sequences | 3–4 agents in parallel | `sequences/<id>.ts` + `.extra.yaml` | each passes `anim check` 0 issues |
| 10 | SFX via the evidence loop (only if new roles are needed) | agent + `tools/sfx-mcp` | `channel/sound/picked/*` | — |
| 11 | Full build → make-music → check → render | controller | `out/<ep>-final-vN.mp4` | full checklist (§11) |
| 12 | Description, REPORT, RULINGS | controller | `out/description.txt`, `out/REPORT.md` | — |
| 13 | Shin watches and listens | **Shin** | notes → v(N+1) | ✋ |

**Measured times for ep01:**
- **v2 rebuild, from the approved script to the delivery render:** ~2.5 h with 4–5 agents in parallel. Each sequence agent took 15–45 min; the reference sequence took 47 min.
- **Rendering:** a full `delivery` render takes ~60 s for 178 s of video. A full `check` takes ~40 s.

---

## 1. What is locked for the channel (don't re-decide per episode)

**Look and sound**
- **Look B "print"** (`channel/look.ts`, `channel/STYLE.md`):
  - newsprint ground `#e7e9e4` and ink `#111317`
  - one accent, ultramarine `#2a3bd6`
  - up `#0b8577` / down `#c81e5b`
  - prints with white margins, pasted paper strips, rubber stamps, felt-marker loops
  - square corners, no gradients or glow
- **Sound:** package 3's bed (`channel/sound/bed.mp3`), under the voice at −20 dB, ducked. SFX are the evidence-picked files in `channel/sound/picked/` (see §10).

**Voice:** ElevenLabs `eleven_v4`, voice Zie `bcdIY58WBBzAMmef52NW`, stability 0.0, one free-text audio tag per line (`[casual, a little wry]`). Keep `ANIMTOOL_TTS_CONCURRENCY` ≤ 2.

**Format and captions**
- **Format:** 1080×1920, 30 fps, **≤ 2:58** (Shorts' 3:00 limit with margin).
- **Safe area (organic, R19):** text and key information sit in x 70–1010 × y 240–1440, never at x ≥ 850 below y 840. Imagery may bleed. Zones:

  | zone | y range | holds |
  |---|---|---|
  | TOP | ~240–420 | rail or headline |
  | STAGE | ~420–1300 | the hero |
  | CAPTION | ~1308–1440 | captions only |

- **Captions** (`video.extra.yaml` meta): `captions: { maxGraphemes: 14, align: frame, fontPx: 68, bottomPx: 480, fit: shrink, breakAt: phrase }`. That gives phrase chunks of a few words, one line, centred low; long cues shrink rather than wrap; breaks fall at the script's Thai–Thai spaces.

**Signature elements**
- **As-of stamp**, first shot only: `ข้อมูล ณ <d MMM yyyy HH:mm น.>`.
- **No end card.** The clip ends on the last spoken line, then about 2.6 s of rising music over a paper card holding the open question. That card is the `// LOGO SLOT` for when the channel has a name and logo. `ไม่ใช่คำแนะนำการลงทุน` and all the sources go in the description.

**Footage, people and credits**
- **Footage plays the whole time it is on screen.** Never show a 1–2 s clip and then hold its last frame. Video is full-bleed; photos and event pictures go in prints.
- **Every named person gets a photo.** Companies get logos (never recoloured). Institutions and places get a picture.
- **Credits** are one line of 20 px (16 px floor) in the print's bottom margin, or a small dark chip on footage. Never over the picture. A source chip sits under the number it sources.
- **Stickers are big** (≥ 64 px). Keep order: never pile things up.
- **Charts are 2D.** No price time series (licensing, spec §12); use point pairs such as `$239.24 → $162.85`.

---

## 2. Start a new episode (copy list)

```
mkdir project/finance-shorts/ep02-<slug>
cd project/finance-shorts/ep01-nvidia
cp gen-video-yaml.ts lint-script.ts read-through.ts asr-check.ts gen-description.ts make-music.ts \
   video.extra.yaml sfx.yaml lexicon.yaml dict.txt ../ep02-<slug>/
mkdir -p ../ep02-<slug>/{sequences,research,media/raw,out}
cp sequences/common.ts sequences/placeholder.ts ../ep02-<slug>/sequences/
```

**Dry-run on 2026-11-16 (`ep00-test`, using ep01's script, ledger and TTS cache, no credentials):** lint, `gen-video-yaml --placeholder`, build, `make-music`, check, a draft render, `read-through` and `gen-description` all work from the new folder. They also work with an empty `media/register.yaml` (with `--no-soundbite`).

Fixed by the dry run:
- `make-music.ts` now writes `music.wav` (no episode name).
- While the closing sequence has no 2.6 s tail yet (placeholder worlds), `make-music.ts` warns and writes the plain looped bed instead of throwing.
- `gen-video-yaml.ts` takes the title from the folder name.

Then edit these:
- **`sequences/common.ts`:** `AS_OF` / `STAMP_TEXT` for the new as-of time.
- **`lexicon.yaml`:** keep "S&P" and "Megaspeed" as examples of the format; add the new episode's loanwords (§5).
- **`dict.txt`:** keep the generic compounds (ผู้ร่วมก่อตั้ง, บอกว่า, ตั้งแต่ต้น, หน่วยข่าวกรอง(สหรัฐฯ), เวลาไทย, ตัวเดียว, ตัวเลข); remove ep01-specific words.

Keep these unchanged:
- **`sfx.yaml`** (it points at `../channel/sound/picked/*`)
- **`video.extra.yaml`** (timing, captions, `music: music.wav`, sfx bus)
- **`make-music.ts`**

All the scripts use `import.meta.dir`, so they work from the new folder unchanged. **Run every anim command from the repo root.** `asr-check.ts` imports `../../tts-bakeoff/lib.ts`, so the episode folder must sit directly under `project/finance-shorts/`.

---

## 3. Research (ledger)

The agent brief must require:
- **The ledger.** `research/ledger.yaml` has `sources:` (id, publisher, title, url, published, fetched) and `claims:`. Each claim carries:
  - `id`
  - `text` (in English)
  - `kind`: event / statement / allegation / response / figure
  - `period`
  - `sources`
  - `quote`: copied exactly from the page; fetch the page raw and grep the quote
  - `status`: verified / single-source / conflicting / UNV
  - `note`
- **asOf:** a timestamp at the top. Market data is the last US close, with the date in US time.
- **`research/notes.md`:**
  - **§4 angles:** at least 5, each with the one surprising, sourced fact that would hook.
  - **§5 do-not-say:** no bull/bear calls; no personal life unless Shin approves; label allegations; give the response of every accused party; label any "52-week high" as such, not all-time.
- **Market numbers:** one row per day per index (NVDA, SOX, NDX, SPX…). Yahoo's chart API often returns 429, so record a fallback source (StockAnalysis, Investing.com, wire copy).
- **Context rows** for every "why that day" claim (oil, PPI, midterms…), because the fact-check needs them.

---

## 4. Script

**Format** (`lint-script.ts` checks it):
```
asOf: 2026-11-16T03:06+07:00 · titles: 1) … 2) … 3) …
<!-- header comment: structure, guards, cut order, on-screen-only facts with their ids -->
## s01-hook
- [audio tag] Thai sentence … {claim-id, claim-id}
> SOUNDBITE sb-02 (hh:mm:ss.mmm–hh:mm:ss.mmm) EN: "…" / TH: "…"
```
- Every line with a digit needs ids, and every id must exist in the ledger and not be UNV.
- The lint also errors on มึง/กู and on banned phrases, and warns on มัน and on more than 2 particles.

**Structure that worked** (Shin's v1 review: "เปิดจากประเด็นใหญ่ก่อน … เรียง timeline ให้ดี"):

| Part | What it does |
|---|---|
| **Hook** (~2 lines) | The big news in one attributed sentence, then the question the clip answers. The title is that question. |
| **Part 1, what happened** | Real date order (late Oct → 8 → 9 → 11 → 12 Nov), with the stock's own move on the news days. Close with the honest frame (e.g. "the slide began before the news"). |
| **Part 2, the question** | Data in date order on one chart (5 → 9 → 12 Nov), with one index per comparison, labelled. A scoped summary ("ดูจากสามวันนี้ …"). The step back from Part 1's end to Part 2's start is the only allowed backward jump; a date rail shows it. |
| **Part 3, what's next** | The soundbite (≤ 8 s, original audio), then a **bridge line** that ties it to what follows ("ถ้าความต้องการใช้ชิปสูงขนาดนี้จริง คำถามคือตัวเลขรายได้ … จะออกมาเป็นยังไง"), then the watch points (when, in Thai time; what; the number vs consensus). |
| **Close** | One open question, with no call to action. |

**Writing rules** (all from Shin's listens):
- **Prefer plain Thai to jargon** that isn't truly technical ("guidance" → "ตัวเลขคาดการณ์"). A respelled loanword still stalls the flow.
- **Add connectors** so clauses don't run together: ว่า…จะ…ตัว / วันนั้น / เลย. "ตลาดกลัวการลงทุน AI ชะลอ Nvidia ลง…" ran together and confused him.
- **Attribute** every allegation ("สื่อรายงานว่า", "NYT รายงานว่า", "หน่วยข่าวกรองสหรัฐฯ ประเมินว่า") and give the accused parties' responses in the next lines.
- **Never imply causation the sources don't give.** "The spy report is not THE reason he resigned"; the scandal did not cause a 32% drop that began before it.
- **Keep the time zone straight.** Say "ตามเวลาสหรัฐฯ" whenever a US-time night or day becomes a different Thai date.
- **Side threads that don't serve the question get cut,** however newsworthy (ep01 cut the Congress testimony).

**Length budget**, from ep01's measured voice: Zie speaks **11.19 Thai characters/s** (whitespace excluded), plus about **0.68 s** of gap per line, plus the soundbite, plus tails. Estimate before paying for TTS:
```
python3 - <<'EOF'
import re
lines=[re.sub(r'\{[^}]*\}','',l[2:]).strip() for l in open('script.md') if l.startswith('- [')]
lines=[re.sub(r'^\[[^\]]*\]\s*','',l) for l in lines]
c=sum(len(re.sub(r'\s','',l)) for l in lines)
print(round(c/11.19 + 5.4 + 0.68*(len(lines)+1)), 's + tails (~4 s)')
EOF
```
Aim at **≤ 172 s before tails**. Write a cut order into the header comment.

**Independent fact-check** (a fresh agent, given the code but not my conclusions):
- **Inputs:** `script.md`, the previous `factcheck.md` (its guards), the ledger and spec §3.
- **Per line:** pass / fix / drop, with quote + URL, plus the exact Thai replacement (lint-clean).
- **It also checks:** time words against the US/Thai time zones; Thai wording a listener would hear differently ("คนใกล้ชิด", "ด่วน").
- **Then:** apply every must-fix and add any new ledger rows it gives.
- **Its blind spot:** it checks spoken lines only. Afterwards, dump the on-screen texts and read them (§11).

---

## 5. Voice: TTS, lexicon, ASR

1. **Generate the spec:** `bun project/finance-shorts/<ep>/gen-video-yaml.ts --placeholder` (no worlds yet).
2. **Build (this pays for TTS):** `ANIMTOOL_TTS_CONCURRENCY=2 bun core/src/cli/anim.ts build <ep>/video.yaml --out <ep>/out`. Read the real length from `out/timing.json`.
3. **Read-through for Shin:** `bun <ep>/read-through.ts` → `out/script-read.mp3`.
4. **ASR twice:**
   - Gemini: `bun <ep>/asr-check.ts`.
   - **ElevenLabs Scribe** as a second opinion. Gemini misheard twice in ep01, e.g. "รักษาการ CEO" as "นั่งเก้าอี้ CFO". Scribe snippet: POST `https://api.elevenlabs.io/v1/speech-to-text`, form fields `model_id=scribe_v1`, `language_code=tha`, `file=<wav>`, header `xi-api-key` from `readCredential("elevenlabs")`.
   - Only a line both ASRs agree is wrong needs a fix.
5. **Lexicon** (`lexicon.yaml`, display → TTS):
   - Use it only for a reading that was proven wrong. Examples: "S&P" → "เอสแอนด์พี"; "Megaspeed" → "เมก้าสปีด", because it was read with a high-tone สปี๊ด.
   - Since v2, core keeps the vendor char times across lexicon hits, so captions stay in sync.
   - **ASR can't hear tone or accent.** For each English word in the script, decide on purpose: keep it English (brand or name), respell it (loanword), or replace it with Thai.
6. **`dict.txt`:** add compounds that newmm splits (ราย|ได้, ผู้|ร่วมก่อตั้ง, หน่วย|ข่าวกรอง). Check them in the caption list (§11).
7. **Re-voicing:** changing one line re-pays only that line. The cache key is the text sent.

---

## 6. Media

**Register** (`media/register.yaml`). Each row has:
- `id` (fx-/sb-/im-/lg-), `kind`, `tier`
- `source` {publisher, title, url, published}
- `file`, `fileIn`/`fileOut`
- `credit` (the one-line on-screen text; Thai months, e.g. "21 ต.ค. 2026")
- `licenceNote`, `notes`

`gen-description.ts --media <ids>` lists them in the description.

**Tiers**
1. Official press kit / newsroom / company YouTube.
2. Wikimedia PD or CC.
3. Agency photos such as Reuters/AP/Getty: **only with Shin's explicit OK**. Once approved, take them from a named major outlet's article, credit them, and label as carefully as the outlet does ("หญิงที่ Reuters ระบุว่าเป็น …").

**Footage**
- Use yt-dlp on official channels. Without a JS runtime it maxes out at 720p; don't fetch the runtime.
- **Measure hard cuts before choosing windows:** `ffmpeg -i f -vf "select='gt(scene,0.1)',showinfo" -f null -` (0.3 misses cuts).
- Record the longest continuous shots in `media/ASSETS-*.md`.
- A window must be **≥ the time its shot is on screen**. b-roll may contain cuts within the same content.
- If a line gets longer after a re-voice, the window must grow too. ep01's s05 broke this way.

**People and logos**
- Official portraits: newsroom bios.
- Logos: the brand page or Commons. White logos go on an ink chip, dark mastheads on light cards. NVIDIA must never be recoloured.

**Soundbites:** ≤ 8 s. Cut at word boundaries checked with Scribe word times, no edits inside a speaker's pause. Use the register's `fileIn`/`fileOut`.

---

## 7. Storyboard

- Start `storyboard.md` with the zones table (§1).
- Then write one row per script line: seq | line (cue words) | STAGE | TOP | media/data ids.
- **Rules:**
  - **Every element enters on the word that names it.**
  - **No stage empty for more than ~1 s.** ep01 still has a few gaps at sequence starts; plan an opening element.
  - **Each Part keeps one date rail** while it is on screen.
  - **Guard text** (e.g. "วันนั้นทั้งตลาดเด้งแรง") goes on screen exactly during the line that needs it.
  - **Name the media windows and stills per row.**

---

## 8. Channel kit (`channel/kit/`; import from `kit/index.ts` unless noted)

| Component | Use |
|---|---|
| `photoPrint` | A still in a print: crop in source px, label strip, tags, credit in the bottom margin, reframe/resize over time |
| `footageFrame` (`media`, variant `bleed` / print) | Footage through the core media layer (route B, frame-exact); a media credit chip inside |
| `newsCard` | An outlet masthead (lg-*), date, kicker ("NYT รายงาน"), Thai paraphrase headline |
| `logoChip` | A logo plus a short label; ink or light chip; never recolours |
| `sticker` | Big paper / ink / stamp strips, ≥ 64 px enforced, optional tab |
| `dateTrack` | A horizontal TOP rail whose marker slides per step (label "ตามเวลาสหรัฐฯ") |
| `pricePair` | Two dated prices, a tick between, a giant change figure, its source |
| `moveFigure` (big-figure.ts) | One day's % move, as a row or stack, with its source |
| `move-columns.ts` (import directly) | Up/down columns from one zero line, name and value at the base, per-column timing |
| `waffle.ts` (import directly) | 100-cell share grid |
| `headline`, `statusStamp` (as-of.ts), `asOfStamp`, `marker` (loop/underline), `sourceChip` (+ `creditLine`), `quoteCard`, `nameCard` | Supporting pieces |
| `watchCard` | **Too small for 9:16.** ep01's s06 has a local `watchBoard`; promote it next time |
| `endCard` | **Retired** (no end card); s07's `// LOGO SLOT` replaces it |

**Known kit gaps** (workarounds exist in the ep01 sequences):
- `columnPanels` throws on positive values; use `move-columns`.
- `pctText` rounds −12.25 to −12.3 (binary float), so hard-code labels to the script's rounding.
- `barChart` paints positive bars in `--up`.
- `waffle` and `columnPanels` aren't exported from `index.ts`.

---

## 9. Building sequences

1. **Reference sequence first.** Brief one agent with the hardest Part-1 sequence (people, news cards, logos, rail). Read its contact sheet yourself, and fix kit-level issues **before** the fan-out. Kit changes then reach every sequence.
2. **Fan out** by Part (ep01: s01 / s03+s04 / s05+s06 / s07). **Shared-file rules** go in every brief:
   - Create only `sequences/<id>.ts` + `.extra.yaml`.
   - Don't edit existing kit files, `common.ts`, `video.extra.yaml`, `register.yaml` or `core/`.
   - A new shared component goes in a NEW `channel/kit/<name>.ts` imported directly. Report kit bugs; don't fix them in place.
   - Run `gen-video-yaml.ts` right before every build or check; other agents regenerate it too.
   - Every anim command runs with `ANIMTOOL_CREDENTIAL_DIR=<empty dir>`, so it can never pay for TTS.
3. **Each agent must:**
   - Pass `anim check --sequence <id> --out <ep>/out-<id>` with **0 issues**, and look at the stills.
   - Render `--quality looks`, extract a frame per second, and look at them.
   - **Diff footage frames 1 s apart** (SSIM < 0.95 means it's playing).
   - Make a contact sheet.
   - Return its deviations from the storyboard as a list. Record them in RULINGS.
4. **Extras syntax** (`sequences/<id>.extra.yaml`): `lines: ["tail: 1.0"]`, `media: { fx-01: "{ file: media/raw/fx-01.mp4, from: 1.3, to: 15.05 }" }`, `cues: { b03: { "anchor text": name } }`, `beats: { b03: ["sfx:", "  - { sound: chart_draw, at: name, offset: -0.1 }"] }`.
   - **An anchor must be a substring of the current line.** When the script changes, the generator throws with the anchor name; re-anchor or drop it.
5. **Tails:** use 0.7–1.0 s where a figure lands on the last word. The closing sequence's tail is the music outro (2.6 s).

---

## 10. Sound effects: the evidence loop (`tools/sfx-mcp/`, see its README)

**Shin's rule:** Claude picks the sound itself, with evidence; no audition pages.

**Roles** (briefs, negatives, max length, target level vs speech) are in `channel/sound/roles.yaml`:

| role | target vs speech |
|---|---|
| whoosh | −9.4 |
| card_in, chart_draw, stamp | −10 |
| number_tick | −12 |
| chip_in | none |

**The loop**, per role (CLI: `bun tools/sfx-mcp/cli.ts <tool> --json '{…}'`):
1. **Find candidates:**
   - `sfx_search_freesound`: CC0, max duration, sorted by rating/downloads.
   - Then `sfx_fetch_freesound` (HQ preview). Trim to the first hit.
   - Optionally `sfx_generate` with ElevenLabs paper/pen prompts.
2. **`sfx_measure`.** Gates:
   - pitch glide > 3 semitones while pitched (that is the "gulp" / "ปิ้ว")
   - tail or length over the limit
   - most of the energy under 300 Hz (reads as a gulp on phones; try a 200 Hz high-pass variant)
3. **`sfx_listen`**, ≥ 3 runs, taking the median. **Default ear `gemini-3.1-pro-preview`**, which has about 250 requests/day. When its quota runs out, use `gemini-3-flash-preview`, which is less stable. `gemini-3.8-flash` failed the gulp test.
4. **`sfx_in_context`** against the real narration and music stem at the role's level. The audition scripts in `channel/sound/audition/` rebuild the episode mix bit-exactly from core's mix functions.
5. **`sfx_rank`**, then record the winner, runner-up and evidence in `channel/sound/SFX-PICKS.md`. Write `picked/<role>.wav`, pre-levelled for `{ path, normalize: false }` at sfx bus −8.

**Validation baseline:** the loop must still reject the two sounds Shin rejected (the old chart_draw sine sweep, the old card_in glide). Those wavs are in the cache; use them as a regression test whenever the ear model changes.

**Pending:** `channel/sound/audition/selection/pro-recheck.py` re-checks the v4 picks once the pro quota allows.

---

## 11. Full build, music, check, render, verify

From the repo root, with `E=project/finance-shorts/<ep>` and `N=<empty credential dir>`:
```
bun $E/gen-video-yaml.ts
ANIMTOOL_CREDENTIAL_DIR=$N bun core/src/cli/anim.ts build  $E/video.yaml --out $E/out
bun $E/make-music.ts                       # music file derived from out/timing.json: always after build
ANIMTOOL_CREDENTIAL_DIR=$N bun core/src/cli/anim.ts check  $E/video.yaml --out $E/out   # must be 0 issues
ANIMTOOL_CREDENTIAL_DIR=$N bun core/src/cli/anim.ts render $E/video.yaml --out $E/out --quality delivery
cp $E/out/<ep>.mp4 $E/out/<ep>-final-vN.mp4; cp $E/out/<ep>.srt $E/out/<ep>-final-vN.srt
```

**Verification checklist.** Don't skip any item; each one caught a real bug in ep01.
- [ ] **Length.** Shorts limit; target ≤ 178.4 s: `ffprobe -show_entries format=duration`.
- [ ] **Black frames.** `ffmpeg -i out.mp4 -vf blackdetect=d=0.1:pix_th=0.05 -an -f null -` shows 0 `black_start`.
- [ ] **Footage is playing.** SSIM between frames 1 s apart, on a text-free crop (`crop=1080:440:0:1470`), across every footage stretch. Should be < 0.95.
- [ ] **Captions.** Read every cue in the `.srt`:
  - no cue ending on แต่/ส่วน/โดย/หลัง/ถ้า
  - no split compound
  - no number split from its word ("เกือบ | 7%")
  - shortest cue ≥ ~0.4 s
  
  Fix with `dict.txt` first; `maxGraphemes` (14 vs 15) is a trade-off.
- [ ] **On-screen text.** Import each sequence module and print its `texts` (snippet in §13). Check that every allegation is attributed, the dates are right, there are no English month names, and the labels match the script's wording.
- [ ] **Contact sheet.** `ffmpeg -vf "fps=1/6,scale=270:-1,tile=10x3"`, plus full-size frames at every sequence join (±0.3 s). Look for empty stages, piles and blank cards.
- [ ] **Loudness.** The render log shows about −14 LUFS integrated with true peak ≤ −1.5 dBTP. The outro (last 2.4 s) measures about −22 LUFS.
- [ ] **SFX.** A flash-ear pass on 5-s snippets around one cue per role. No gulp, ปิ้ว or "too loud" negative should be heard in both runs.
- [ ] **Description.** `bun $E/gen-description.ts --media <every fx/sb/im/lg id used>`. Get the ids from `grep -oE "\b(fx|sb|im|lg)-[0-9]{2}\b" video.yaml sequences/*`.

---

## 12. Reporting

- **`out/REPORT.md`:** newest version on top. Cover what to watch, what changed and why, the provisional picks, the known weak spots, and what Shin must decide.
- **`RULINGS.md`:** one row per decision taken on Shin's behalf, with when, what, why, and where the options live.
- **Subagents can't Write report files** (the harness refuses). They return text; the controller saves it.
- **Memory:** update `finance-shorts-pilot-status` and add any new feedback rules.

---

## 13. Pitfalls and fixes

- **Words in zsh:** `set -- $var` doesn't word-split. Wrap loops in `bash -c '…'`.
- **The scratchpad is wiped on reboot.** Recreate the empty credential dir (`mkdir -p …/nocred`) before builds.
- **HyperFrames renders queue per user.** Parallel agents' renders wait on each other. That's fine, but avoid a full render while agents are checking.
- **Don't build while an agent is mid-edit in `core/`.** A build that happens to succeed is still fine, because cache keys depend only on the text sent to the TTS.
- **`--sequence` renders don't offset the music.** They play the bed from 0, so the outro lift is only audible in a full render (core gap).
- **The ear is a model.** Gemini flash's descriptions swing between runs; only the "heard in both runs" negatives are stable.
- **Stills are re-encoded at build** (EXIF is baked in). JPEGs lose one generation.
- **Footage extraction:** `RECIPE` v2 gives exact frames for off-grid windows.
- **Builds over ~3,500 footage frames** hit the 45 s page readiness budget. ep01 uses 1,068.
- **Media budget:** each footage frame is a JPEG preloaded by every page. Keep windows as long as they're shown, no longer.
- **Dumping on-screen texts:**
  ```
  for (const id of ["s01-hook", …]) { const m = await import(`<ep>/sequences/${id}.ts`); console.log(id, m.texts); }
  ```

---

## 14. Make it core: backlog, in order of payoff

Most of the episode-specific code above is generic. Promote it so ep02 is mostly script, media and storyboard:
1. **Episode toolkit package.** Move `gen-video-yaml`, `lint-script`, `read-through`, `asr-check` (+ Scribe), `gen-description` and `make-music` into `channel/episode-tools/`, with an `--episode <dir>` argument, plus `bun channel/episode-tools/new.ts <slug>` to scaffold §2.
2. **`anim check` rules:**
   - footage on screen past its window (frozen frame)
   - an empty-stage detector (> 1 s with nothing in STAGE)
   - every text box inside the safe area (not only captions)
   - caption cue audit over **every** cue, not sampled times
3. **A music outro in core** (`meta.music.outro: { liftDb, rise, hold, fade }`), so `make-music.ts` goes away and `--sequence` renders offset the music correctly.
4. **Kit fixes:**
   - promote `watchBoard`
   - export `waffle`/`move-columns`
   - fix `pctText` rounding
   - `columnPanels` positive values
   - a scalable "logo slot" outro card
5. **Fact lock and banned words in core** (spec P1 items 2 and 5); `lint-script.ts` covers them today.
6. **An on-screen text fact-check agent** run as a standard step after the sequences are built.
7. **Caption orphan rule:** `breakAt: phrase` still leaves `หลัง ‖ New York Times`. A cue may stretch past the cap to absorb a ≤ 3-grapheme orphan before a Latin run.
8. **Versioning:** core and `tools/sfx-mcp` are on `main` (done 2026-11-16). Still open: `project/finance-shorts` should become its own nested private git repo (the layout agreed on 2026-11-15).
9. **Dual format (Shin, 2026-11-16):** one production should give a long 16:9 clip plus several shorts cut from it. That design is the next session's work; see `docs/superpowers/specs/2026-11-16-dual-format-handoff.md`.
