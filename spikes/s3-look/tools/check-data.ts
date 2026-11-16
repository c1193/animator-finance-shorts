// Checks every on-screen number of the S3 shots against ep01-nvidia/research/ledger.yaml (read-only).
//   bun project/finance-shorts/spikes/s3-look/tools/check-data.ts
// Chart: each label must equal the % move recomputed from the claim's quoted raw closes (two numbers in `quote`),
// rounded to 1 dp, or (for a quoted % like c-nov5-nvda) the claim value rounded to 1 dp; the claim must exist and not be UNV.
// Watch card: the figures must match the guidance / consensus claim values.
import { join } from "node:path";
import { parse } from "../../../../../core/node_modules/yaml/dist/index.js";
import { CHART_GROUPS, WATCH_ROWS } from "../data.ts";

type Claim = { id: string; value?: number; quote?: string; status?: string; text?: string };
const ledger = parse(await Bun.file(join(import.meta.dir, "../../../ep01-nvidia/research/ledger.yaml")).text()) as { asOf: string; claims: Claim[] };
const byId = new Map(ledger.claims.map((c) => [c.id, c]));
const fails: string[] = [];
const fmt = (v: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)}%`;

for (const g of CHART_GROUPS) {
  g.claims.forEach((id, i) => {
    const c = byId.get(id);
    if (!c) return void fails.push(`${id}: not in ledger`);
    if (c.status === "UNV") fails.push(`${id}: status UNV`);
    const nums = (c.quote ?? "").split(",").map(Number);
    const fromCloses = nums.length === 2 && nums.every(Number.isFinite) ? (nums[1]! / nums[0]! - 1) * 100 : undefined;
    const expect = fmt(fromCloses ?? c.value!);
    const got = g.labels[i]!;
    const lenOk = Math.abs((c.value ?? NaN) - g.values[i]!) < 1e-9;
    console.log(`${id.padEnd(12)} value ${String(c.value).padStart(6)} closes ${fromCloses === undefined ? "  (quoted %)" : fromCloses.toFixed(3).padStart(8)} -> ${expect} | on screen ${got} | bar length ${g.values[i]} ${lenOk ? "ok" : "MISMATCH"}`);
    if (got !== expect) fails.push(`${id}: label ${got} != ${expect}`);
    if (!lenOk) fails.push(`${id}: bar value ${g.values[i]} != ledger ${c.value}`);
  });
}

const why = WATCH_ROWS.find((r) => r.key === "why")!.value as { label: string; figure: string }[];
const fig = (s: string) => Number(s.replace(/[^\d.]/g, "").replace(/^(\d+)$/, "$1"));
for (const [id, i] of [["c-q3-rev-guide", 0], ["c-consensus-rev-lseg", 1]] as const) {
  const c = byId.get(id);
  const shown = fig(why[i]!.figure.replace(/,/g, "")) / 1000; // "108,000 ล้านดอลลาร์" -> 108.0 (USD bn)
  console.log(`${id.padEnd(22)} value ${c?.value} USD bn | on screen ${why[i]!.figure} = ${shown} bn ${c?.value === shown ? "ok" : "MISMATCH"}`);
  if (!c || c.value !== shown) fails.push(`${id}: ${why[i]!.figure} vs ${c?.value}`);
}
for (const id of ["c-earnings-date", "c-earnings-thai-time", "c-q3fy27-period"]) {
  const c = byId.get(id);
  if (!c || c.status === "UNV") fails.push(`${id}: missing or UNV`);
}
console.log(`ledger asOf ${ledger.asOf}`);
if (fails.length) {
  console.error(fails.join("\n"));
  process.exit(1);
}
console.log("all on-screen numbers match the ledger");
