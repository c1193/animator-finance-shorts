# ep01-nvidia research notes (Task 5, R1)

**asOf: 2026-11-16T03:06+07:00** (Sun 15 Nov, ~15:06 ET; US markets closed).
- Market data is as of the **Fri 13 Nov close** (16:00 ET = 04:00 ICT Sat 14 Nov).
- Political and news items run up to Sun 15 Nov ET (CBS Face the Nation, Megaspeed statement, Bessent on Fox).

**Earnings already out at asOf? NO.**
- Q3 FY2027 results are due Tue 17 Nov ~1:20 p.m. PT, which is **~04:20 ICT Wed 18 Nov**. The call is at 05:00 ICT `{c-earnings-date, c-earnings-thai-time}`.
- That is ~49 h after asOf, so use pre-earnings framing (spec §9 P2a): what the market waits for, plus watch points.
- Re-check before G-script if the script slips past 04:20 ICT 18 Nov.

**Big change vs the test script:** Jensen Huang is no longer CEO.
- He resigned on Nov 11/12, and CFO Colette Kress is interim CEO `{c-resignation-accepted, c-resignation-announced}`.
- The test script's lines 5–6 describe the situation as of ~Nov 8 and are now stale.

---

## 1. Situation in 18 bullets

1. NVIDIA's highest close of the past 52 weeks was **$239.24 on Oct 6**. By the Nov 13 close it was **$162.85**, about **−32%** `{c-peak, c-close-1113, c-drawdown}`.
2. That is **six straight down weeks**, which CNBC says is the longest streak since 2012. NVIDIA lost ~30% and **~$1.7 tn** during the streak `{c-streak-pct, c-streak-mcap-lost, c-streak-longest-since-2012}`. Market cap closed **below $4 tn** on Nov 13 `{c-mcap-below-4t}`, and the company slipped below Apple `{c-below-apple}`.
3. YTD it is now **−12.7%**. At the Oct 6 high it had been up ~28% for 2026, and its first close below the 2025 year-end level came on **Nov 5**, about one month later `{c-ytd, c-ytd-at-peak, c-ytd-erased-date}`.
4. **The selloff started before any scandal news.** CNBC says investors had turned bearish before the Huang saga `{c-driver-bearish-before-scandal}`.
   - The early drivers were rising rates and debt-heavy **neocloud** customers `{c-driver-rates-neoclouds}`.
   - Late-October hyperscaler capex also disappointed: Microsoft cut its 2026 capex forecast to $170 bn from $175 bn, and Alphabet held at $195–205 bn `{c-msft-capex-2026, c-googl-capex-2026}`.
5. **Nov 5 was the market-wide day.** After the Nov 3 midterms (a Democratic sweep), CNBC says Wall Street feared the AI buildout would slow `{c-driver-midterms}`.
   - Voters rejected data centers in **40 of 41** local ballot measures `{c-ballot-measures}`.
   - NVDA fell **−9.26%**, losing ~$450 bn `{c-nov5-nvda, c-nov5-nvda-mcap-loss}`.
   - The Nasdaq Composite fell **−5.5%**, its worst day since April 2025 `{c-nov5-nasdaq}`.
   - The Nasdaq-100 fell ~−6.4%, the S&P 500 ~−4.4% and the SOX ~−12.2% `{c-nov5-ndx, c-nov5-spx, c-nov5-sox}`.
6. **The mechanism is weight.** NVIDIA is **6.14% of SPY** (S&P 500 proxy, Nov 12), second behind Apple at 7.90% `{c-spy-weight, c-spy-weight-apple}`, and **12.6% of XLK** `{c-xlk-weight}`.
   - In VOO it was ~8.4% on Sep 30, so the weight shrinks as the stock falls `{c-voo-weight-sep30}`.
   - Rule of thumb: at ~8.4%, a 5% NVDA drop alone takes −0.42% off an S&P 500 fund `{c-weight-math}`.
7. **The spy-allegation chain:**
   - In late October the NYT reported that US intelligence found **Alice Huang**, a Chinese citizen and Megaspeed executive, was funneling information to Beijing and had grown close to Huang `{c-nyt-intel-report}`.
   - US intelligence reportedly assessed that China's Ministry of State Security recruited her `{c-intel-mss-assessment}`.
   - **China denies it**: "unsubstantiated… nothing but smears" `{c-china-denial}`.
   - **Megaspeed** says she left in Aug 2025, denies wrongdoing, and won't comment on the spy claim `{c-megaspeed-response}`.
