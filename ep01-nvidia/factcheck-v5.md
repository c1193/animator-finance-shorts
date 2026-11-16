# ep01-nvidia: v5 fact-check (independent, 2026-11-16)

This is the controller's condensed copy of the independent checker's report. The check ran on script v5. The three must-fixes are applied in v5.1, and the ledger rows below are added.

**Result:** 15 pass · 3 fix · 0 drop. Every number held.

**Re-fetched raw and matched verbatim:**
- NVIDIA newsroom: the Huang message and the Nov 8 board statement
- the SEC copy of the CEO-transition PR
- CNBC Nov 5, Nov 8 and Nov 13
- SF Standard Nov 8 and CBS Nov 12
- the StockAnalysis NVDA history
- the SSGA SPY xlsx (as of 12 Nov: Apple 7.904389 is #1, NVIDIA 6.137977 is #2)

**Blocked:** Yahoo returned 429 and Investing.com 403. So `c-nov9-sox` (+6.85%), `c-nov12-sox` (−0.544%) and `c-nov5-sox` (−12.25%) rest on the ledger's Yahoo tokens and v4.1's Investing.com read. `c-nov12-sox`'s quote is a paraphrase; swap in the raw tokens when Yahoo is reachable.

## Must-fix (all applied in v5.1)

| line | problem | applied fix |
|---|---|---|
| L29, 8 Nov letter | "ยอมรับว่านอกใจภรรยา" is verbatim true ("I was unfaithful to my wife.", nvidianews.nvidia.com/news/a-message-to-our-company), but the cited claim's quote did not hold it, and it is personal content (notes §5). Next to the probe it reads as "a probe into the affair". The board tied the probe to the "foreign intelligence effort" reporting | New ledger row `c-huang-unfaithful`. The line adds the board's dated side: "โดยตอนนั้นบอกว่ายังไม่มีเหตุให้เชื่อว่าความลับของ Nvidia หรือความมั่นคงถูกกระทบ". Shin approved the personal line at G-script (R22) |
| L30, 11–12 Nov | "ด่วน" is in no source. "คืนวันที่ 11" is US time (Thursday morning in Thailand). "เปิดเรื่อง" presupposes the report is true. "กับพนักงาน" needs `c-resignation-reason-media` | "สื่อรายงานว่าคืนวันที่ 11 ตามเวลาสหรัฐฯ บอร์ดเรียกประชุม หลัง New York Times รายงานว่ามีความสัมพันธ์อีกเรื่องกับพนักงาน …", with the id added. The quote stops before the clause naming the second person; keep it that way |
| L40, summary | v5 dropped the scope, so 3 days read as a general rule. Some of it is also substitution: FXStreet notes money moving to the wider AI trade, and AMD was +17% Mon–Thu | "ดูจากสามวันนี้ …", plus `c-nov12-sox` |

## Passes worth knowing

- **Hook:** the attribution holds. CNBC Nov 13: "resigned on Thursday after two separate extramarital affairs — one with an alleged Chinese spy and the other with an employee — were made public". "หนึ่งในนั้น" keeps the plural, so the spy is not given as *the* reason.
- **L27 "ผู้บริหารของ Megaspeed":** fine inside the NYT clause (it matches the NYT, HFAC and CNBC labels). L28 gives Megaspeed's "left in Aug 2025" right after. "อดีตผู้บริหาร" is an option (CBS Nov 12: "a former executive at the company Megaspeed").
- **L31, 32% guard:** the slide began in early October. NVDA was already −10.0% by the Oct 28 close (215.38), before the NYT story on Oct 29. This line is what discharges the hook's "ร่วงตามข่าว".
- **L38, Nov 9:** this passes **only if** the on-screen text "วันนั้นทั้งตลาดเด้งแรง (น้ำมันลง)" `{c-nov9-context}` is up during the line.

## Build checks the checker set
- The Nov 9 context text is on screen during s04 L2.
- $239.24 is labelled "ราคาปิดสูงสุดรอบ 52 สัปดาห์", never all-time high.
- Keep the as-of stamp and "ไม่ใช่คำแนะนำการลงทุน" (end card and description).
- Nice-to-have: put "ตามเวลาสหรัฐฯ" on the date rail.

## Ledger edits (done)
- **New row `c-huang-unfaithful`.**
- **`c-driver-bearish-before-scandal`:** second quote added in the note ("since the slide began in early October").
- **`c-board-convened`:** timing note added (late Wed ET = Thu morning ICT; the announcement came Thursday morning ET).
