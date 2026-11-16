# S3 sound packages (measured, not listened to)

Generated 2026-11-16 by `tools/gen.ts` (strictly one ElevenLabs request at a time); measured and reels built by `tools/measure.ts`
(numbers below are copied from `measurements.json` by that script). Nothing here has been listened to: numbers only.

| package | mood | folder |
|---|---|---|
| 1 | restrained newsroom pulse | `sound/1/`: bed.mp3, sfx.yaml (+ cache/sfx), sting.wav, reel.mp3 |
| 2 | warm analytical | `sound/2/`: bed.mp3, sfx.yaml (+ cache/sfx), sting.wav, reel.mp3 |
| 3 | minimal electronic | `sound/3/`: bed.mp3, sfx.yaml (+ cache/sfx), sting.wav, reel.mp3 |

## Beds (ElevenLabs Music `music_v1`, `force_instrumental: true`, mp3 44.1 kHz 192 kb/s; bed 1 requested 75 s, beds 2–3 requested 80 s and cut to 75 s)

| pkg | duration s | integrated LUFS | true peak dBTP | LRA LU | sample peak dBFS | RMS dBFS | 1–4 kHz vs full band dB | 1–4 kHz energy share % | above 300 Hz vs full band dB | RMS first 3 s / last 3 s dB | short-term LUFS min (window end t) / max, t ≥ 3 s | gaps: momentary < −35 LUFS, s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 75.05 | -16.6 | -0.8 | 0.3 | -0.8 | -17.3 | -41.5 | 0.0071 | -27.9 | -19.5 / -17.8 | -17.9 (3.1 s) / -16.3 | none |
| 2 | 75.05 | -16.0 | -1.5 | 5.1 | -1.6 | -18.9 | -32.9 | 0.051 | -9.2 | -17.1 / -18.0 | -26.2 (8.0 s) / -14.9 | 6.9–8.0, 23.5–24.0, 38.9–40.0, 55.0–56.0, 71.4–72.0 |
| 3 | 75.05 | -18.0 | -2.8 | 1.0 | -2.8 | -20.2 | -41.8 | 0.0066 | -9.5 | -21.8 / -21.3 | -18.8 (15.3 s) / -17.1 | none |

Beds 2 and 3 are take 2. Take 1 (kept in `<pkg>/take1/`) ended with a level drop in its last 2–4 s, and bed 2 take 1 also
rose for its first ~8 s, so neither had a loop-friendly ending. Take 2 asked for 80 s with an extra "starts at full groove" line,
and `bed.mp3` is its first 75 s (`atrim=end=75`, 50 ms fade-out); the raw 80 s take is `bed.raw.mp3`. Bed 1 is its 75 s take 1 as generated.

| pkg take 1 (replaced) | duration s | integrated LUFS | true peak dBTP | LRA LU | 1–4 kHz vs full band dB | RMS first 3 s / last 3 s dB | gaps: momentary < −35 LUFS, s |
|---|---|---|---|---|---|---|---|
| 2 | 75.05 | -16.6 | -1.3 | 1.8 | -42.0 | -28.8 / -34.7 | 0.2–0.7, 72.6–75.0 |
| 3 | 75.05 | -16.3 | -1.4 | 1.0 | -34.6 | -19.8 / -31.1 | 70.4–73.1, 73.9–75.0 |

Speech-band proxy: both channels averaged to mono at 48 kHz; RMS (`volumedetect` mean) of the signal through
`highpass=f=1000,highpass=f=1000,lowpass=f=4000,lowpass=f=4000` (two 2-pole Butterworth sections per edge) minus the full-band RMS; share % = 10^(dB/10).
The filter skirts let some energy outside 1–4 kHz through, so compare the numbers with each other and with these references through the same chain.
"Above 300 Hz" is the same RMS difference through `highpass=f=300,highpass=f=300`: how much of the bed survives a small phone speaker (energy below ~300 Hz is mostly lost there).

