// S3 content: the same three shots in every look. Every number on screen points at ep01-nvidia ledger claims
// (research/ledger.yaml, asOf 2026-11-16T03:06+07:00, final: 147 claims). Display labels are hard-coded and checked
// against each claim's text and raw closes (tools/check-data.ts), never re-rounded from the 2-dp `value`.
import type { BarGroup, BarSeries, WatchRow } from "../../channel/kit/index.ts";

/** ledger.yaml asOf. */
export const AS_OF = "2026-11-16T03:06:00+07:00";

/** Shot 1: register fx-01 (credit as on the register, month in Thai). FOOTAGE-PLACEHOLDER: a still from the clip. */
export const FOOTAGE = {
  register: "fx-01",
  credit: "NVIDIA · GTC Berlin keynote · 21 ต.ค. 2026",
  fileT: 21.2,
  /** Jensen's position in the 1920x1080 frame, as fractions (object-position / push origin). */
  focus: { x: 0.46, y: 0.32 },
  headline: "9 พ.ย. หุ้นชิปพุ่ง แต่ Nvidia ร่วง", // c-nov9-nvda, c-nov9-sox (no digits besides the date)
} as const;

/** Shot 2: one-day moves. series order is fixed; groups are bands. */
export const CHART_TITLE = "ขึ้นลงในวันเดียว (%)";
export const CHART_SERIES: BarSeries[] = [
  { id: "nvda", label: "Nvidia", hero: true },
  { id: "spx", label: "S&P 500" },
  { id: "ndx", label: "Nasdaq-100" },
  { id: "sox", label: "หุ้นชิป (SOX)" },
];
/** at is filled per sequence from cues. values = ledger `value` (bar length only). */
export const CHART_GROUPS: (Omit<BarGroup, "at"> & { claims: string[] })[] = [
  {
    id: "nov5", label: "5 พ.ย.",
    values: [-9.26, -4.36, -6.36, -12.25],
    labels: ["−9.3%", "−4.4%", "−6.4%", "−12.2%"],
    claims: ["c-nov5-nvda", "c-nov5-spx", "c-nov5-ndx", "c-nov5-sox"],
  },
  {
    id: "nov9", label: "9 พ.ย.",
    values: [-4.27, 2.35, 3.4, 6.85],
    labels: ["−4.3%", "+2.3%", "+3.4%", "+6.9%"],
    claims: ["c-nov9-nvda", "c-nov9-spx", "c-nov9-ndx", "c-nov9-sox"],
  },
];
/** All eight bars rest on Yahoo Finance closes; CNBC (Nov 5) and AP (Nov 9) corroborate the two NVDA rows. */
export const CHART_SOURCE = "Yahoo Finance · CNBC · AP";

/** Shot 3: the watch point. at is filled per sequence from cues. */
export const WATCH_ROWS: Omit<WatchRow, "at">[] = [
  { key: "what", value: "งบไตรมาส 3 ปีงบ 2027" }, // c-q3fy27-period, c-earnings-date
  { key: "when", value: "เช้ามืดพุธ 18 พ.ย. ~04:20 น. (เวลาไทย)" }, // c-earnings-thai-time
  {
    key: "why",
    value: [
      { label: "guidance รายได้", figure: "108,000 ล้านดอลลาร์" }, // c-q3-rev-guide
      { label: "ค่าเฉลี่ยนักวิเคราะห์ (LSEG)", figure: "108,900 ล้านดอลลาร์" }, // c-consensus-rev-lseg
    ],
  },
];
export const WATCH_SOURCE = "NVIDIA · CNBC (LSEG)";