8. **Congress, House:** on **Nov 4**, Reps. **Brian Mast** (R-FL, Foreign Affairs chair), **John Moolenaar** (R-MI, China Select chair) and **Rick Crawford** (R-AR, Intelligence chair) asked Huang for a closed-door briefing on Nov 18 `{c-house-letter-1104}`.
   - Before the resignation, NVIDIA's spokesperson said customers get "ordinary business information" and "zero information relevant to national security" `{c-nvda-spokesperson-1105}`.
9. **Nov 8:** Huang emailed staff admitting he was unfaithful to his wife (no name given) and said he supports the investigation `{c-huang-message}`.
   - The **board opened an independent probe**, saying it had "no reason to believe" national security or NVIDIA secrets were compromised `{c-board-stmt-1108}`.
   - On Nov 10 it hired Joon H. Kim of Wachtell Lipton `{c-board-counsel}`.
   - The board's same-day "confidence in Jensen" was overtaken by events `{c-board-confidence-superseded}`.
10. On Nov 9, Trump said the FBI is looking into it `{c-trump-fbi}`. He also relayed, second-hand, that Huang "had absolutely no idea" the person was a spy `{c-trump-relays-huang}`.
11. **Nov 11/12:** the board accepted Huang's resignation, effective immediately.
    - **Kress** is interim CEO and stays CFO. The CEO search covers internal and external candidates `{c-resignation-accepted, c-resignation-announced}`.
    - **Harvey Jones** became the first-ever board chair and says operations and roadmap will continue "without interruption" `{c-jones-chair, c-board-continuity}`.
    - NVIDIA's filings give **no reason**. The press attributes the exit to the affairs becoming public `{c-resignation-reason-media}`.
12. **Nov 12, House escalation:** the same three chairs asked Huang for a **closed-door transcribed interview on Dec 1**, threatening an HFAC **subpoena** unless he accepted by 8 p.m. EST Nov 13 `{c-house-letter-1112}`.
    - They asked GC **Tim Teter** for Dec 2, on chip smuggling and "reports regarding NVIDIA's interference" in export-control matters `{c-house-letter-teter}`.
    - They also asked Commerce's Jeffrey Kessler (BIS) to appear `{c-house-kessler}`.
13. **Senate:** Banking chair **Tim Scott** (R-SC) asked Huang to testify on **Dec 3**, with a subpoena threat `{c-senate-scott}`. Lutnick agreed to Dec 10 `{c-lutnick-dec10}`.
14. **Latest (Nov 15):** Moolenaar said on CBS that Huang and NVIDIA reps **agreed** to the interview, dates still being discussed, so no subpoena for now `{c-moolenaar-agreed}`.
    - This is Moolenaar's account only. There is no NVIDIA or Huang statement, and the date is unsettled `{c-testimony-date}`.
15. **Bipartisan pressure:** Schumer says Congress must demand answers despite the resignation `{c-schumer}`. Democrats take both chambers in January `{c-dems-take-control}`.
    - Inside the administration, Bessent blames Commerce ("Commerce has the pen") over Megaspeed `{c-bessent-commerce-pen}`.
    - Bessent also wants an outside CEO and answers within 10 days (single-source) `{c-bessent-outside-ceo, c-bessent-10-days}`.
16. **Resignation week vs the indexes: read it in two parts.**
    - For the full week NVDA fell −12.7% while the S&P 500 rose ~2.5%, the Nasdaq Composite >2% and the SOX ~8% `{c-week-nvda, c-week-spx, c-week-ixic, c-week-sox}`.
    - Almost all of the index gain came on **Monday Nov 9**, when SPX rose +2.3%, NDX +3.4% and SOX +6.9% while NVDA fell −4.3% `{c-nov9-spx, c-nov9-ndx, c-nov9-sox, c-nov9-nvda}`.
    - Over the **resignation window** (Nov 11 close → Nov 13 close), NVDA fell −6.3% while the SOX fell −4.0%, the NDX −1.5% and the SPX −0.8% `{c-resign-window-nvda, c-resign-window-sox, c-resign-window-ndx, c-resign-window-spx}`.
    - Tech did fall with NVIDIA in those days, but far less. Yahoo calls it "a chip-sector sell-off".