- pink noise (30 s, `anoisesrc color=pink seed=1`): 1–4 kHz -10.2 dB (9.5 %), above 300 Hz -3.6 dB
- Zie narration (`project/voice-casting/out/round2/2-zie-expressive.wav`, the round-2 voice-casting take): 1–4 kHz -9.7 dB (10.7 %), above 300 Hz -2.9 dB

Loop proxy: RMS of the first and last 3 s (mono). The bed is not checked for a sample-accurate seamless loop point.

## Stings (ElevenLabs sound generation `eleven_text_to_sound_v2`, requested 1.0 s, influence 0.6)

Raw output cached in `cache/sfx/`; `sting.wav` = leading silence removed (−50 dB), hard cut at 1.000 s, 80 ms fade-out, 48 kHz stereo s16.

| pkg | duration s | integrated LUFS | true peak dBTP | sample peak dBFS | RMS dBFS |
|---|---|---|---|---|---|
| 1 | 1.000 | -8.9 | 0.5 | 0.0 | -11.6 |
| 2 | 1.000 | -33.9 | -18.1 | -18.1 | -35.9 |
| 3 | 1.000 | -14.3 | -0.6 | -0.6 | -17.8 |

## SFX (core `prepareSfx`, concurrency 1, `eleven_text_to_sound_v2`; raw files in `<pkg>/cache/sfx/<key>.wav`)

Raw levels as generated. At mix time core brings every sound to a −6 dBFS sample peak, then applies placement gain and the bus gain (default −8 dB).
Integrated LUFS on files near 0.5 s rests on one or two 400 ms gating blocks; −70 or `-inf` means the gate rejected everything.

| pkg | id | duration s | integrated LUFS | true peak dBTP | sample peak dBFS | RMS dBFS | gain to −6 dBFS peak dB |
|---|---|---|---|---|---|---|---|
| 1 | chip_in | 0.50 | -26.3 | -0.2 | -0.7 | -33.0 | -5.3 |
| 1 | chart_draw | 1.49 | -5.3 | -0.9 | -0.9 | -6.7 | -5.1 |
| 1 | number_tick | 0.50 | -28.3 | -7.4 | -7.4 | -35.0 | 1.4 |
| 1 | card_in | 0.60 | -41.0 | -19.6 | -19.6 | -43.7 | 13.6 |
| 1 | whoosh | 0.71 | -22.4 | -0.3 | -0.3 | -14.7 | -5.7 |
| 1 | stamp | 0.60 | -28.5 | -5.2 | -5.7 | -33.6 | -0.3 |
| 2 | chip_in | 0.50 | -31.7 | -12.9 | -12.9 | -35.3 | 6.9 |
| 2 | chart_draw | 1.49 | -23.0 | -12.0 | -12.0 | -26.7 | 6.0 |
| 2 | number_tick | 0.50 | -36.1 | -16.7 | -16.7 | -41.9 | 10.7 |
| 2 | card_in | 0.60 | -37.1 | -27.2 | -27.3 | -43.5 | 21.3 |
| 2 | whoosh | 0.71 | -25.3 | -0.1 | -0.1 | -8.5 | -5.9 |
| 2 | stamp | 0.60 | -54.3 | -36.1 | -36.1 | -54.6 | 30.1 |
| 3 | chip_in | 0.50 | -24.5 | -11.6 | -11.9 | -27.8 | 5.9 |
| 3 | chart_draw | 1.49 | -6.6 | -4.3 | -4.3 | -10.7 | -1.7 |
| 3 | number_tick | 0.50 | -8.8 | -3.9 | -3.9 | -15.6 | -2.1 |
| 3 | card_in | 0.60 | -16.4 | -2.8 | -2.8 | -17.0 | -3.2 |
| 3 | whoosh | 0.71 | -19.7 | -0.5 | -0.5 | -21.7 | -5.5 |
| 3 | stamp | 0.60 | -34.4 | -10.2 | -10.5 | -28.7 | 4.5 |

## Reels (`<pkg>/reel.mp3`, libmp3lame 192 kb/s, 48 kHz)

