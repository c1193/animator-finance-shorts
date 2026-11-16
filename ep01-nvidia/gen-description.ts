/**
 * Video description (spec Goal 2, plan T7): title, as-of line, disclaimer, then every source the clip relies on,
 * generated from the ledger claims cited in script.md (spoken lines + the on-screen-only list in its header comment)
 * and the media register entries used on screen.
 *   bun project/finance-shorts/ep01-nvidia/gen-description.ts [--media fx-01,fx-02,...]  ->  out/description.txt
 */
import { join } from "node:path";

const DIR = import.meta.dir;
const argMedia = process.argv.indexOf("--media");
const mediaIds = new Set(argMedia > 0 ? process.argv[argMedia + 1]!.split(",") : []);

const script = await Bun.file(join(DIR, "script.md")).text();
const ledger = Bun.YAML.parse(await Bun.file(join(DIR, "research/ledger.yaml")).text()) as {
  asOf: string;
  sources: { id: string; publisher: string; title: string; url: string; published?: string; accessed?: string }[];
  claims: { id: string; sources: string[]; status: string }[];
};
const register = Bun.YAML.parse(await Bun.file(join(DIR, "media/register.yaml")).text()) as
  { id: string; credit: string; source: { url: string; title: string; published?: string } }[];

const title = /titles:\s*1\)\s*(.*?)\s*2\)/.exec(script)?.[1] ?? "";
const claimIds = new Set([...script.matchAll(/\{([^}]*)\}/g)].flatMap((m) => m[1]!.split(",").map((x) => x.trim())).filter((x) => x.startsWith("c-")));
for (const m of script.matchAll(/SOUNDBITE\s+(\S+)/g)) mediaIds.add(m[1]!);

const used = ledger.claims.filter((c) => claimIds.has(c.id));
const missing = [...claimIds].filter((id) => !ledger.claims.some((c) => c.id === id));
if (missing.length) throw new Error(`claims cited in script.md but not in the ledger: ${missing.join(", ")}`);
const sourceIds = [...new Set(used.flatMap((c) => c.sources))];
const sources = sourceIds.map((id) => ledger.sources.find((s) => s.id === id)).filter((s): s is NonNullable<typeof s> => !!s)
  .sort((a, b) => a.publisher.localeCompare(b.publisher) || (a.published ?? "").localeCompare(b.published ?? ""));

// asOf "2026-11-16T03:06:00+07:00" -> "16 พ.ย. 2026 03:06 น."
const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const [d, t] = ledger.asOf.split("T") as [string, string];
const [y, mo, da] = d.split("-").map(Number) as [number, number, number];
const asOfTh = `${da} ${TH_MONTHS[mo - 1]} ${y} ${t.slice(0, 5)} น.`;

const lines = [
  title,
  "",
  `ข้อมูล ณ ${asOfTh} (ราคาปิดตลาดสหรัฐฯ 13 พ.ย. 2026) ก่อน Nvidia ประกาศงบไตรมาส 3 ปีงบ 2027`,
  "ไม่ใช่คำแนะนำการลงทุน",
  "เสียงบรรยายสร้างด้วย AI (ElevenLabs) บทเขียนจากแหล่งข้อมูลด้านล่าง",
  "",
  "แหล่งข้อมูล",
  ...sources.map((s) => `- ${s.publisher}: ${s.title}${s.published ? ` (${s.published})` : ""} ${s.url}`),
  "",
  "ภาพและเสียงประกอบ",
  ...[...new Map(register.filter((r) => mediaIds.has(r.id)).map((r) => [r.source.url, `- ${r.credit ? `${r.credit} — ` : ""}${r.source.title}: ${r.source.url}`])).values()],
];
const out = join(DIR, "out", "description.txt");
await Bun.write(out, lines.join("\n") + "\n");
console.log(`wrote ${out}: ${used.length} claims -> ${sources.length} sources, ${mediaIds.size} media`);
