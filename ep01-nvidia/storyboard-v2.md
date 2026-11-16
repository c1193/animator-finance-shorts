# ep01-nvidia storyboard v2 (2026-11-16, after Shin's review of final-v1)

> **Superseded in parts by the shipped sequences (`sequences/*.ts`, v4).** Script v5.2 wording differs from the cue quotes here (e.g. s05 L2 bridge line, s06 "ตัวเลขคาดการณ์" instead of "guidance"), and **s07 has no end card**: it hard-cuts to the `// LOGO SLOT` question card with the music outro, and `ไม่ใช่คำแนะนำการลงทุน` lives in the description only. Deviations are recorded in RULINGS R23–R25. Use this file as the storyboard *template* (PLAYBOOK §7), not as the record of what shipped.

This storyboard is for script v5, which Shin approved at G-script on 2026-11-16. Look B and sound package 3 were confirmed at G-S. The rules come from Shin's feedback, recorded in memory as `finance-shorts-shin-feedback-v1`:
- events in real date order
- footage plays for the whole time it is on screen, otherwise use a still
- every named person gets a photo
- companies get logos
- captions are separate from the content: lower-centre, larger, a few words at a time
- credits sit on the media they credit
- stickers are big
- the vertical space is used

## Zones (9:16, 1080×1920)

Pixel values follow R19 (organic safe area, `../spikes/s2-vertical/organic-refs.md`):
- Text and key info stay in x 70–1010 × y 240–1440, but never at x ≥ 850 below y 840 (the button column).
- CAPTION owns y ≈ 1330–1440, frame-centred, at most 620 wide.
- So TOP ≈ y 240–420, and STAGE ≈ y 420–1300.
- On the right, STAGE content below y 840 ends at x 850.

| zone | holds | rule |
|---|---|---|
| **BLEED** | full-frame footage, photos as backgrounds, the ground | may run 0–1920 under the platform UI |
| **TOP** | date rail / section headline / as-of stamp | one thing at a time; the date rail stays up through a whole Part |
| **STAGE** | the hero visual: photo prints, news cards, the chart, big figures, stickers | big; it fills the width between the side insets |
| **CAPTION** | burned-in captions only | fixed lower-centre, one line, a few words, never moves |

- **Credits:** a small chip on the bottom-left corner *of the media it credits*, inside its frame. Never in a shared pile.
- **Sources:** a chip directly under the number or chart it sources.
- **Stickers:** pasted paper strips (`headline`) or rubber stamps (`statusStamp`). Hero size is ≥ 64 px type; a sticker is the biggest text on screen when it lands.

## Shots

