# ep01-nvidia media

R2 (Task 6) did this work on 2026-11-16. `register.yaml` holds the data for every file in `raw/`, one row per file. This README covers the ranking, the reasons and the caveats.

## Clocks and how to cut

- **`in` / `out`** are source-video timecodes. Each download is a padded section, fetched with `--download-sections` and `--force-keyframes-at-cuts`. File time 0 equals the requested section start, exact to the frame. Soundbites carry about 1 s of padding on each side.
- **`fileIn` / `fileOut`** are seconds from the start of `file`. Cut with these values directly.
  - For soundbites they mark the first word's start and the last word's end, taken from the Scribe words JSON.
  - For footage they mark the usable range, checked against ffmpeg scene cuts.
- **Words JSON** (`transcripts/sb-*.json`) holds raw ElevenLabs Scribe output. Each file was transcribed **from the final downloaded file**, so every `start`/`end` sits on the same file-relative clock as `fileIn`/`fileOut`.
  - Words that fall inside the padding are not part of the soundbite. sb-02 is the one case: its pre-roll has "…to think,", which Scribe heard as "But to think". When building subtitles, ignore words that end before `fileIn`.
  - The JSON is left exactly as returned. Use the `en` text in the register, which fixes "Ver Rubin" to "Vera Rubin".
- **Spoken length** is `fileOut − fileIn`.

## Title check (read before writing any credit or line)

