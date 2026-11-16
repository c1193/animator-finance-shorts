# Channel STYLE (locked by Shin 2026-11-16: look B "print" + sound package 3's bed; SFX v4 evidence picks)

This is the art direction for every clip of the finance-shorts channel. Tokens live in `look.ts` and components in `kit/`. Where this file and the code disagree, the code wins. Shin confirmed look B and sound package 3 at G-S (2026-11-16) and accepted ep01 v4. The **rules** below are the channel signature (spec §4).

## 1. What is locked (the signature)
- **Voice and script:** spec §5. Zie on `eleven_v4`, stability 0.0, one free-text audio tag per line. Pūd-direction writing.
- **As-of stamp:** `ข้อมูล ณ <d MMM yyyy HH:mm น.>`, top-left inside the safe area, in the first shot only (`asOfStamp`, rubber-stamp entrance). The full as-of line is also in the description.
- **Source chip:** every number and every piece of footage carries one.
  - `ที่มา  <publishers>` for data, `ภาพ  <credit>` for media.
  - It sits with what it sources (§3): a credit with its media (in a print's bottom margin, or bottom-left on footage), a source under its number. Never in a shared pile.
  - Publishers come from the ledger and credits from the register (`credit(id)` in the episode's `sequences/common.ts`): never typed by hand.
- **Watch-point card:** `จุดเฝ้าระวัง` with the rows ดูอะไร / เมื่อไหร่ / ทำไมสำคัญ and one recoloured icon. It says what to watch, when, and why, never what to do (spec §3.3).
- **No end card** (Shin, 2026-11-16). The clip ends on its last spoken line, then about 2.6 s of music over a paper card, which is the slot for the channel logo once one exists (`// LOGO SLOT` in the closing sequence). `ไม่ใช่คำแนะนำการลงทุน` and the sources live in the description.
- **No intro.** Clips open on the hook. The sting (≤ 1 s) is the only brand sound.

## 2. Look B "print"
- **Ground** `#e7e9e4` (cool newsprint), **ink** `#111317`, **one accent** ultramarine `#2a3bd6`, used for the marker, the card tab and the chip tick. Never a second accent.
- **Market colours ≠ status colours.** Up is `--up` teal `#0b8577`; down is `--down` crimson `#c81e5b`. Status `--ok`/`--bad` are yellow-green and orange. Never use Nvidia or brand green as a channel colour (a logo keeps its own colours).
- **Photos and event pictures are prints:** a white margin, tilted about −1.6° (a second print overlapping tilts the other way), with a hard offset shadow `10px 12px 0 #1113171f` and no blur. **Video goes full-bleed** and plays. Headlines are pasted on as white paper strips.
- **The marker** is a felt-pen loop or underline in the accent, seeded (`markerLoop`). Use one per shot at most, on the hero item.
- **Type:**
  - Anuphan 700 for headlines and figures (`--fs-headline` 78 px).
  - IBM Plex Sans Thai for body and captions.
  - Nothing under 24 px.
  - Thai goes only through `ctx.text.th`.
- **Shape:** square corners (radius 0) and flat fills. No gradients, glow, blur or soft shadows.

## 3. 9:16 layout (organic safe area, RULINGS R19; kit v2 after Shin's v1 review)
The safe area is core's (`core/src/runtime/safe-area.ts`, the `--safe-*` tokens; `ctx.safe` in a sequence). The channel never redefines it; `kit/tokens.ts` mirrors it as `SAFE`, `CAPTION` and `ZONE` for layout constants.

**Zones** (1080×1920):

| zone | y | holds | rule |
|---|---|---|---|
| BLEED | 0–1920 | full-frame footage, photos as backgrounds, the ground | may run under the platform UI; keep faces, logos and numbers inside the safe area |
| TOP | 240–420 | the date rail (`dateTrack`), a section headline, or the as-of stamp | one thing at a time; a date rail stays up through its whole Part |
| STAGE | 440–1290 | the hero content: prints, news cards, stickers, figures, the chart | big, filling the width; one hero per moment, at most three units on screen, each in its own space |
| CAPTION | 1308–1440 | the engine's captions only | nothing else is ever drawn here |

**Text box.** Text and key information stay in x 70–1010 for y 240–840, then x 70–850 for y 840–1440: x ≥ 850 below y 840 is the platforms' button column. A card or print may cross y 840, but its text below that line ends by x 850; a card that crosses it is at most 780 wide (x 70–850).

**Captions.** Set in `video.yaml` `meta.captions`, drawn by core: frame-centred, one line, 68 px, plate bottom on y 1440 (`bottomPx: 480`), at most 620 wide (x 230–850). `maxGraphemes` is chosen so no cue wraps (ep01: 14). Sequences never draw or move captions.

**Placement rules.**
- **Credits are one small line that never covers the picture** (Shin, 2026-11-16: two-line chips hid the photos). `ภาพ <credit> · <where, when>`: the parts on one line, joined with ` · `, in 20 px type (`CREDIT_PX`, `kit/source-chip.ts`).
  - **On a print** it is the photo's caption: in the print's bottom paper margin, left-aligned with the picture (`photoPrint` `credit`). The bottom margin is widened from 16 to 39 px to hold it (`PRINT_CREDIT_MARGIN`); the box stays the outer box, so the picture is 23 px shorter. A line wider than the picture shrinks to 16 px (`CREDIT_MIN_PX`); only past that does it drop trailing parts, never the first one (the outlet). Lay out prints wide enough that this never happens (s01's stepped-back prints are 380 wide for Alice Huang's credit).
  - **On full-bleed footage** (`footageFrame` + `sourceChip` kind `media`) it is a small one-line chip on a translucent dark plate (`--credit-plate`), bottom-left at x 70, its bottom at or above y 1290, clear of the caption band (y 1308–1440). It stays in x 70–850.
  - Either way it moves, tilts and leaves with its media.
- **Sources sit under their number:** a `ที่มา` chip directly under the figure, card or sticker it sources (`moveFigure` / `pricePair` `source`, or a top-left-anchored `sourceChip` under the item). A logo or masthead is its own attribution and needs no chip.
- **Stickers are at least 64 px** (`sticker`, `STICKER_MIN_PX`): a pasted paper strip, an ink strip, or an accent rubber stamp. When it lands, a sticker is the biggest text on screen. A response to an allegation is at least as big as the allegation's headline, and sits next to it.
- **Full-bleed footage keeps playing** for its whole time on screen. A clip shorter than its shot is a still in disguise: use the still as a print instead, or cut away when the clip ends. Check: two frames 1 s apart inside every footage shot differ.
- **Every named person gets a photo** (`photoPrint`), never a bare name; a name card is a label on the print. **Companies get their logo** (`logoChip`, never recoloured: white marks on an ink chip, dark or colour marks on a light chip). News outlets get their masthead on a `newsCard`.
- **Order, not piles:** a label sits on its print (`photoPrint` `label`), a tab sits on its sticker, a chip sits under its number. Nothing shares a corner with something it doesn't belong to.

**Kit v2 parts** (`kit/`): `dateTrack` (TOP rail), `photoPrint` (still as a print: crop/reframe/resize, credit, label, tags), `newsCard` (masthead, date, kicker, headline), `logoChip` / `logoMark`, `sticker` (paper, ink, stamp; speaker tab), `moveFigure` (a day's move, row or stack, with its source), `pricePair` (two dated prices, a dated tick between, a giant change, its source).

## 4. Charts
- Grouped horizontal bars (`barChart`), one band per day or group, with the hero row first and the others muted (0.55).
- Value labels sit at the base, with a U+2212 minus and an explicit plus, at 1 decimal place, matching the script's rounding.
- Bars draw on the cue of the word that names them. Each number carries its claim id in the code.
- Never draw a price time series until a price-data source with suitable terms is chosen (spec §12). Use point pairs instead (`$239.24 → $162.85`).

## 5. Motion
- Hero actions land on their word's cue, and new text lands on a held frame.
- Entrances: print drop, stamp press, paper-strip slide, bars drawn left to right from zero.
- No camera whip moves in these shots. A slow push on footage is fine (1 → 1.04).

## 6. Sound (`sound/`)
- **Bed:** `sound/bed.mp3` (package 3), 75 s, looped under the narration at −20 dB and ducked by it. Each episode's `make-music.ts` loops it to the clip's length and adds the outro lift after the last line.
- **SFX (v4, 2026-11-16):** paper/pen foley picked by evidence with `tools/sfx-mcp` (`sound/SFX-PICKS.md`; briefs, negatives and level targets in `sound/roles.yaml`). Each `sound/picked/<role>.wav` is pre-levelled for `{ path, normalize: false }` at sfx bus −8.

| role | sound | vs speech |
|---|---|---|
| `whoosh` (shot changes) | page turn | −9.4 dB |
| `card_in` (cards and prints) | paper sliding on paper | −10 dB |
| `chart_draw` (bars) | Sharpie marker stroke | −10 dB |
| `number_tick` (figures) | soft typewriter key | −12 dB |
| `stamp` | rubber stamp | −10 dB |
| `chip_in` (source chips) | none | — |
| `sting` | first beat only | — |

- **Rejected by Shin's ear:** pitched glides (the "gulp" card_in), sine sweeps (the "ปิ้ว" chart_draw) and anything louder than about −8 dB vs speech. These are encoded as negatives and gates in the tool. Never choose a sound from a prompt alone: run the evidence loop (PLAYBOOK §10).
- At most one SFX per hero action.
## 7. Don't
- Don't put an allegation on screen without who alleged it and the other side's answer next to it (spec §3.4).
- Don't call anything bull or bear, or say buy or sell.
- Don't give a person a title they no longer hold.
- No tier-3 media (spec §7). Every media item is in the episode's `media/register.yaml`.
