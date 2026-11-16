// Channel kit strings. Pure functions, no DOM: sequences call them at module top level to build `texts`
// (every string passed to ctx.text.th must be pre-segmented), and components call them again at mount.

/** Fixed labels the kit itself renders. Spread into every sequence's `texts`. */
export const KIT_TEXTS = {
  chipMedia: "ภาพ",
  chipData: "ที่มา",
} as const;

const TH_MONTH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

/**
 * "2026-11-16T03:06:00+07:00" -> "ข้อมูล ณ 16 พ.ย. 2026 03:06 น." (CE year; the clock as written, which is
 * Thai time when the offset is +07:00). Parses the string itself: no Date, no time zone database.
 */
export function asOfText(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?\+07:00$/.exec(iso);
  if (!m) throw new Error(`asOfText: expected YYYY-MM-DDTHH:MM[:SS]+07:00, got ${JSON.stringify(iso)}`);
  const [, y, mo, d, h, mi] = m;
  const month = TH_MONTH[Number(mo) - 1];
  if (!month) throw new Error(`asOfText: bad month in ${iso}`);
  return `ข้อมูล ณ ${Number(d)} ${month} ${y} ${h}:${mi} น.`;
}

/** Signed percent with a real minus (U+2212, digit-wide in every bundled face) and an explicit plus. */
export function pctText(v: number, decimals = 1): string {
  const s = Math.abs(v).toFixed(decimals);
  if (Number(s) === 0) return `${s}%`;
  return `${v < 0 ? "−" : "+"}${s}%`;
}

/**
 * A register `credit` for a "ภาพ" chip: the chip prints the kind word itself, so a leading "ภาพ:" / "Photo:" is
 * dropped ("ภาพ: CTI/Reuters ผ่าน CNN" -> "CTI/Reuters ผ่าน CNN"). Everything else stays as the register wrote it.
 */
export function mediaCredit(registerCredit: string): string {
  return registerCredit.replace(/^\s*(ภาพ|Photo)\s*:\s*/i, "").trim();
}

/** "$239.24": a US-dollar price at 2 decimals. */
export function usdText(v: number): string {
  return `$${v.toFixed(2)}`;
}
