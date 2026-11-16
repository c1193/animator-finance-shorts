# ep01-nvidia fact-check (Task 8, independent)

- **Checked:** 2026-11-16, 03:28–03:51 ICT (end time from `date`).
- **Script:** `script.md` draft v3, mtime 03:36:04. That edit renamed section headers only; every spoken line is identical to the text checked. Line numbers below refer to the current file.
- **Checker:** a fresh agent that did not write the script.
- **Result: 20 pass · 6 fix · 1 drop** (27 rows: 3 titles, 7 on-screen facts, 17 spoken or soundbite lines).
- **Must-ship before voicing:** title 3 (drop), L18, L19, L30.
- **Light fixes:** L20, L27, and the on-screen period label.
- **L15 passes only if the L18 fix ships.**

## Bottom line

- Every cited number holds up against re-fetched or alternative sources. The problems are framing:
  1. **Nov 9 has no context.** The hook day was a broad rebound: oil fell, every S&P sector rose, and chips were bouncing back from their worst week since April 2025. The script never says so, so the hook's question ("ทำไมไม่ลาก") gets an implied answer it can't support.
  2. **L30 reads a common shock as Nvidia "dragging" the market.**
     - On Nov 5 the chip group fell harder than Nvidia.
     - For the resignation, L30 then switches index (SOX to Nasdaq-100) and uses a two-day window whose second day was a PPI-driven chip selloff.
  3. **L19 implies the spy report is why Huang resigned.** It also says "คนใกล้ชิด" (which a Thai listener hears as an insider) and leaves out Megaspeed's answer, which notes §5 requires.
- **Script length:** the fixes add 3 spoken lines (4 with the optional Nvidia-response line), from 16 to 19 or 20.
- **Lint:** both fix builds below pass `lint-script.ts` with 0 errors and 0 warnings, the same as the original.
  - Only the spoken lines and title 3 were lint-tested.
  - The on-screen label is not in lint scope.

## Method and access notes

**Re-fetched raw (curl), text-matched:**
- every NVIDIA, SEC, CNBC, CBS, AP/ADN, SF Standard, HFAC, TRT, Zacks, MarketPulse, Yahoo-article, GBH and SSGA source cited by the script
- every non-Yahoo ledger quote for the cited claims was found verbatim on its page
- **Exception:** the Yahoo chart-token quotes, which were not re-fetched (see the next block)

**Yahoo chart API: HTTP 429 on query1 and query2, so no Yahoo token was re-fetched.** Substitutes:
- **NVDA:** StockAnalysis history page (raw) and 24/7 Wall St. (raw).
- **SOX and Nasdaq-100:**
  - Investing.com historical-data pages, read **through the WebFetch summariser**, not raw. Every Nov 4–13 close matched the ledger's Yahoo tokens.
  - 24/7 Wall St. Nov 6 and Nov 10 (raw): the Nov 4, 5, 6 and 9 levels.
  - NST wire copy (raw): the Nov 9 SOX and S&P moves.

**HFAC Nov 12 letters (scans):** viewed as images. The Huang and Teter letters match the ledger's transcriptions word for word.

**NST article:**
- The agency is not shown in the extracted text; StockAnalysis cites the same story as Reuters.
- It gives NVDA −4.20% on Nov 9, against −4.27% from StockAnalysis and 24/7 Wall St.

**FXStreet Nov 9:** raw page fetched, and the quoted sentence was grepped there.

**sb-02:**
- The YouTube caption endpoint returned empty, so the clause before the cut rests on R2's `media/README.md` ("…have to use a lot of tokens to think").
- That clause is consistent with the "…to think," audible in the 7 s file, but it was not independently verified.

**Time-zone basis:**
- Market dates (Nov 5, 9, 12, 13) are US session dates in ET. Nov 9, 2026 is a Monday in ET.
- The Nov 13 close is 16:00 ET, which is 04:00 ICT on Sat 14 Nov.
- Earnings were converted ET/PT → ICT with the tz database.

**Search snippets:** nothing below relies on a snippet alone.

## Table