| seq | line (cue) | STAGE | TOP | media / data |
|---|---|---|---|---|
| **s01-hook** | L1 "สื่อรายงานว่า Jensen Huang … ลาออก … สายลับจีน" | Opens on fx-01's Jensen-walks-on clip (19.5–22.95), full-bleed and **playing** (3.4 s). It then cuts to the **Jensen portrait** as a big print. On "ลาออก" a big "ลาออก" stamp hits the print. On "สายลับจีน" the **Alice Huang photo** print slides in, overlapping and tilted the other way, with its outlet credit on its corner and a small kicker strip `สื่อรายงาน · หน่วยข่าวกรองสหรัฐฯ สงสัย` | as-of stamp (first shot) | fx-01 19.5–22.95; im-01 (Jensen portrait); im-04 (Alice, label `หญิงที่ Reuters ระบุว่าเป็น Alice Huang`, credit `ภาพ: CTI/Reuters ผ่าน CNN · ไทเป 22 พ.ค. 2025`); c-resignation-reason-media |
| | L2 "หุ้น Nvidia ร่วงตามข่าว … ลากจริงไหม" | The photos slide back and dim. The **question** lands as a giant pasted headline: `Nvidia ตัวเดียว ลากทั้งตลาดได้จริงไหม?` with a marker loop on "ทั้งตลาด". The sting plays at t=0 | none | — |
| **s02-story** | L1 "ปลายตุลาคม New York Times รายงาน … Alice Huang … Megaspeed … สนิทสนมกับ Jensen" | **News card** with the NYT masthead (lg-04) `· 29 ต.ค.` with the Thai paraphrase `หน่วยข่าวกรองสหรัฐฯ ประเมินว่า Alice Huang ส่งข้อมูลให้จีน`, plus the Alice Huang print and a **Megaspeed logo chip** (lg-03 is white, so it goes on an ink chip) `Megaspeed · ลูกค้า Nvidia ในสิงคโปร์` | **date rail** for Part 1: `ปลาย ต.ค. · 8 พ.ย. · 9 พ.ย. · 11 พ.ย. · 12 พ.ย.`; the marker moves per line | c-nyt-intel-report, c-megaspeed-nvda-customer |
| | L2 "จีนปฏิเสธ … Megaspeed บอกว่า …" | Two big **response stickers**, each with its source chip: `จีน: "ไม่มีมูล เป็นการใส่ร้าย"` and `Megaspeed: เธอออกไปตั้งแต่ ส.ค. 2025` | rail on ปลาย ต.ค. | c-china-denial, c-megaspeed-response |
| | L3 "วันที่ 8 … จดหมายยอมรับว่านอกใจภรรยา … บอร์ดตั้งการสอบสวนอิสระ … วันจันทร์ … ลบ 4.3%" | A **Jensen print** with a paper strip `จดหมายของ Jensen · NVIDIA newsroom 8 พ.ย.`. Then the sticker `บอร์ดตั้งการสอบสวนอิสระ` with the **NVIDIA logo** (lg-01, unrecoloured, on a light card). Then a **big figure** `NVDA −4.3%` with `จันทร์ 9 พ.ย.` and its source chip | rail on 8 → 9 พ.ย. | c-huang-message, c-board-stmt-1108, c-nov9-nvda |
| | L4 "คืนวันที่ 11 สื่อรายงานว่าบอร์ดประชุมด่วน … วันรุ่งขึ้น … ลาออก … ลงอีก 4.3%" | **News card** with the CNBC logo (lg-05): `สื่อรายงาน: บอร์ดเรียกประชุม คืน 11 พ.ย. (เวลาสหรัฐฯ)`. v5.1 drops "ด่วน". Then a giant stamp `ลาออก · 12 พ.ย.`. On screen only, a **Kress print** (im-05) with the name card `Colette Kress · รักษาการ CEO`. Then a big figure `NVDA −4.3%` on 12 พ.ย. | rail on 11 → 12 พ.ย. | c-board-convened, c-resignation-announced, c-nov12-nvda |
| | L5 "แต่ถ้ามองทั้งภาพ … ตั้งแต่ต้นตุลาคม … ก่อนข่าว … ราว 32%" | **Price pair** on a mini date line: `$239.24 · 6 ต.ค. (ปิดสูงสุดรอบ 52 สัปดาห์)` → `$162.85 · 13 พ.ย.` with a giant `−32%`. A tick at `29 ต.ค. ข่าว NYT` sits *between* them, so the eye sees the slide started before it. No price time series (STYLE §4) | rail fades out | c-peak, c-close-1113, c-drawdown, c-driver-bearish-before-scandal |
| **s03-weight** | "ทีนี้ ที่ว่า Nvidia ลากตลาดได้ … น้ำหนัก … ราว 6%" | A big **waffle** across the stage width with 6 accent cells and a giant `6%`. A row underneath: `#1 Apple 7.9% · #2 Nvidia 6.1% · ณ 12 พ.ย.`, plus the source chip | section headline `ลากตลาดได้จริงไหม` | c-spy-weight, c-spy-weight-apple |
| **s04-days** | L1 "ย้อนไปวันที่ 5 … Nvidia ลง 9.3% … ชิปทั้งกลุ่ม … 12%" | **One chart for the whole sequence**: column panels with one panel per date, each holding two bars (Nvidia vs the labelled `หุ้นชิป (SOX)` index). It builds panel by panel; **5 พ.ย.** draws first, with both down and SOX deeper. Small sticker: `ตลาดกลัวการลงทุน AI ชะลอ` | **date rail** for Part 2: `5 พ.ย. · 9 พ.ย. · 12 พ.ย.`, starting with a visible "ย้อนไป" (the marker jumps back) | c-nov5-nvda, c-nov5-sox, c-driver-midterms |
| | L2 "พอวันที่ 9 … ชิปพุ่งเกือบ 7% แต่ Nvidia ร่วงอยู่ตัวเดียว" | Panel **9 พ.ย.** draws: SOX +6.9% up, Nvidia −4.3% down. Stickers: `ตัวเดียวในกลุ่มที่ร่วง` and the guard `วันนั้นทั้งตลาดเด้งแรง (น้ำมันลง)` | rail on 9 | c-nov9-sox, c-nov9-nvda, c-nov9-only-decliner, c-nov9-context |
| | L3 "และวันที่ 12 … ชิปลงแค่ 0.5%" | Panel **12 พ.ย.** draws: Nvidia −4.3%, SOX −0.5% | rail on 12 | c-nov12-nvda, c-nov12-sox |
| | L4 "สรุปคือ …" | The chart stays. Two big summary stickers land: `ข่าวเงินลงทุน AI → ลงด้วยกัน` over panel 5 and `ข่าวของ Nvidia เอง → ลงตัวเดียว` over panels 9 and 12, with marker loops | rail dims | — |
| **s05-soundbite** | L1 "ราวสามสัปดาห์ก่อนลาออก … เบอร์ลิน" | **fx-01 venue footage full-bleed and playing** (crowd and stage, continuous), with its credit chip on the frame | none | fx-01 1.3–15.05 (one continuous shot; the dissolve ends at ~1.3) |
| | SOUNDBITE sb-02 | sb-02 full-bleed with its original audio. The Thai subtitle sits in the CAPTION zone, and the credit is `Jensen Huang · GTC Berlin · 21 ต.ค. 2026` | none | sb-02 |
| | L2 "คำถามคือตัวเลขจริง … Colette Kress CFO ที่รักษาการ CEO" | fx-02 tray footage full-bleed and **playing**, dimmed. Then the **Kress print** (im-05) with the name card `Colette Kress · CFO / รักษาการ CEO` | none | fx-02 0.1–13.9 (no cut) |
| **s06-watch** | L1 "เช้ามืดวันพุธที่ 18 … ตีสี่ยี่สิบ" | A big **watch card** with the NVIDIA logo: `เมื่อไหร่: พุธ 18 พ.ย. ~04:20 น. (เวลาไทย)` | section headline `จุดเฝ้าระวัง` | c-earnings-thai-time |
| | L2 "guidance … 108,000 … 108,900" | Card row 2: two bars, `guidance ของ Nvidia $108.0B (±2%)` vs `นักวิเคราะห์ (LSEG) $108.9B`, each with its own source | — | c-q3-rev-guide(-low/-high), c-consensus-rev-lseg |
| **s07-close** | "ถ้าตัวเลขออกมาดี … ยังไม่มีใครตอบได้" | Full-bleed b-roll **playing**: fx-04 for 6.6 s, then fx-05 (it holds a cut at 4.3; same content). The open question as a pasted headline. Then the **end card**: as-of stamp, `ไม่ใช่คำแนะนำการลงทุน`, `แหล่งข้อมูลทั้งหมดอยู่ใน description`, and the sting | none | fx-05 1.4–6.2 (real; 1 cut at 4.3), then fx-04 3.367–8.5 (real, quick cuts; fine as a playing montage) |

## Footage budget
- Roughly 31 s of footage at 30 fps, about 930 frames, against a budget of about 3,500.
- **Project check before render:** in the delivery mp4, two frames 1 s apart inside every footage shot must differ.
