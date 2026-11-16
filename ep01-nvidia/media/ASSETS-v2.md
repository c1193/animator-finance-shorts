# Asset pass for v2 (2026-11-16; the controller's condensed copy of the asset agent's report)

Each new file has a row in `register.yaml`, with source URL, printed caption, printed credit, on-screen credit and licence note.

| id | what | px | credit on screen | licence |
|---|---|---|---|---|
| im-04 | Alice Huang: CTI frame, Taipei dinner, 22 May 2025 (CNN 10 Nov; the same frame ran on CBS 15 Nov) | 1879×1326 | ภาพ: CTI/Reuters ผ่าน CNN | Tier 3, no licence. Shin approved its use (R20). Label it as carefully as CBS does: "a woman identified by Reuters as Alice Huang" |
| im-05 | Colette Kress headshot (NVIDIA newsroom bio) | 1920×1920 | ภาพ: NVIDIA newsroom | press headshot |
| im-06 | Jensen on stage, GTC Berlin 2026 (NVIDIA online press kit) | 7866×5247 | ภาพ: NVIDIA · GTC Berlin 2026 | press kit |
| lg-01/02 | NVIDIA logo, horizontal and vertical (nvidia.com logo and brand page) | SVG | NVIDIA | Trademark, identification only. **Never recolour** (NVIDIA lists that as misuse); the wordmark is black, so it needs a light card. The SVGs have heavy padding |
| lg-03 | Megaspeed logo (megaspeed.ai) | 559×292 PNG, white | Megaspeed International | Trademark; white, so it needs an ink chip |
| lg-04/05/06 | NYT, CNBC and CBS News mastheads (Wikimedia Commons) | SVG | — | PD-textlogo plus trademark; dark, so they need light cards |

The Jensen portrait already exists as im-01 (byte-identical to the newsroom headshot).

## Footage hard cuts (scene > 0.1; 0.3 misses some)
- **fx-01:** dissolve until ~1.3, cuts at 15.050, 19.500 and 22.950
- **fx-02:** cut at 0.067 only
- **fx-03:** cuts at 1.300, 3.233, 5.000 and 8.633
- **fx-04:** cuts at 1.933, 3.367, 4.500, 6.300, 7.500 and 8.533 (7.5–8.5 is fibre cabling, not racks)
- **fx-05:** cuts at 1.367 and 4.300, then black from 6.267

**Longest continuous shots:**

| clip | time (s) | length | content | notes |
|---|---|---|---|---|
| fx-02 | 0.067–14.0 | 13.9 s | the Vera Rubin tray | best at 10.8–13.9 |
| fx-01 | 1.3–15.05 | 13.75 s | venue | dark |
| fx-03 | 8.633–14.0 | 5.4 s | CG aerial | it is a render, so label it |
| fx-01 | 19.5–22.95 | 3.45 s | Jensen walks on | — |

**No real data-centre shot runs ≥ 4 s without a cut.** For a playing b-roll, use fx-05 1.4–6.2 (1 cut) and fx-04 3.367–8.5 (quick cuts) as a montage.

**Not done:** new b-roll. yt-dlp is ≤ 720p without a JS runtime, and that runtime was not fetched.