Order: sting, 0.6 s gap, bed 0–20 s, gap, then each SFX in sfx.yaml order with a 0.6 s gap after it, then the sting again.
Static gains so packages compare at equal level: bed excerpt to -20 LUFS integrated (20 ms fade-in, 1 s fade-out),
sting and every SFX to a -6 dBFS sample peak (core's mix-time rule). No compression or limiting.

| pkg | duration s | integrated LUFS | true peak dBTP | bed gain dB | sting gain dB |
|---|---|---|---|---|---|
| 1 | 31.22 | -18.3 | -4.8 | -3.2 | -6.0 |
| 2 | 31.22 | -20.2 | -6.0 | -4.3 | 12.1 |
| 3 | 31.22 | -17.6 | -5.5 | -2.0 | -5.4 |

## Prompts

### 1: restrained newsroom pulse

Bed (75 s):

> Restrained, focused and serious, understated tension without drama. A tight low synth-bass pulse in steady eighth notes, a soft muted kick on every beat, a dry quiet rim click, and sparse muted felt-piano chords low in the register every two bars. 100 bpm, minor key. Instrumental background bed for a calm, analytical finance explainer, with a male voice-over on top the whole time. Leave room for speech: no lead melody, nothing bright or busy in the midrange, no busy hi-hats; the energy sits in the low end with a little soft high air. Constant energy from the first bar to the last: no intro, no build-up, no drop, no breakdown, no outro, no fade-out; it ends mid-groove so the track loops back to its start seamlessly. No vocals, no choir, no spoken words. Not a TV news theme: no brass fanfare, no timpani, no cinematic hits, no risers, no hype EDM.

Sting:

> a short sonic logo under one second: one tight low muted synth pulse followed by a single soft low muted piano note, dry, restrained, clean ending, no voice

SFX (`sfx.yaml`):

| id | duration s | influence | prompt |
|---|---|---|---|
| chip_in | 0.5 | 0.5 | a small tight muted click with a soft low thump, a tag snapping into place on a screen, dry, short, clean, no music, no voice |
| chart_draw | 1.5 | 0.5 | a smooth soft low electronic sweep rising slowly while lines are drawn, muted and dry, no beeps, clean, no music, no voice |
| number_tick | 0.5 | 0.5 | a single quiet dry mechanical tick, like one digit flipping on a counter, short, clean, no music, no voice |
| card_in | 0.6 | 0.5 | a soft dull slide and low thud of a thick card settling onto a desk, dry, short, clean, no music, no voice |
| whoosh | 0.7 | 0.5 | a soft short low air whoosh of a subtle camera pan, muted, no sharp hiss, clean, no music, no voice |
| stamp | 0.6 | 0.5 | a firm low muted thud of a heavy rubber stamp pressed onto paper, single hit, dry, short, clean, no music, no voice |

### 2: warm analytical

Bed (75 s):

> Warm, thoughtful and curious, unhurried. Soft electric piano chords with a gentle tremolo, a mellow marimba playing a sparse low pattern, a round warm bass, and light brushed drums with a laid-back gentle groove. 88 bpm, major-seventh harmony. It starts at full groove on the very first beat, with every instrument already playing. Instrumental background bed for a calm, analytical finance explainer, with a male voice-over on top the whole time. Leave room for speech: no lead melody, nothing bright or busy in the midrange, no busy hi-hats; the energy sits in the low end with a little soft high air. Constant energy from the first bar to the last: no intro, no build-up, no drop, no breakdown, no outro, no fade-out; it ends mid-groove so the track loops back to its start seamlessly. No vocals, no choir, no spoken words. Not a TV news theme: no brass fanfare, no timpani, no cinematic hits, no risers, no hype EDM.

Sting:

> a short sonic logo under one second: two warm soft electric piano notes rising, with a soft low marimba tap, gentle and warm, clean ending, no voice

SFX (`sfx.yaml`):

| id | duration s | influence | prompt |
|---|---|---|---|
| chip_in | 0.5 | 0.5 | a soft rounded wooden tap, a small wooden tile placed on a table, warm, short, clean, no music, no voice |
| chart_draw | 1.5 | 0.5 | a soft warm quick rising run of gentle wooden mallet taps, light and smooth, no melody, clean, no voice |
| number_tick | 0.5 | 0.5 | a single soft wooden click, like one bead sliding on an abacus, short, clean, no music, no voice |
| card_in | 0.6 | 0.5 | a soft warm paper slide, a thick card sliding across a wooden desk and settling, short, clean, no music, no voice |
| whoosh | 0.7 | 0.5 | a gentle soft warm air whoosh, like a page turning quickly, short, clean, no music, no voice |
| stamp | 0.6 | 0.5 | a warm dull thud of a rubber ink stamp pressed onto paper on a wooden desk, single hit, short, clean, no music, no voice |

### 3: minimal electronic

Bed (75 s):

> Minimal, clean and modern, precise and calm. Sparse clean synth plucks in a slow low-register arpeggio, a soft airy pad held underneath, a gentle sub bass, and minimal soft electronic percussion: a muted kick and a very soft shaker. 110 bpm, neutral mood. It starts at full groove on the very first beat, with every instrument already playing. Instrumental background bed for a calm, analytical finance explainer, with a male voice-over on top the whole time. Leave room for speech: no lead melody, nothing bright or busy in the midrange, no busy hi-hats; the energy sits in the low end with a little soft high air. Constant energy from the first bar to the last: no intro, no build-up, no drop, no breakdown, no outro, no fade-out; it ends mid-groove so the track loops back to its start seamlessly. No vocals, no choir, no spoken words. Not a TV news theme: no brass fanfare, no timpani, no cinematic hits, no risers, no hype EDM.

Sting:

> a short sonic logo under one second: a clean two-note rising synth pluck motif with a short airy shimmer, minimal, clean ending, no voice

SFX (`sfx.yaml`):

| id | duration s | influence | prompt |
|---|---|---|---|
| chip_in | 0.5 | 0.5 | a clean soft short low-pitched digital blip, a subtle user interface pop, short, clean, no music, no voice |
| chart_draw | 1.5 | 0.5 | a clean smooth rising sine-wave sweep with a faint soft digital shimmer, gentle, clean, no music, no voice |
| number_tick | 0.5 | 0.5 | a tiny clean digital tick, a single soft electronic click, short, clean, no music, no voice |
| card_in | 0.6 | 0.5 | a soft clean synthetic swipe ending in a gentle low electronic thump, a user interface panel sliding in, short, clean, no music, no voice |
| whoosh | 0.7 | 0.5 | a soft clean synthetic air whoosh, a smooth filtered noise sweep, short, clean, no music, no voice |
| stamp | 0.6 | 0.5 | a short low clean electronic thump with a tiny click on top, like a digital stamp confirming, single hit, short, clean, no music, no voice |

## Using a package in a look (no new API calls)

A video loads ONE sfx library (`meta.sfx.library`, default `sfx.yaml` next to `video.yaml`), so:

1. Copy `sound/<n>/sfx.yaml` into the look folder (next to its `video.yaml`) and append the sting as a path sound:
   `sting: { path: <rel from the look folder>/sound/<n>/sting.wav }`.
2. Copy `sound/<n>/cache/sfx/*.wav` and `*.json` into `<look folder>/cache/sfx/`. `anim render` only looks there; the keys
   (model, prompt, duration, influence) are unchanged by the copy, so nothing is generated. Skip this and render pays for
   the six sounds again and gets different takes.
3. Bed: `meta.music: { path: <rel>/sound/<n>/bed.mp3 }` (default gain −18 dB, ducked under the narration). The engine plays it
   from 0 s, trims it at the narration end and only loops it (hard seam) past 75 s.
4. Sting at the very start: a beat starts at its first sentence, after the 0.5 s lead-in, so place it on the first beat with
   `{ sound: sting, offset: -0.5 }` (times clamp at 0). Peak-normalised to −6 dBFS like every SFX, then the bus gain.