I fetched the NVIDIA newsroom executive-bios page on 2026-11-16 at about 03:10 +07:00 (https://nvidianews.nvidia.com/bios). It lists:
- **Colette Kress** as "Interim CEO; EVP, Chief Financial Officer";
- **Jensen Huang** under "Founders" as "Founder". His bio reads: "Jensen Huang founded NVIDIA in 1993 and **previously served** as president, chief executive officer, and a member of the board of directors."

This **agrees with R1's ledger**. research/notes.md says Huang resigned on Nov 11/12 and the board accepted it effective immediately; Kress is interim CEO and stays CFO (`c-resignation-accepted`, `c-resignation-announced`). I only read R1's notes.

The consequences for media:
- All soundbites date from **before** the resignation. The latest is 21 Oct 2026, and the YouTube titles still say "CEO".
- The register credits therefore carry **no job title**, only "Jensen Huang · event · date". On screen, "then-CEO" or "former CEO" is the script's call.
- **Framing changes, sb-01 most of all.** The forward view of "$1 trillion through 2027" was given in March 2026 by a CEO who has since left.
  - The script should present it as "what Huang said in March", a benchmark from the former CEO.
  - It is not the company's current outlook, which is whatever Kress and the Q3 guidance say.
- The same applies to sb-04, which is his argument, and to the demand lines in sb-02 and sb-05.

## Soundbites, ranked

**Cap status.** sb-02, sb-03 and sb-05 are within the ≤ 8 s rule. sb-04 is at the limit (8.02 s). sb-01 (8.64 s) needs a waiver. **Top pick within the rule: sb-02.**

The "why it fits" column is my editorial reasoning, not a sourced claim. Anything the script states as fact needs a ledger row.

| rank | id | event (published) | spoken | in spec | why it fits (my reasoning) |
|---|---|---|---|---|---|
| 1 | sb-01 | GTC 2026 keynote, San Jose, 16 Mar 2026 | 8.64 s | **no, needs a waiver** | His own forward figure ($1 trillion through 2027). In my view, the natural benchmark to hold the Q3 numbers and guide against, framed as the former CEO's March view. |
| 2 | sb-02 | GTC Berlin keynote, 21 Oct 2026 (VOD uploaded 23 Oct) | 5.36 s | **yes** | The most recent on-camera demand statement I found. Short, clean, face on screen. |
| 3 | sb-04 | GTC Taipei keynote, 1 Jun 2026 | 8.02 s | **at the limit** | His argument against the "is this spending justified?" worry: tokens are profitable, so AI companies build more AI factories. |
| 4 | sb-03 | GTC Berlin keynote, 21 Oct 2026 | 3.04 s | **yes** | The product-ramp watch point ("Vera Rubin is in full production"; ledger has `c-vera-rubin-full-production`). He stands behind the hardware. Pairs with fx-02. |
| 5 | sb-05 | GTC Berlin keynote, 21 Oct 2026 | 5.86 s | **yes** | Gives a sense of build-out scale: his cost of a 1 GW AI factory, about $50B for the whole facility. Wide shot, face small. |

### sb-01: GTC 2026 keynote (https://www.youtube.com/watch?v=jw_o0xr8MWU, 00:53:42.620–00:53:51.260)
- EN: "I see through 2027 at least $1 trillion."
- TH: "ผมมองเห็นถึงปี 2027 อย่างน้อย 1 ล้านล้านดอลลาร์"
- **Over 8 s.** He pauses for 2.7 s after "2027" and for 0.8 s after "least". There is no clean cut ≤ 8 s that keeps the thought. Options:
  - accept 8.64 s;
  - close the pause with a cutaway. **This edits quoted speech**: it removes 2.7 s from inside a real person's sentence. The meaning is unchanged, but it is still an edit to a quote. Shin's call, and disclose it if used;
  - use the alternate A below.
- **The line has no noun, and the TH subtitle must not add one.** About 60 s earlier, at ~00:52:41 by auto-caption (±2 s), he says: "We saw $500 billion dollars of very high confidence demand and purchase orders for Blackwell and Rubin through 2026. I said that last year." He then builds up to the line: "right now where I stand, a few short months after GTC DC, one year after last GTC, right here where I stand…"
  - The script lead-in has to supply what the $1 trillion refers to.
  - That referent needs a ledger source, such as NVIDIA's own GTC 2026 recap, not our reading of the clip.
- Audience cheering starts at `fileOut`.

### sb-02: GTC Berlin keynote (https://www.youtube.com/watch?v=v-NGxyPjcrE, 00:40:54.160–00:40:59.520)
- EN: "The amount of token consumption has gone through the roof. GPU demand has really gone through the roof."
- TH: "ปริมาณการใช้ token พุ่งทะลุเพดาน ดีมานด์ GPU ก็พุ่งทะลุเพดานจริงๆ"
- Context: just before this, he explains that more agents are being developed and used, and that agents "have to use a lot of tokens to think".
- On screen, he stands in front of a stage chart labelled "3.9T". I did not identify what the chart shows, so don't describe it.
- The video ID matters. v-NGxyPjcrE is the 23 Oct VOD re-upload. The live stream (PvFjbPYEOZI, 21 Oct) is 119 s longer, so timecodes do not transfer between the two. The offset was not measured.

### sb-04: GTC Taipei keynote (https://www.youtube.com/watch?v=wSp6AiNIrsY, 00:10:02.200–00:10:10.220)
- EN: "Because it is now profitable, the AI companies want to build a lot more tokens, generate a lot more tokens, build more AI factories."
- TH: "เพราะตอนนี้ทำกำไรได้แล้ว บริษัท AI ก็อยากสร้าง token เพิ่มอีกเยอะ ผลิต token เพิ่มอีกเยอะ สร้าง AI factory เพิ่มขึ้น"
- The subject is dropped, as Thai allows, so nothing is added.
  - In the source, "it" means tokens. The referent is "Tokens are now profitable units of revenues" at 00:09:57.3–00:10:01.4, outside the cut. **The lead-in must name tokens.**
  - Only if the edit cannot do that, an editorial-bracket variant is "เพราะตอนนี้ [token] ทำกำไรได้แล้ว …". It stays out of the register, and needs Shin's OK at G-script.
- This is Jensen's claim, not a fact. The script must frame it as his answer ("Jensen's argument is…"), not as proof that AI is profitable.
- 8.02 s by Scribe; silencedetect gives about 8.03 s.

### sb-03: GTC Berlin keynote (https://www.youtube.com/watch?v=v-NGxyPjcrE, 00:20:56.540–00:20:59.580)
- EN: "So Vera Rubin is in full production. It's nice to kind of see it."
- TH: "Vera Rubin เข้าสู่การผลิตเต็มรูปแบบแล้ว ได้เห็นแบบนี้ก็ดีนะ"
- Shorter option: cut after "production." at file 2.760 s, which gives 1.92 s and the TH "Vera Rubin เข้าสู่การผลิตเต็มรูปแบบแล้ว".
- Auto-captions have "…production, and it's nice…". Both Scribe runs have no "and".

### sb-05: GTC Berlin keynote (https://www.youtube.com/watch?v=v-NGxyPjcrE, 00:14:36.940–00:14:42.800)
- EN: "A 1-gigawatt data center, 1-gigawatt AI factory, costs about $50 billion."
- TH: "data center ขนาด 1 กิกะวัตต์ AI factory ขนาด 1 กิกะวัตต์ ต้นทุนราว 50,000 ล้านดอลลาร์"
- He continues with what the figure covers: "Land, power, shell, all of the compute, networking, storage, power, cooling…" The $50B is the whole facility, not Nvidia's share.
- Wide shot in front of the DSX platform slide. Use it as audio over a framed card, or accept a small face.

### Alternates (not downloaded; timecodes from Scribe on scouting audio)
- **A. GTC 2026 keynote** (jw_o0xr8MWU), 00:50:10.640–00:50:17.840, 7.20 s.
  - EN: "The computing demand for NVIDIA GPU is off the charts. Spot pricing is skyrocketing."
  - Safe ≤ 8 s substitute for sb-01's demand angle. It has no $ figure.
- **B. GTC Taipei keynote** (wSp6AiNIrsY), 00:40:20.520–00:40:26.580, 6.06 s.
  - EN: "Compute demand is incredibly high, and compute demand is the constraint."

### Gaps (time-boxed, not found)
- **No 2026 clip from an official NVIDIA channel** has Jensen on **China**, or on the **"AI bubble"** by name.
  - The only "bubble" hits were the pregame hosts (Berlin pregame, rySnll4sgu4). They are not Jensen, so I did not use them.
  - GTC DC 2025 (lQHK61IDFH4, ~01:01:32) has "visibility into half a trillion dollars… this doesn't include China… we're excluding China". It is stale, superseded by sb-01, and contains a "$500 million… billion" slip. I did not use it.
- **NVIDIA IR webcasts**: investor.nvidia.com returned 403 to a scripted fetch. Earnings-call audio, which could hold Q&A on China or customer spending, is unchecked. It would be audio-only, with no face.
- **Rejected because the speaker is not Jensen:**
  - Berlin 00:27:04 "largest infrastructure build-out in history" (video narrator);
  - "Demand is insane" in yLMjEpMio2w (Ronnie Vasishta, NVIDIA SVP).

## B-roll (mute-only, downloaded video-only)

| id | what | source | file range |
|---|---|---|---|
| fx-01 | Keynote venue: crowd, lights, stage screen. Then Jensen walks on stage (cut at 19.5 s) | GTC Berlin keynote, 21 Oct 2026 | 1.0–22.9 s |
| fx-02 | Product close-up: Vera Rubin compute tray pulled and held up | GTC Berlin keynote | 0.1–13.9 s |
| fx-03 | **CG render**: DGX rack, then aerial over an AI-factory hall (cut at 8.633) | "10 Years of NVIDIA DGX" (24 Sep 2026) | 3.3–13.9 s |
| fx-04 | **Real** data center: NVIDIA DGX racks, aisles (unnamed site). File 0–1.93 s is a CG-to-hall dissolve and is excluded | "10 Years of NVIDIA DGX" | 1.933–8.5 s |
| fx-05 | **Real**: technician pulls a DGX tray, then a rack aisle | "10 Years of NVIDIA DGX" | 1.4–6.2 s |

- Every shot was checked on a contact sheet with a 9:16 centre-crop guide.
- I dropped one Berlin DSX "AI factory" aerial and deleted it. Its active picture was 1920×540 (letterboxed inside the keynote screen), useless for 9:16.
- The standalone DSX video (qDF7ARVxbWU) is also letterboxed and carries partner UI overlays.
- Footage is 1080p h264. A 9:16 centre crop of 1080p is 608×1080, upscaled. If that looks soft, the Berlin keynote also exists in 1440p and 2160p VP9/AV1.

## Stills

| id | what | source | licence |
|---|---|---|---|
| im-01 | Jensen studio headshot, 1920×1920 | NVIDIA newsroom bio page, "Download Headshot" (asset path 2026-04) | company newsroom, tier 1. No explicit licence text on the page (see doubts) |
| im-02 | Jensen close portrait, 30 Apr 2026, 1745×2324 | Wikimedia Commons, Anderseidesvik | **CC BY-SA 4.0** |
| im-03 | NVIDIA HQ sign, Santa Clara, 3711×3020 | Wikimedia Commons, Will Buckner (from Flickr) | CC BY 2.0 |

I checked each Commons licence through the Commons API (`prop=imageinfo&iiprop=extmetadata`) on 2026-11-16.

Alternate, not downloaded: "File:P20250430JB-0891 (cropped).jpg". It is a White House photo, public domain as US government work. But it shows Jensen at an April 2025 White House event with President Trump. The episode covers a Congress matter, so I kept political framing out.

## Transcription route

- **ElevenLabs Scribe (`scribe_v1`) worked.** The key has STT access; every call returned 200 with word timestamps. I made one request at a time: 7 scouting calls and 5 final calls.
- Gemini was not needed.
- I cross-checked the EN text against YouTube auto-captions.
  - The only disagreements were "Ver Rubin" (fixed in `en`) and a possible "and" in sb-03.
  - Scribe gives the numbers as digits ("2027", "$50") or words ("one trillion"). The `en` field normalises them.

## Licence doubts

1. **Tier label.** All rows say tier 1, following the plan's example. Spec §7 also lists "short clips from a keynote" under tier 2: keep them short, with our analysis voiced over them and not as the main content. The soundbite exception (voice-over pauses) is spec §7's own rule.
2. **Content ID.** These are NVIDIA's own uploads. Soundbites keep the original audio, which makes a claim more likely than with muted b-roll (spec §12; untested). The fx-03/04/05 source has a music bed, which is why those files were downloaded video-only.
3. **im-01 (newsroom headshot).** The page offers it for download to media, but I found no licence or usage statement beyond "Copyright © 2026 NVIDIA Corporation". The NVIDIA Terms of Service were not read.
4. **im-02 (CC BY-SA 4.0).** ShareAlike may require the derived work to be licensed BY-SA if the video counts as an adaptation. Commons also flags personality rights. If that is a problem, prefer im-01 or im-03, which is CC BY with no SA.
5. **fx-03 is a render.** Don't present it as a real facility. fx-04 is real but the site is unnamed, so don't caption it as a specific data center.
6. **Third-party-stage videos** on @NVIDIA were not used. For example, Jensen and Satya Nadella at Microsoft Build (HyicRmHu17w) may not be NVIDIA-produced.