17. **Benchmarks for Tuesday (NVIDIA's own guide, from Aug 26):**
    - revenue **$108.0 bn ±2%** (≈$105.8–110.2 bn) `{c-q3-rev-guide, c-q3-rev-guide-low, c-q3-rev-guide-high}`
    - GAAP/non-GAAP GM **74.0% ±50 bp**, down from 75.0% in Q2 `{c-q3-gm-guide, c-q2-gm}`
    - **zero China DC compute assumed** `{c-q3-no-china}`
    - Consensus is **$108.9 bn (LSEG)**, +91% YoY versus $57.0 bn a year ago and ~0.8% above the guide midpoint `{c-consensus-rev-lseg, c-consensus-rev-zacks, c-consensus-rev-yoy, c-q3fy26-rev, c-consensus-vs-guide-mid}`.
18. **Analyst tone:**
    - Oppenheimer: "fundamentals to take a backseat", "lingering share overhang" `{c-analyst-oppenheimer}`.
    - HSBC cut to Hold, PT $170 `{c-analyst-hsbc}`. D.A. Davidson cut its PT to $200 but stays Buy `{c-analyst-dadavidson}`.
    - Baird's headwind list includes the **next CEO's view on customer financings** `{c-analyst-baird-headwinds}`.

## 2. What the market waits for and the watch points

| When (ICT) | What | Why it matters | ids |
|---|---|---|---|
| **Wed 18 Nov ~04:20** (call 05:00) | Q3 FY27 results + **Q4 guide**, first call with Kress as interim CEO | Revenue vs $108.0 bn guide / $108.9 bn consensus; GM vs 74%; Data Center (92.5% of Q2 revenue); Vera Rubin ramp; anything on the CEO search and the probe | c-earnings-thai-time, c-q3-rev-guide, c-consensus-rev-lseg, c-q3-gm-guide, c-q2-dc-share, c-vera-rubin-full-production |
| same | **Q4 is a 14-week quarter** | The guide gets one extra week, so compare per week | c-fy27-53wk-q4-14wk |
| same | China | The outlook assumes zero China DC compute; the H200 charge was already taken | c-q3-no-china, c-h200-charge, c-q2-china-hopper |
| same | Balance sheet: DSO, inventory, commitments, guarantees | DSO 60 vs 45 days; inventory $31.6 bn; supply commitments $279 bn; the OpenAI PORTS-Pike guarantee cap of $105 bn | c-q2-dso, c-q2-inventory, c-supply-commitments, c-ports-pike-guarantee |
| Wed 18 / Thu 19 Nov (US; trading opens 21:30 ICT Thu) | **Anthropic IPO** ($70–78, ticker ANT). **NVIDIA buys ~$10 bn** in the $26 bn private placement | The next test for the AI trade, with NVIDIA as an anchor buyer | c-anthropic-ipo-range, c-anthropic-ipo-dates, c-nvda-anthropic-placement, c-anthropic-placement-total |
| 18 Nov | Trump at APEC in Shenzhen, China | China and chip-policy headlines are possible, but no source links them | c-trump-apec |
| ~Dec 1 (unsettled) / Dec 2 | House closed-door transcribed interviews: Huang (date being negotiated), Teter (requested Dec 2) | The subpoena threat is suspended only while Huang cooperates | c-house-letter-1112, c-house-letter-teter, c-moolenaar-agreed, c-testimony-date |
| Dec 3 / Dec 10 | Senate Banking: Huang requested (no acceptance found); Lutnick agreed | Public hearing risk; export-control angle | c-senate-scott, c-lutnick-dec10 |
| Dec 8–9 (decision ~02:00 ICT Dec 10) | FOMC | Yahoo says a hike is likely. Rates hit neocloud funding, one of the earliest selloff drivers | c-fomc-dec, c-fed-hike-expected, c-driver-rates-neoclouds |
| January 2027 | Democrats take both chambers | Subpoena power changes hands; the scrutiny is already bipartisan | c-dems-take-control, c-schumer |
| open | CEO search (internal + external) | Bessent wants an outsider (single-source); Trump floated Tim Cook | c-resignation-announced, c-bessent-outside-ceo, c-trump-tim-cook |

## 3. UNV, conflicting and single-source items, and why

**UNV (script must drop):**
- `c-implied-move`: no credible, fetchable named source. Benzinga blocked the fetch; the other figures (±4.5% to ±10.8%) came only from low-credibility sites via search snippets.
- `c-ndx-weight`: the Invesco QQQ holdings feed refused automated access and Nasdaq.com returned 403. Snippet figures disagree (6.5–9.9%). Use the SPY/XLK weights instead.

**Conflicting:**
- `c-nov12-ndx`: GBH says the Nasdaq-100 fell 1.1% on Nov 12; the Yahoo closes give −0.30%. GBH was probably using an intraday figure.
- `c-testimony-date`: the letter says Dec 1, Mast said "before Thanksgiving", and Moolenaar says the dates are still being discussed.
- `c-megaspeed-chip-value`: Moolenaar says Megaspeed accessed "over $12 billion" of chips; CBS (citing the NYT) says Megaspeed bought "nearly $5 billion" from NVIDIA over three years. These may be different scopes; keep dollar figures out.
- Not a ledger conflict, but noted:
  - CNBC's page `<title>` says "$1.6 trillion" while its headline and body say $1.7 tn. Use $1.7 tn, which matches the derivation.
  - GBH's "began the day down 10%" for Nov 12 doesn't match the StockAnalysis open (−13% vs the prior close). The intraday figures are left out of the ledger.

**Single-source (46 rows), usable only with attribution or caution. The ones that matter:**
- `c-moolenaar-agreed`: Moolenaar's word only. TRT and Türkiye Today rewrote the same CBS interview.
- `c-bessent-outside-ceo` / `c-bessent-10-days`: TRT (Reuters wire) only.
- `c-megaspeed-response` (CBS only), `c-trump-relays-huang` (AP only, and second-hand), `c-board-convened` (CNBC only).
- `c-trilateral-thursday`: comes only from the interviewer's question; it concerns nuclear weapons, not chips.
- `c-anthropic-ipo-dates`: Yahoo only.
- `c-consensus-eps`: the basis is ambiguous. Keep EPS out.
- `c-spy-weight` / `c-xlk-weight`: ETF holdings used as a proxy, not the index provider. The S&P DJI factsheet is month-end and would be stale after a ~30% drop.
- All **index-level** derived moves (`c-nov5-ndx/spx/sox`, `c-nov9-*`, `c-resign-window-spx/ndx/sox`, `c-week-sox`, `c-since-peak-*`) come from Yahoo data only. The NVDA legs are cross-checked against StockAnalysis.
- `c-driver-rates-neoclouds`, `c-msft-capex-2026`, `c-googl-capex-2026`, `c-driver-bearish-before-scandal`: CNBC only, as a single outlet.

**Primary sources not fetched:**
- The Senate Banking letter returned 403 from banking.senate.gov. It is quoted via CNBC and corroborated by CBS.
- NYT originals were not fetched. The NYT allegations are recorded as relayed by CNBC, AP, CBS and the SF Standard, always as "NYT reported".

**Congress × Jensen verdict: VERIFIED (named accusers + primary documents + responses).**
- **Who:**
  - House chairs Brian Mast (HFAC), John Moolenaar (China Select) and Rick Crawford (HPSCI)
  - Senate Banking chair Tim Scott
- **What:**
  - a request for a closed-door briefing (Nov 4)
  - a request for a closed-door transcribed interview on Dec 1, with an explicit HFAC subpoena threat if he did not accept by 8 p.m. EST Nov 13 (letter of Nov 12)
  - a Senate request for testimony on Dec 3, with a subpoena threat
- **Primary documents:** the HFAC press releases and letter PDFs on foreignaffairs.house.gov. The Nov 12 letters are scans; quotes were transcribed from the image.
- **Status now:** per Moolenaar (Nov 15), Huang agreed, so no subpoena for now. The date is open.
- **Responses:**
  - NVIDIA board, Nov 8: "no reason to believe… compromised", independent probe; dated, pre-resignation
  - Huang, Nov 8: supports the investigation and will cooperate fully
  - China MFA: denies
  - Megaspeed: denies wrongdoing, no comment on the spy claim
- **No specific response was found to** the HFAC "NVIDIA's interference in export-control" framing in the Teter letter. Keep that line out of the script.

## 4. Candidate angles that would surprise an informed investor

1. **"The midterms dragged tech harder than Huang's exit did."**
   - On **Nov 5** (data-center ballot measures, midterm result) NVDA fell −9.3%, the NDX −6.4% and the SOX −12.2%.
   - Over the **resignation window** (Nov 11 → 13), NVDA fell −6.3% but the SOX only −4.0%, the NDX −1.5% and the SPX −0.8%.
   - *Inference, not sourced:* NVIDIA drags the whole market hardest when the story is about AI capex and the buildout, less when it is about NVIDIA's own leadership. Phrase it in the script as an observation from the numbers. Avoid the weekly "S&P up 2.5%" comparison, which mostly reflects the Monday Nov 9 rally.
   - `{c-nov5-nvda, c-nov5-ndx, c-nov5-sox, c-driver-midterms, c-ballot-measures, c-resign-window-nvda, c-resign-window-sox, c-resign-window-ndx, c-resign-window-spx, c-nov9-spx}`
2. **The selloff predates the scandal.**
   - The peak was Oct 6, and the slide started with hyperscaler capex misses and neocloud credit worries.
   - CNBC: investors were bearish *before* the saga.
   - `{c-peak, c-msft-capex-2026, c-googl-capex-2026, c-driver-rates-neoclouds, c-driver-bearish-before-scandal, c-streak-pct}`
3. **The drag shrinks itself.**
   - NVIDIA went from ~8.4% of an S&P 500 fund (Sep 30) to ~6.1% (Nov 12) and now sits behind Apple, so each further 10% drop moves the index less.
   - Since Oct 6, NVDA fell −32% while the S&P 500 fell only −3.3%.
   - `{c-voo-weight-sep30, c-spy-weight, c-spy-weight-apple, c-below-apple, c-weight-math, c-drawdown, c-since-peak-spx}`
4. **NVIDIA has become its customers' lender and guarantor.**
   - DSO rose from 45 to 60 days on "extended payment terms".
   - A **$105 bn**-capped guarantee backs an OpenAI-leased campus, plus $3.5 bn of AI-cloud lease guarantees.
   - Supply commitments are $279 bn, and NVIDIA issued $25 bn of notes.
   - This is exactly what Baird says the *next CEO* has to take a view on.
   - `{c-q2-dso, c-ports-pike-guarantee, c-ai-cloud-guarantee, c-supply-commitments, c-q2-notes-issued, c-analyst-baird-headwinds}`
5. **The Q4 guide comes with a 14th week.** FY27 is a 53-week year, so a headline Q4 beat-and-raise partly reflects calendar arithmetic. `{c-fy27-53wk-q4-14wk}`
6. **China is already priced out of the guide, but the risk moved to exports in general.**
   - The outlook assumes zero China DC compute.
   - The new risk is Congress pushing chip-security bills into the NDAA and HSBC flagging "enhanced export restrictions", which affects intermediaries such as Megaspeed.
   - `{c-q3-no-china, c-house-chairs-statement-1112, c-analyst-hsbc, c-megaspeed-probe}`
7. **The person reading out the numbers on Tuesday is the CFO.**
   - Kress is interim CEO *and* CFO, so the guidance owner is now also the face of the company.
   - Jones calls it continuity "without interruption"; Oppenheimer expects fundamentals to take a back seat.
   - `{c-resignation-announced, c-board-continuity, c-analyst-oppenheimer}`
8. **NVIDIA writes a ~$10 bn cheque into the Anthropic IPO** the same week it reports. That is a read on AI-trade appetite right after earnings. `{c-nvda-anthropic-placement, c-anthropic-placement-total, c-anthropic-ipo-range, c-anthropic-ipo-dates}`

## 5. Script writer: do NOT say

- **"คืนวันอังคารที่ 17 พ.ย."** (test line 9). In Thai time it is **เช้ามืดวันพุธที่ 18 พ.ย. (~04:20)**. Saying "วันอังคารที่ 17 ตามเวลาสหรัฐฯ" is also correct `{c-earnings-thai-time}`.
- That the board "says no secrets leaked" **as its current position** (test line 6). That Nov 8 statement came before the resignation and said "has confidence in Jensen". If used, date it and pair it with the Nov 12 exit `{c-board-stmt-1108, c-board-confidence-superseded}`. Also, "no reason to believe" is not the same as "ยืนยันว่าไม่รั่ว".
- That "Republicans threatened to subpoena" **without names** (test line 5). Name Mast, Moolenaar, Crawford and/or Tim Scott, and add the latest status (Moolenaar says Huang agreed) `{c-house-letter-1112, c-senate-scott, c-moolenaar-agreed}`.
- That Alice Huang **is** a spy. Say "NYT รายงานว่าหน่วยข่าวกรองสหรัฐฯ ประเมินว่า…" and add China's denial and Megaspeed's response `{c-nyt-intel-report, c-china-denial, c-megaspeed-response}`.
- Any name, title or detail of the **NVIDIA employee(s)** in the affair reports, or any family or personal detail. It is not investor-relevant, it concerns private individuals, and the counts conflict across outlets `{c-resignation-reason-media}`.
- "NVIDIA said Huang resigned because…". The 8-K and press release give no reason; attribute any reason to the press `{c-resignation-reason-media}`.
- "Huang said he didn't know she was a spy". That is **Trump relaying** it; attribute it to Trump `{c-trump-relays-huang}`.
- Dec 1 as a confirmed hearing date `{c-testimony-date}`.
- NVIDIA "interfered" in export-control probes. That framing is from the HFAC Teter letter citing "public reports", and no NVIDIA response was found `{c-house-letter-teter}`.
- "The market shrugged off Huang's exit / S&P rose that week" as a causal claim. The weekly gain was Monday's rally, and tech fell during the resignation days `{c-nov9-spx, c-resign-window-sox}`.
- Options-implied move or Nasdaq-100 weight (UNV). EPS consensus (ambiguous basis).
- "Gross margin falls because of memory costs". No primary source says so `{c-q3-gm-guide}`.
- "All-time high". Only the 52-week high is verified `{c-peak}`.
- "$1.6 trillion". Also don't say "Nasdaq-100 −1.1% on Nov 12".
- Megaspeed dollar or chip figures (conflicting) `{c-megaspeed-chip-value}`.
- "Q3 2026" or "ไตรมาส 3 ปีนี้" for NVIDIA's quarter. Say **ไตรมาส 3 ปีงบ 2027 (ราว ส.ค.–ต.ค. 2026)** `{c-q3fy27-period}`.
- 108,000 ล้านดอลลาร์ as a forecast **of analysts**. $108.0 bn is **NVIDIA's own guidance**; consensus is $108.9 bn (LSEG). Keep the `kind` straight.

## 6. Test-script hypotheses vs findings

| Test line claim | Verdict | ids |
|---|---|---|
| ~$108B revenue guide | ✅ NVIDIA's own guide, $108.0 bn ±2% | c-q3-rev-guide |
| ~74% gross margin | ✅ guidance 74.0% ±50 bp (GAAP and non-GAAP) | c-q3-gm-guide |
| Earnings Tue 17 Nov after the US close | ✅ in US time (1:20 p.m. PT, after the 4 p.m. ET close); **❌ "คืนวันอังคาร" for Thai viewers** | c-earnings-date, c-earnings-thai-time |
| Republicans threatening a subpoena over ties to a suspected Chinese-intelligence-linked person | ✅ but dated: named chairs, letters on Nov 4 and Nov 12, Senate threat from Scott. As of Nov 15, Huang reportedly agreed, so no subpoena for now | c-house-letter-1104, c-house-letter-1112, c-senate-scott, c-moolenaar-agreed |
| Board: no reason to believe secrets leaked + independent investigation | ✅ as of Nov 8, ⚠️ stale: Huang resigned Nov 11/12. The probe continues with Wachtell | c-board-stmt-1108, c-board-counsel, c-resignation-accepted |
| "Profit built up all year gone in under a month" | ≈ ✅ the 2026 gain was +28% at the Oct 6 peak; the first close below year-end came Nov 5, about one month (30 days) later. Prefer "ราวหนึ่งเดือน" | c-ytd-at-peak, c-ytd-erased-date, c-ytd |

## 7. Method notes

- **Fetching:** pages were fetched with curl and the text extracted locally, and quotes were copied from that text.
  - A script checked that every `quote` is a whitespace-normalised substring of its saved page: all 145 non-empty quotes pass (the 2 UNV rows have none). The 2 scanned-letter quotes match my transcription of the image.
  - The same script checks that every `value` is a scalar and every cited source id exists.
  - Task 8 should OCR or view the two scanned HFAC letters (Nov 12) rather than string-match.
- **Yahoo chart quotes** are raw adjacent tokens from the `close` array, in date order.
- **Prices:** cross-checked between the Yahoo chart API and StockAnalysis for NVDA. Index levels come from Yahoo only. Spec §12: the licence for any *chart* data still needs choosing; these sources are for verification, not for redistribution.
- **Blocked or refused:** reuters.com, apnews.com, ft.com, wsj.com and nytimes.com were not reachable through search. AP was read via its syndicated copy on adn.com. The banking.senate.gov and nasdaq.com fetches returned 403 errors. Invesco's holdings API refused automated access, and the classifier blocked a retry with different headers.
