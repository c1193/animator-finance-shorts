# ep01-nvidia storyboard (provisional, overnight 2026-11-16)

This is a shot list per script line, from `script.md` v3, before the fact-check fixes. It doesn't depend on a look: the look comes from `channel/` once the provisional G-S pick is made.

**Format:** 1080×1920 at 30 fps. Text stays in the S2 safe area (`spikes/s2-vertical/REPORT.md`). Footage and backgrounds go full-bleed.

**On screen the whole clip:**
- the as-of stamp `ข้อมูล ณ 16 พ.ย. 2026 03:06 น. · ราคาปิด 13 พ.ย.`, small, top-left inside the safe area. It shows in s01 and on the end card. In between, a mini version appears.
- a source chip per fact, from the ledger or register

| seq | lines | visual | components | media / data |
|---|---|---|---|---|
| s01-hook | "วันจันทร์ที่ 9 … พุ่งเกือบ 7%" / "ที่ใครๆ ก็บอกว่า … ทำไมถึงไม่ลาก" | **Opens on the chart, with no intro.** Bars for 9 Nov: NVDA red-down bar draws on "ร่วง 4.3%", then SOX up bar on "พุ่งเกือบ 7%". S&P and NDX fade in muted. On line 2, the question headline lands above the chart. Sting at t=0 | barChart, sourceChip, asOfStamp, headline | c-nov9-nvda/spx/ndx/sox |
| s02-context | "วันนั้นเป็นวันแรกหลังบอร์ด…ลาออก" / "Nvidia ไม่ได้บอกเหตุผล แต่ NYT…จีนปฏิเสธ" / "สภาผู้แทนฯ…ตกลงแล้ว" | Footage of Jensen walking on stage (fx-01, Berlin), credit chip. A **date rail** builds: 8 พ.ย. board probe → 9 พ.ย. → 11 พ.ย. ลาออก. Then an **allegation/response pair**: left card "New York Times รายงาน" (claim), right card "จีน: ไม่มีมูล เป็นการใส่ร้าย" (response). Then a Congress card: Mast · Moolenaar · Crawford, "ขู่ออกหมายเรียก", then a status stamp "Moolenaar (CBS, 15 พ.ย.): ตกลงแล้ว". Footage dims under the cards | footage, dateRail, claimCard + responseCard, sourceChip | fx-01; c-board-stmt-1108, c-resignation-accepted, c-nyt-intel-report, c-china-denial, c-house-letter-1112, c-moolenaar-agreed |
| s03-weight | "ทีนี้ เหตุผลแรก…น้ำหนัก…6%…12.6%" | Two rings: "S&P 500 6%" and "XLK 12.6%", counters ticking up on the cue | ring (kit), counter (kit), sourceChip | c-spy-weight, c-xlk-weight |
| s04-nov5 | "แต่วันที่ตลาดร่วงหนักจริงๆ คือ 5 พ.ย. …" / "วันนั้นตลาดกลัว… 40 จาก 41…" | The 5 Nov bar group: NVDA −9.3, SOX −12, Nasdaq −5.5 (on screen: NDX −6.4 and S&P −4.4 too). Then data-center b-roll (fx-04) with a big "40/41" counter and the label "ประชามติท้องถิ่นที่โหวตค้าน data center" | barChart, footage, counter, sourceChip | c-nov5-*, c-ballot-measures, c-driver-midterms; fx-04 |
| s05-thesis | "ดูจากตัวเลขแล้ว…" / "ขาลงรอบนี้เริ่มตั้งแต่ต้นตุลาคม…32%" | **The thesis chart:** three groups side by side: 5 พ.ย. (all down) / 9 พ.ย. (NVDA down, rest up) / ช่วงข่าวลาออก (NVDA −6.3 vs NDX −1.5). Then a price pair "$239 → $163, −32%" with dates. No price time series, because of the licence for price data (spec §12) | barChart (3 groups), counter, sourceChip | c-resign-window-*, c-peak, c-close-1113, c-drawdown |
| s06-soundbite | "ราวสามสัปดาห์ก่อนลาออก…" / **SOUNDBITE sb-02** / "คำถามคือ…Colette Kress…" | Berlin stage b-roll (fx-02, the Vera Rubin tray) under the lead-in. **Soundbite** sb-02 full-frame with its original audio: the narration pauses, the bed ducks, and the Thai subtitle from the transcript shows. Credit chip `Jensen Huang · NVIDIA GTC Berlin keynote · 21 ต.ค. 2026`. On Kress: a name card "Colette Kress · CFO + รักษาการ CEO" (no image is in the register) | footage, soundbite, nameCard, sourceChip | fx-02, sb-02; c-resignation-announced |
| s07-watch | "เช้ามืดวันพุธที่ 18…" / "guidance…108,000…108,900" / "ไตรมาส 4…14 สัปดาห์" | **Watch-point card** (channel signature): when, what, why. A guidance-vs-consensus pair: two bars 108.0 vs 108.9, sources NVIDIA vs LSEG. Then a **14-week strip**: 13 week blocks plus one highlighted extra | watchCard, barChart, weekStrip, sourceChip | c-earnings-thai-time, c-q3fy27-period, c-q3-rev-guide, c-consensus-rev-lseg, c-fy27-53wk-q4-14wk |
| s08-close | "ถ้าตัวเลขออกมาดี…ยังไม่มีใครตอบได้" | Data-center aisle b-roll (fx-04 or fx-05), slow push, dimmed. The open question as a headline. **End card:** as-of stamp, `ไม่ใช่คำแนะนำการลงทุน`, and "แหล่งข้อมูลทั้งหมดอยู่ใน description". Sting at the end | footage, headline, endCard | fx-05 |

## What this needs from the engine (P1 scope)

- **Must (core):**
  1. per-line audio tags (strip from screen/captions/cues; keep for TTS)
  2. 9:16 safe-area tokens + caption plate position + audit
  3. footage and stills in a sequence (S1 route)
  4. soundbite beats: audio-first slot, original audio in the mix, music duck, Thai subtitle from the transcript
- **Should (core):** chunker keep-together for English terms and number+unit, so S2's bad splits don't show in this clip.
- **Channel kit (project, built in S3):** barChart, sourceChip, asOfStamp, watchCard, footageFrame, headline. **Plus:** dateRail, claimCard/responseCard, nameCard, weekStrip, endCard.
- **Description export:** a small project script that turns ledger + register into the description's source list. Core-izing it is P1-proper.
- **Cut tonight** (see RULINGS): fact lock in `anim check`; the banned-word check in core (`lint-script.ts` covers both tonight).