| line | verdict | evidence | fix |
|---|---|---|---|
| L1 title 1 "Nvidia ตัวเดียวลากทั้งตลาดได้จริงไหม" | pass | A question; no factual claim. | |
| L1 title 2 "วันที่ Nvidia ร่วง แต่หุ้นชิปทั้งกลุ่มพุ่ง" | pass | Nov 9: NVDA −4.27% (https://stockanalysis.com/stocks/nvda/history/ "Nov 9, 2026 … 178.67 −4.27%"). SOX +6.85%: "Nvidia was the only stock in that index to fall" (https://247wallst.com/investing/2026/11/10/the-nasdaq-100-just-had-its-best-day-since-march-without-nvidias-help/). | |
| L1 title 3 "CEO ลาออกไม่ได้ลากตลาด แต่อะไรลาก" | **drop** | This is the causal claim notes §5 bans ("market shrugged off Huang's exit"). SOX Nov 11→13: 10,564.1→10,146.3 = −3.95% (Investing.com). Yahoo Nov 13 live: "Stocks sank amid a series of tremors, from Nvidia CEO Jensen Huang stepping down to elevated oil prices and a sell-off in government bonds." | Remove. Optional neutral replacement: `3) ข่าว Nvidia ลากตลาดได้แค่ไหน` |
| On-screen "ข้อมูล ณ 16 พ.ย. 2026 03:06 น. (ราคาปิด 13 พ.ย.)" | pass | Matches ledger `asOf` 2026-11-16T03:06+07:00. The last close is Fri Nov 13 ET (StockAnalysis "Nov 13, 2026 … 162.85"). The banner mixes an ICT clock with a US session date (see note N1). | |
| On-screen "ไม่ใช่คำแนะนำการลงทุน" | pass | Spec §3 rule 7. | |
| On-screen: House chairs Mast, Moolenaar, Crawford + subpoena threat {c-house-letter-1112} | pass | The scan was viewed (https://foreignaffairs.house.gov/sites/evo-subsites/republicans-foreignaffairs.house.gov/files/evo-media-document/11.12.26-chairmen-letter-to-mr-jensen-huang.pdf):<br>• dated "November 12, 2026"<br>• signed by Mast (Chairman, House Committee on Foreign Affairs), Moolenaar (Chairman, House Select Committee on the CCP) and Crawford (Chairman, House Permanent Select Committee on Intelligence)<br>• "closed-door, transcribed interview on December 1, 2026"<br>• "Failure to cooperate … will result in the House Foreign Affairs Committee issuing a subpoena"<br>• "by 8 p.m. EST on November 13, 2026, or a subpoena will be issued."<br>See note N2. | |
| On-screen "ไตรมาส 3 ปีงบ 2027 (ส.ค.–ต.ค. 2026)" {c-q3fy27-period} | **fix** | The quarter ran 27 Jul–25 Oct 2026. Call PR: "third quarter of fiscal year 2027, which ended October 25, 2026". 10-Q: "For the quarterly period ended July 26, 2026". Notes §5 prescribe "ราว". | `ไตรมาส 3 ปีงบ 2027 (ราว ส.ค.–ต.ค. 2026)` |
| On-screen consensus source "LSEG" {c-consensus-rev-lseg} | pass | CNBC Nov 13: "Analysts are projecting 91% year-over-year revenue growth to $108.9 billion, according to LSEG." (https://www.cnbc.com/2026/11/13/nvidia-stock-jensen-affair-ai.html) | |
| On-screen Oct 6 close $239.24 → Nov 13 close $162.85 {c-peak, c-close-1113} | pass | StockAnalysis: "Oct 6, 2026 242.10 243.37 238.93 239.24" and "Nov 13, 2026 169.91 170.00 158.39 162.85". See note N3. | |
| On-screen sb-02 credit "Jensen Huang · NVIDIA GTC Berlin keynote · 21 Oct 2026" | pass | YouTube live stream PvFjbPYEOZI: published "2026-10-21T04:17:38-07:00", "Join NVIDIA founder and CEO Jensen Huang live from Berlin". AP caption: "keynote on the company's GTC event in Berlin, Germany, Wednesday, Oct. 21, 2026". | |
| L14 hook: วันจันทร์ที่ 9 พฤศจิกายน หุ้น Nvidia ร่วง 4.3% แต่หุ้นชิปทั้งกลุ่มกลับพุ่งเกือบ 7% {c-nov9-nvda, c-nov9-sox} | pass | Nov 9, 2026 is a Monday (US session). NVDA −4.27% (StockAnalysis; 247wallst: "lost 4.27%, or $7.97, to $178.67"). SOX +6.85% to 10,033.93 (247wallst; Investing.com); NST: "shot up 6.90 per cent". "ทั้งกลุ่ม" is accurate: NST "Nvidia was the sole decliner in the index on Monday". | |
| L15: ที่ใครๆ ก็บอกว่า Nvidia ตัวเดียวลากได้ทั้งตลาด วันนั้นทำไมถึงไม่ลาก | pass | A rhetorical question. It passes **only if the L18 fix ships**: without it the script never says Nov 9 was a broad rebound day, which is the most obvious answer to this question. | |
| L18: วันนั้นเป็นวันแรกหลังบอร์ด Nvidia ตั้งการสอบสวนเรื่อง Jensen Huang และอีกสองวันต่อมา Jensen ก็ลาออก {c-nov9-nvda, c-board-stmt-1108, c-resignation-accepted} | **fix** | **The facts hold.**<br>• Board, Nov 8 (https://nvidianews.nvidia.com/news/statement-from-nvidia-board-of-directors): "initiating an independent investigation in light of recent reporting that founder and CEO Jensen Huang has been the target of a foreign intelligence effort".<br>• 8-K: "On November 11, 2026, the Board … accepted the resignation". "สองวันต่อมา" is accepted on the 8-K date; the press says Thursday Nov 12.<br>**Two problems.** (a) "สอบสวนเรื่อง Jensen" makes him sound like the suspect, when the board calls him the target. (b) The line omits what else moved Nov 9:<br>• NST (https://www.nst.com.my/amp/business/corporate/2026/11/1574335/wall-street-jumps-oil-slide-cools-inflation-worries-nvidia): "US stocks rallied on Monday, as a drop in oil prices tempered inflation fears and helped the S&P 500 rebound from its biggest weekly drop since April 2025"; "Each of the 11 major S&P 500 sector indexes rose"; SOX "shot up 6.90 per cent after plunging more than 12 per cent last week".<br>• 247wallst Nov 10: "Brent crude fell 5.85% … easing inflation concerns. Short covering also added to the gains."<br>• FXStreet: "some investors believe last Thursday's 5.5% sell-off … might have overdone it". | Replace with three lines:<br>`- [clear and measured] วันนั้นเป็นวันแรกหลังบอร์ด Nvidia ตั้งการสอบสวน จากรายงานข่าวว่า Jensen Huang ตกเป็นเป้าของปฏิบัติการข่าวกรองต่างชาติ {c-nov9-nvda, c-board-stmt-1108}`<br>`- [matter-of-fact] แต่วันเดียวกันนั้นทั้งตลาดก็เด้งแรง ส่วนหนึ่งเพราะราคาน้ำมันลง และหุ้นชิปตัวอื่นเด้งกลับหลังร่วงหนักไปเมื่อสัปดาห์ก่อน {c-nov5-sox}`<br>`- [clear and measured] อีกสองวันต่อมา Jensen ก็ลาออก {c-resignation-accepted}`<br>The middle line needs a **new ledger row `c-nov9-context`** (see below). Append its id once the row exists. |
| L19: Nvidia ไม่ได้บอกเหตุผล แต่ New York Times รายงานว่าหน่วยข่าวกรองสหรัฐฯ ประเมินว่าคนใกล้ชิดของ Jensen ส่งข้อมูลให้จีน ซึ่งจีนปฏิเสธว่าเป็นการใส่ร้าย {c-resignation-reason-media, c-nyt-intel-report, c-china-denial} | **fix** | **Each fact holds.**<br>• The 8-K and PR give no reason.<br>• CNBC Nov 5 (https://www.cnbc.com/2026/11/05/nvidia-jensen-huang-china-spy-congress.html): "U.S. intelligence found Alice Huang, a Chinese citizen determined to be funneling information to Beijing, had "developed a close relationship" with Jensen Huang".<br>• AP: "The so-called Chinese spy allegation is unsubstantiated. It is nothing but smears against China".<br>**(1) Implied cause.** "ไม่ได้บอกเหตุผล **แต่** NYT รายงาน…" presents the spy assessment as the reason. The press gives a different one. CNBC Nov 13: "resigned on Thursday after two separate extramarital affairs — one with an alleged Chinese spy and the other with an employee — were made public"; "The board convened late Wednesday after The New York Times reported on the other affair".<br>**(2) "คนใกล้ชิดของ Jensen"** reads in Thai as an aide, insider or family member, which implies an NVIDIA insider leaked. She was an executive at an outside customer. SF Standard: "an executive at Singapore-based Nvidia customer Megaspeed".<br>**(3) The other side is missing (notes §5).** CBS Nov 15 (https://www.cbsnews.com/news/nvidia-alice-huang-jensen-ai-china-singapore-megaspeed/): "Megaspeed International said Alice Huang … left the company in August 2025 and has no current role. It did not comment on the allegations that Alice Huang is a suspected Chinese spy." | **Controller's choice; both pairs lint clean.**<br>**Variant B (recommended default, no personal content per notes §5):**<br>`- [careful and neutral, matter-of-fact] Nvidia ไม่ได้บอกเหตุผลที่ Jensen ลาออก ส่วนเรื่องที่สภาคองเกรสจับตา คือ New York Times รายงานว่าหน่วยข่าวกรองสหรัฐฯ ประเมินว่าอดีตผู้บริหารของ Megaspeed บริษัทลูกค้าของ Nvidia ในสิงคโปร์ ที่สนิทกับ Jensen ส่งข้อมูลให้จีน {c-resignation-reason-media, c-nyt-intel-report, c-house-letter-1104}`<br>`- [careful and neutral] จีนปฏิเสธว่าเป็นการใส่ร้าย ส่วน Megaspeed บอกว่าผู้บริหารคนนี้ออกจากบริษัทไปตั้งแต่ปี 2025 และไม่ขอตอบเรื่องข้อกล่าวหานี้ {c-china-denial, c-megaspeed-response}`<br>**Variant A (states the press-reported reason; contains a personal reference that notes §5 discourages, so Shin's call):**<br>`- [careful and neutral, matter-of-fact] Nvidia ไม่ได้บอกเหตุผล แต่สื่อรายงานว่าเขาลาออกหลังเรื่องความสัมพันธ์ส่วนตัวถูกเปิดเผย รวมถึงกับอดีตผู้บริหารของ Megaspeed บริษัทลูกค้าของ Nvidia ในสิงคโปร์ {c-resignation-reason-media, c-nyt-intel-report, c-megaspeed-response}`<br>`- [careful and neutral] New York Times รายงานว่าหน่วยข่าวกรองสหรัฐฯ ประเมินว่าเธอส่งข้อมูลให้จีน ซึ่งจีนปฏิเสธว่าเป็นการใส่ร้าย ส่วน Megaspeed บอกว่าเธอออกจากบริษัทไปตั้งแต่ปี 2025 และไม่ขอตอบเรื่องข้อกล่าวหานี้ {c-nyt-intel-report, c-china-denial, c-megaspeed-response}`<br>**Optional line after either pair** (Nvidia's own side, dated before the resignation):<br>`- [matter-of-fact] ก่อนหน้านั้น Nvidia บอกว่าลูกค้าได้แค่ข้อมูลธุรกิจทั่วไป ไม่มีข้อมูลที่เกี่ยวกับความมั่นคงเลย {c-nvda-spokesperson-1105}` |
| L20: สภาผู้แทนฯ สหรัฐฯ เรียกให้ Jensen มาให้ปากคำ ซึ่ง John Moolenaar หนึ่งในประธานกรรมาธิการบอกว่า Jensen ตกลงแล้ว {c-house-letter-1112, c-moolenaar-agreed} | **fix** | **(1) It wasn't "the House".** Three committee chairs *requested* it; the scan reads "we request that you appear …". CNBC calls them "House Republican committee leaders".<br>**(2) "ตกลงแล้ว" is correctly attributed** to Moolenaar. CBS Face the Nation (https://www.cbsnews.com/news/john-moolenaar-michigan-republican-face-the-nation-transcript-11-15-2026/): "Yes, he has, and also representatives from Nvidia. We are in the process of discussing exact dates…"; Brennan: "You just don't have a date?" — Moolenaar: "Yes, that's correct." No confirmation from NVIDIA or Huang was found.<br>**(3) The line drops "no date yet",** which the ledger's own suggested wording keeps. | `- [matter-of-fact] ประธานกรรมาธิการสามคณะในสภาผู้แทนฯ สหรัฐฯ ขอให้ Jensen มาให้ปากคำ ซึ่ง John Moolenaar หนึ่งในสามคนนี้บอกว่า Jensen ตกลงแล้ว แต่ยังไม่ได้กำหนดวัน {c-house-letter-1112, c-moolenaar-agreed}` |
| L23: … ในกองทุนที่อิง S&P 500 Nvidia หนักราว 6% ส่วนในกองทุนหุ้นเทค XLK หนักถึง 12.6% {c-spy-weight, c-xlk-weight} | pass | SSGA SPY xlsx, "Holdings: As of 12-Nov-2026": "NVIDIA CORP … 6.137977" (Apple 7.904389). SSGA XLK xlsx, same date: "NVIDIA CORP … 12.620105" (Apple 16.251888). See note N4. | |
| L26: แต่วันที่ตลาดร่วงหนักจริงๆ คือ 5 พฤศจิกายน Nvidia ลง 9.3% หุ้นชิปทั้งกลุ่มลงถึง 12% และ Nasdaq ร่วงแรงสุดตั้งแต่เมษายน 2025 {c-nov5-nvda, c-nov5-sox, c-nov5-nasdaq} | pass | NVDA "Nov 5, 2026 … 181.60 −9.26%" (StockAnalysis). SOX (https://247wallst.com/investing/2026/11/06/chip-stocks-just-had-their-second-worst-day-on-record/): "settled at 9,011.14, a loss of 1,257.52 points, or 12.25%"; Investing.com "−12.25%". CNBC (https://www.cnbc.com/2026/11/05/qualcomm-earnings-chip-stocks-election.html): "The Nasdaq plunged 5.5% on Thursday, its worst day since April 2025." See note N5. | |
| L27: วันนั้นตลาดกลัวว่าการลงทุนสร้าง AI จะชะลอ หลังผลเลือกตั้งกลางเทอม ที่คนโหวตค้าน data center ไป 40 จาก 41 ประชามติท้องถิ่น {c-driver-midterms, c-ballot-measures} | **fix** | **On the page:**<br>• CNBC: "after this week's midterm election results raised concerns on Wall Street that the artificial intelligence buildout is poised to slow down"<br>• "41 local ballot measures … Voters sided against data centers in each measure except one"<br>**Other causes the sources also name:**<br>• the same CNBC article: "Qualcomm contributed to the selloff after issuing a disappointing earnings forecast" and "the combination of rising interest rates, ballooning capital needs and the Democratic sweep"<br>• 247wallst Nov 6: "Nomura's Charlie McElligott said the bigger driver was hedge funds selling the year's biggest winners"<br>As written, the line makes the midterms the single cause. | `- [relaxed, explaining to a friend] วันนั้นตลาดกลัวว่าการลงทุนสร้าง AI จะชะลอ ส่วนหนึ่งเพราะผลเลือกตั้งกลางเทอม ที่คนโหวตค้าน data center ไป 40 จาก 41 ประชามติท้องถิ่น {c-driver-midterms, c-ballot-measures}` |
| L30: ดูจากตัวเลขแล้ว Nvidia ลากตลาดได้ตอนที่ข่าวเป็นเรื่องเงินลงทุน AI แต่ถ้าเป็นข่าวของ Nvidia เอง อย่างช่วงข่าวลาออก Nvidia ลง 6.3% ขณะที่ Nasdaq-100 ลงแค่ 1.5% {c-resign-window-nvda, c-resign-window-ndx, c-nov5-sox, c-nov9-sox} | **fix** | **The numbers are right:** NVDA 173.73→162.85 = −6.26% (StockAnalysis); NDX 28,374.25→27,943.74 = −1.52% (Investing.com, matching the ledger tokens). **The reading is not fair, for three reasons:**<br>**(1) Nov 5 shows a common shock, not Nvidia dragging.** The group fell *more* than Nvidia: SOX −12.25% vs NVDA −9.26%. 247wallst: "Micron … dropped 17.46% … Lam Research … fell 16.36% … NVIDIA … fell a smaller 9.26%".<br>**(2) The index switches.** The hook and L26 use the chip index, but this line swaps to the Nasdaq-100. Over the same window SOX was −3.95% (c-resign-window-sox), which the script omits.<br>**(3) The window is confounded.**<br>• Nov 12, the announcement day: NVDA −4.34%, SOX −0.54%, NDX −0.30%.<br>• Nov 13: NVDA −2.01%, SOX −3.43%, NDX −1.22% (StockAnalysis; Investing.com).<br>• Yahoo Nov 13 (https://finance.yahoo.com/markets/live/stock-market-today-friday-november-13-dow-sp-500-nasdaq-nvidia-ppi-141451558.html): "Nvidia (NVDA) shares slipping amid a chip-sector sell-off following a hotter-than-expected inflation reading"; AMD and Broadcom fell ~9% and ~6% intraday. | **Primary (announcement day):**<br>`- [thinking it through, a small realization] ดูจากตัวเลขรอบนี้ ถ้าข่าวเป็นเรื่องเงินลงทุน AI หุ้นชิปทั้งกลุ่มร่วงไปด้วยกัน แต่ถ้าเป็นข่าวของ Nvidia เอง ตัวอื่นไม่ค่อยตาม อย่างวันที่ข่าวลาออกออกมา Nvidia ลง 4.3% หุ้นชิปทั้งกลุ่มลงแค่ 0.5% และ Nasdaq-100 ลงแค่ 0.3% {c-nov5-nvda, c-nov5-sox, c-resign-window-nvda, c-resign-window-sox, c-resign-window-ndx}`<br>These ids lint because their quotes already hold the Nov 12 closes. The controller should still add Nov 12 single-day rows and resolve `c-nov12-ndx` to −0.30% (Investing.com agrees with Yahoo; GBH's −1.1% looks intraday).<br>**Fallback (keeps the two-day window, with a hedge):**<br>`- [thinking it through, a small realization] ดูจากตัวเลขรอบนี้ ถ้าข่าวเป็นเรื่องเงินลงทุน AI หุ้นชิปทั้งกลุ่มร่วงไปด้วยกัน แต่ถ้าเป็นข่าวของ Nvidia เอง ตัวอื่นไม่ค่อยตาม อย่างช่วงสองวันหลังข่าวลาออก Nvidia ลง 6.3% ขณะที่ Nasdaq-100 ลง 1.5% ส่วนหุ้นชิปทั้งกลุ่มลง 4% แต่ส่วนใหญ่ลงในวันศุกร์ที่ตัวเลขเงินเฟ้อขายส่งออกมาสูง {c-nov5-nvda, c-nov5-sox, c-resign-window-nvda, c-resign-window-ndx, c-resign-window-sox, c-ppi-oct}` |
| L31: ขาลงรอบนี้เริ่มตั้งแต่ต้นตุลาคม ก่อนข่าวของ Jensen ด้วยซ้ำ ถึงตอนนี้ราคาหายไปราว 32% {c-peak, c-drawdown, c-driver-bearish-before-scandal} | pass | **The drawdown:** 162.85/239.24−1 = −31.93% (StockAnalysis).<br>**Before the news:** the NYT spy story was published Oct 29 (SF Standard: "published a story Oct. 29"), and NVDA had already fallen 10.0% from its peak by the Oct 28 close (215.38).<br>**CNBC:** "Nvidia investors turned bearish before this week's Jensen Huang saga"; "since the slide began in early October". | |
| L34: ราวสามสัปดาห์ก่อนลาออก Jensen ยังขึ้นเวทีที่เบอร์ลินแล้วพูดแบบนี้ {c-resignation-accepted} | pass | The Berlin keynote was Oct 21 (YouTube live "live from Berlin", published 2026-10-21; AP caption). That is 21 days before the 8-K acceptance (Nov 11) and 22 days before the announcement (Nov 12), so "ราวสามสัปดาห์" holds either way. | |
| L35 SOUNDBITE sb-02 (fileIn 0.960 – fileOut 6.320) EN / TH | pass | **Independent ASR of the exact cut:**<br>• Gemini 3.8 Flash: "The amount of token consumption has gone through the roof. GPU demand has really gone through the roof."<br>• ElevenLabs Scribe: the same words; first word "The" at 0.00, last word "roof" ends at 5.32 of the 5.36 s cut.<br>• The full 7 s file adds only the pre-roll "to think,", so the cut is clean.<br>**EN is verbatim. TH is faithful:**<br>• "token consumption" → "การใช้ token"<br>• "gone through the roof" → "พุ่งทะลุเพดาน"<br>• "really" → "จริงๆ"<br>• "ก็" is the only extra word: a connective that mirrors the English parallelism and adds no information.<br>**Not verified:** the source-video captions (fetch failed). | |
| L36: คำถามคือตัวเลขจริงจะยืนยันได้แค่ไหน และคนที่จะมาอธิบายรอบนี้คือ Colette Kress CFO ที่รักษาการ CEO อยู่ {c-resignation-announced} | pass | CEO PR (https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvidiaannouncesceotransiti.htm): "Colette Kress … has agreed to serve as Interim Chief Executive Officer. Kress will continue to serve as Executive Vice President and Chief Financial Officer". Yahoo Nov 15: "with interim CEO Colette Kress set to helm the management call" (no ledger row yet; see below). | |
| L39: เช้ามืดวันพุธที่ 18 พฤศจิกายน ราวตีสี่ยี่สิบเวลาไทย Nvidia จะประกาศงบ {c-earnings-thai-time} | pass | CEO PR: "Tuesday, November 17, at approximately 1:20 p.m. PT". tz database: 13:20 PST (UTC−8; DST ended Nov 1) = Wed 18 Nov 2026 04:20 ICT. | |
| L40: guidance รายได้ที่ Nvidia ให้ไว้เองคือ 108,000 ล้านดอลลาร์ ส่วนนักวิเคราะห์เฉลี่ยคาดไว้ 108,900 ล้าน {c-q3-rev-guide, c-consensus-rev-lseg} | pass | **Guidance:** Q2 PR and CFO commentary: "Revenue is expected to be $108.0 billion, plus or minus 2%."<br>**Consensus:** CNBC (LSEG) $108.9 bn; Zacks $108.99 bn; MarketPulse "US$108.84 billion".<br>**Kinds kept straight:** guidance vs consensus. See note N6. | |
| L41: ส่วน guidance ไตรมาสหน้าต้องอ่านดีๆ เพราะไตรมาส 4 รอบนี้ยาว 14 สัปดาห์ มากกว่าปกติหนึ่งสัปดาห์ {c-fy27-53wk-q4-14wk} | pass | 10-Q: "The fourth quarter of fiscal year 2027 will be a 14-week quarter"; Q2s were "both 13-week quarters". | |
| L44 close: ถ้าตัวเลขออกมาดี แต่หุ้นชิปยังไม่ขยับ ก็อาจแปลว่าตลาดกังวลเรื่องที่ใหญ่กว่างบไตรมาสเดียว คือการลงทุน AI จะไปต่อได้อีกแค่ไหน ซึ่งยังไม่มีใครตอบได้ | pass | A hedged conditional ("อาจ") with no bull/bear call. It is consistent with the sourced thread: CNBC Nov 5 on buildout fears; Yahoo Nov 13 citing Goldman that "the AI investment growth impulse … will peak in early 2027". Rates are an equally sourced alternative; see add-list item 7. | |

## Notes on pass rows (guards for the edit, not fixes)

- **N1. As-of banner.** "ราคาปิด 13 พ.ย." is a US session date; in Thai time that close is 04:00 on Sat 14 Nov. Consider `(ราคาปิด 13 พ.ย. ตามเวลาสหรัฐฯ)`.
- **N2. Subpoena on screen.**
  - Show it as conditional and dated, e.g. `12 พ.ย.: ขอให้มาให้ปากคำ — ถ้าไม่ตอบรับภายใน 13 พ.ย. จะออกหมายเรียก`.
  - Never show it as a live threat next to L20, which says he agreed.
  - The threat is HFAC's own; "other committees also reserve the right".
- **N3. Price label.** Label $239.24 "ราคาปิดสูงสุดรอบ 52 สัปดาห์", never "all-time high" (notes §5).
- **N4. Weights.** Show "ณ 12 พ.ย." with the weights. Apple is heavier than Nvidia in both funds.
- **N5. Two Nasdaqs.** "Nasdaq" in L26 is the **Composite**; L30 uses the **Nasdaq-100**. Label each on screen.
- **N6. Guidance range.** The guide is ±2% ($105.8–110.2 bn) and consensus sits inside it. Show "±2%" next to the guide on screen.

## What the script should add to be fair

1. **Required, already covered by the L18 fix: what else moved Nov 9.**
   - Oil fell, all 11 S&P sectors rose, and chips were bouncing back.
   - 24/7 Wall St. puts Nvidia's drag on the Nasdaq-100 that day at "about 0.3 points".
2. **Nvidia's side of the spy allegation.** Use the optional line in the L19 fix.
   - Source, CNBC Nov 5: "Our regional cloud customers receive ordinary business information — not sensitive NVIDIA trade secrets—and zero information relevant to national security."
   - Alternatively, the Nov 8 board "no reason to believe … compromised", always dated and never as the current position.
3. **Rotation caveat.** Some of the peers' strength looks like money moving *out of* Nvidia into rivals.
   - FXStreet Nov 9: "investors appear to have redirected some of their stakes in Nvidia to the wider AI trade".
   - CNBC live, Nov 12: "Jensen Huang's exit from Nvidia creates a new opportunity for top chip rival Advanced Micro Devices. AMD shares were up nearly 17% since Monday".
   - So "Nvidia news stays in Nvidia" is partly substitution, not just insulation.
4. **The Nov 13 driver,** if the two-day window is kept.
   - PPI +6.5% YoY (`c-ppi-oct`); the 10-year yield touched 5.17% (Yahoo).
   - The L30 fallback carries this hedge.
5. **Nov 5 had several causes.**
   - Qualcomm's forecast and rising rates (CNBC)
   - hedge-fund selling (Nomura, via 24/7 Wall St.)
   - weak results from two chip designers (Nationwide, via 24/7 Wall St.)
   - The L27 fix ("ส่วนหนึ่ง") covers it minimally.
6. **Weight context.** Apple is 7.90% of SPY and 16.25% of XLK, so Nvidia is the #2 weight in both.
7. **Close: rates.**
   - NST: "expectations for a rate hike at the Federal Reserve's December policy meeting remain above 80 per cent, according to CME FedWatch".
   - Yahoo: "December's Fed hike looks even more likely".
   - Optional wording: `… ทั้งดอกเบี้ยขาขึ้น และการลงทุน AI จะไปต่อได้อีกแค่ไหน …`
8. **Bipartisan scrutiny.** AP: Democrats Sen. Mark Warner and Rep. Hakeem Jeffries also want answers. This pre-empts a "partisan hit" reading of L20.

## New ledger rows the fixes need (controller to add; this checker is read-only on the ledger)

**`c-nov9-context`** (statement, 2026-11-09):
- NST, https://www.nst.com.my/amp/business/corporate/2026/11/1574335/wall-street-jumps-oil-slide-cools-inflation-worries-nvidia:
  - "US stocks rallied on Monday, as a drop in oil prices tempered inflation fears and helped the S&P 500 rebound from its biggest weekly drop since April 2025, while technology shares jumped even as AI heavyweight Nvidia slumped amid controversy surrounding chief executive officer (CEO) Jensen Huang."
  - "Nvidia was the sole decliner in the index on Monday".
- 247wallst, https://247wallst.com/investing/2026/11/10/the-nasdaq-100-just-had-its-best-day-since-march-without-nvidias-help/:
  - "The Philadelphia Semiconductor Index rose 6.85% to 10,033.93 after losing more than 12% in the week ended November 6. Nvidia was the only stock in that index to fall."
  - "Brent crude fell 5.85% to $92.57, easing inflation concerns."
- Also https://stockanalysis.com/news/nasdaq-100-rallies-after-ai-selloff-nvidia-falls/: "as chip stocks led Wall Street's rebound from last week's AI selloff".

**`c-nov12-nvda` / `c-nov12-sox` / resolved `c-nov12-ndx`**, for the primary L30 fix:
- NVDA −4.34%: StockAnalysis, "Nov 12, 2026 151.01 167.14 148.80 166.19 −4.34%".
- SOX −0.54% and NDX −0.30%: Investing.com (https://ca.investing.com/indices/phlx-semiconductor-historical-data, https://www.investing.com/indices/nq-100-historical-data). These agree with the ledger's Yahoo tokens.

**`c-nov5-peers`** (optional), from 247wallst Nov 6: "Micron Technology … dropped 17.46% … Lam Research … fell 16.36% … NVIDIA … fell a smaller 9.26%".

**`c-kress-helms-call`**, from Yahoo Nov 15, https://finance.yahoo.com/markets/article/nvidias-first-post-jensen-earnings-and-anthropics-ipo-what-to-watch-this-week-110000732.html: "with interim CEO Colette Kress set to helm the management call".

**Megaspeed as an Nvidia customer.** Add a note on `c-nyt-intel-report` citing its SF Standard source: "an executive at Singapore-based Nvidia customer Megaspeed".
