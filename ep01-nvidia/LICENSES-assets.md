# Asset license register (ep01-nvidia)

Spec §6.6: every asset used in the clip is listed with its source, licence and check date. Rows written by hand or by `addAssets()`.
Footage is declared per sequence under `media:` in video.yaml (from `sequences/<id>.extra.yaml`; sb-02 from script.md) and drawn live by core `footage()`; every window sits inside the register row's fileIn..fileOut, and licence, credit and provenance are the register's (`media/register.yaml`). The earlier placeholder stills were removed.

| id | file | source | license | author | fetched |
|---|---|---|---|---|---|
| fx-01 clip window | media/raw/fx-01.mp4, 19.55-20.95 s | register fx-01 (fileIn 1.0 .. fileOut 22.9; after the 19.500 cut) | register fx-01 licenceNote (tier 1, official @NVIDIA channel); credit "NVIDIA · GTC Berlin keynote · 21 Oct 2026" | NVIDIA | 2026-11-16 (s02-context) |
| fx-04 clip window | media/raw/fx-04.mp4, 4.53-6.27 s | register fx-04 (fileIn 1.933 .. fileOut 8.5; the dark-aisle shot between the 4.500 and 6.300 cuts) | register fx-04 licenceNote (tier 1, official @NVIDIA channel); credit "NVIDIA · 10 Years of NVIDIA DGX"; site not named on screen (register note) | NVIDIA | 2026-11-16 (s04-nov5) |
| fx-02 clip window | media/raw/fx-02.mp4, 9.2-13.9 s | register fx-02 (fileIn 0.1 .. fileOut 13.9; no cut inside) | register fx-02 licenceNote (tier 1, official @NVIDIA channel); credit "NVIDIA · GTC Berlin keynote · 21 Oct 2026" | NVIDIA | 2026-11-16 (s06-soundbite) |
| sb-02 soundbite | media/raw/sb-02.mp4, 0.96-6.32 s (picture and sound) | register sb-02 (fileIn .. fileOut exactly) | register sb-02 licenceNote (tier 1, official @NVIDIA channel); credit "Jensen Huang · NVIDIA GTC Berlin keynote · 21 Oct 2026" | NVIDIA | 2026-11-16 (s06-soundbite) |
| fx-05 clip window | media/raw/fx-05.mp4, 4.33-6.2 s | register fx-05 (fileIn 1.4 .. fileOut 6.2; the rack-aisle shot after the 4.300 cut) | register fx-05 licenceNote (tier 1, official @NVIDIA channel); credit "NVIDIA · 10 Years of NVIDIA DGX" | NVIDIA | 2026-11-16 (s08-close) |

## Sound effects (Freesound CC0)

Picked 2026-11-16 by the evidence-based SFX selection (`../channel/sound/SFX-PICKS.md`). They are prepared as `../channel/sound/picked/<role>.wav` but **not yet wired** into `sfx.yaml`.

CC0 needs no credit; it is given here anyway. Each file is the Freesound HQ mp3 preview, trimmed to one event and gained. Sidecars (`picked/<role>.wav.json`, `audition/freesound/*.json`) hold the licence URL, the trim and the gain.

| id | file | source | license | author | fetched |
|---|---|---|---|---|---|
| sfx whoosh | ../channel/sound/picked/whoosh.wav (preview 0.035-0.435 s, +4.37 dB) | "Page Turn 01", https://freesound.org/people/LilMati/sounds/397548/ | CC0 1.0 (http://creativecommons.org/publicdomain/zero/1.0/) | LilMati | 2026-11-16 |
| sfx card_in | ../channel/sound/picked/card_in.wav (preview 0-0.45 s, +25.78 dB) | "SlidePaperOnPaper.mp3", https://freesound.org/people/Korczu/sounds/648387/ | CC0 1.0 (http://creativecommons.org/publicdomain/zero/1.0/) | Korczu | 2026-11-16 |
| sfx chart_draw | ../channel/sound/picked/chart_draw.wav (preview 0-0.735 s, +10.44 dB) | "Sharpie marker drawing circle 01.wav", https://freesound.org/people/elliott.klein/sounds/321137/ | CC0 1.0 (http://creativecommons.org/publicdomain/zero/1.0/) | elliott.klein | 2026-11-16 |
| sfx stamp | ../channel/sound/picked/stamp.wav (preview 0.025-0.205 s, first hit only, +0.17 dB) | "Stamp", https://freesound.org/people/kermite607/sounds/362623/ | CC0 1.0 (http://creativecommons.org/publicdomain/zero/1.0/) | kermite607 | 2026-11-16 |
| sfx number_tick, chip_in | ../channel/sound/picked/number_tick.wav, chip_in.wav | ElevenLabs sound generation (audition T2, C3; prompts in `channel/sound/audition/library.yaml`) | commercial use per the ElevenLabs plan terms | generated | 2026-11-16 |
