/**
 * Script lint for the finance-shorts channel (plan Task 7). Throwaway until P1 item 2 moves the idea into `anim check`.
 *   bun project/finance-shorts/ep01-nvidia/lint-script.ts [script.md] [ledger.yaml] [register.yaml]
 * Exit 0 = no errors (warnings are for a human to read), 1 = errors, 2 = usage / unreadable input.
 *
 * script.md format (plan Task 7):
 *   asOf: … · titles: 1) … 2) … 3) …
 *   ## <section>
 *   - [audio tag] Thai sentence … {claim-id, claim-id}
 *   > SOUNDBITE sb-01 (in–out) EN: "…" / TH: "…"
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
const parse = (s: string): unknown => Bun.YAML.parse(s);
import { segmentTexts } from "../../../core/src/thai/segment.ts";

const HERE = import.meta.dir;
const CORE_DICT = resolve(HERE, "../../../core/thai/dict.txt");

/** Spec §5.2 item 10 (starter set). "ชุดสามคำเรียงจังหวะ" (rhythmic triplets) cannot be linted: read for it. */
const BANNED: { name: string; re: RegExp }[] = [
  { name: "มาดูกันว่า", re: /มาดูกัน/ },
  { name: "ไม่ใช่แค่…แต่คือ…", re: /ไม่ใช่แค่.*แต่(คือ|เป็น|ยัง)/ },
  { name: "นี่คือ X ที่คุณต้องรู้", re: /นี่คือ.*ที่คุณ(ต้อง|ควร)รู้/ },
  { name: "เจาะลึก", re: /เจาะลึก/ },
  { name: "สรุปง่ายๆ", re: /สรุป(ง่าย|สั้น)\s*ๆ/ },
  { name: "ลองนึกภาพ", re: /ลองนึกภาพ/ },
  { name: "ในโลกที่…", re: /ในโลกที่/ },
  { name: "game changer", re: /game[\s-]?changer/i },
  { name: "ปฏิวัติวงการ", re: /ปฏิวัติวงการ/ },
];
const FORBIDDEN_WORDS = new Set(["มึง", "กู"]);
const PARTICLES = new Set(["นะ", "ล่ะ", "จ้ะ", "จ้า", "น่ะ"]);
const MAX_PARTICLES = 2;

interface Line { n: number; kind: "line" | "soundbite" | "title"; text: string; ids: string[]; tag?: string }
interface Finding { level: "error" | "warn"; n: number; msg: string }

function parseScript(src: string): Line[] {
  const out: Line[] = [];
  let inComment = false;
  src.split("\n").forEach((raw, i) => {
    const n = i + 1;
    const s = raw.trim();
    // HTML comments are notes for editors, not script: skip them.
    if (inComment || s.startsWith("<!--")) {
      inComment = !s.includes("-->");
      return;
    }
    if (s.startsWith("- ")) {
      const m = /^-\s+(\[[^\]]*\])?\s*(.*?)\s*(\{([^}]*)\})?\s*$/.exec(s)!;
      out.push({ n, kind: "line", tag: m[1], text: m[2] ?? "", ids: (m[4] ?? "").split(",").map((x) => x.trim()).filter(Boolean) });
    } else if (s.startsWith("> SOUNDBITE")) {
      const id = /SOUNDBITE\s+(\S+)/.exec(s)?.[1] ?? "";
      const th = /TH:\s*"([^"]*)"/.exec(s)?.[1] ?? "";
      out.push({ n, kind: "soundbite", text: th, ids: id ? [id] : [] });
    } else if (/^asOf:/.test(s)) {
      out.push({ n, kind: "title", text: s, ids: [] });
    }
  });
  return out;
}

export async function lint(scriptPath: string, ledgerPath: string, registerPath: string): Promise<Finding[]> {
  const f: Finding[] = [];
  const lines = parseScript(readFileSync(scriptPath, "utf8"));
  const ledger = parse(readFileSync(ledgerPath, "utf8")) as { claims?: { id: string; status?: string }[] };
  const claims = new Map((ledger.claims ?? []).map((c) => [c.id, c]));
  const register = existsSync(registerPath) ? ((parse(readFileSync(registerPath, "utf8")) ?? []) as { id: string; tier?: number }[]) : [];
  const media = new Map(register.map((m) => [m.id, m]));

  if (!lines.some((l) => l.kind === "title")) f.push({ level: "error", n: 0, msg: "missing `asOf: … · titles: …` header line" });
  if (!lines.some((l) => l.kind === "line")) f.push({ level: "error", n: 0, msg: "no script lines (`- [tag] …`)" });

  for (const l of lines) {
    for (const b of BANNED) if (b.re.test(l.text)) f.push({ level: "error", n: l.n, msg: `banned phrase: ${b.name}` });
    if (l.kind === "line") {
      if (!l.tag) f.push({ level: "error", n: l.n, msg: "line has no [audio tag]" });
      if (/[0-9๐-๙]/.test(l.text) && l.ids.length === 0) f.push({ level: "error", n: l.n, msg: "number without {claim ids}" });
      for (const id of l.ids) {
        const c = claims.get(id);
        if (!c) f.push({ level: "error", n: l.n, msg: `claim id not in ledger: ${id}` });
        else if (c.status === "UNV") f.push({ level: "error", n: l.n, msg: `claim ${id} is UNV in the ledger` });
        else if (c.status === "conflicting") f.push({ level: "warn", n: l.n, msg: `claim ${id} is conflicting: check which value the line uses` });
      }
    }
    if (l.kind === "soundbite") {
      const id = l.ids[0];
      const m = id ? media.get(id) : undefined;
      if (!m) f.push({ level: "error", n: l.n, msg: `soundbite id not in register: ${id ?? "(none)"}` });
      else if (m.tier !== 1 && m.tier !== 2) f.push({ level: "error", n: l.n, msg: `soundbite ${id} tier ${m.tier}: only tier 1/2 allowed` });
      if (!l.text) f.push({ level: "error", n: l.n, msg: "soundbite has no TH: \"…\" translation" });
    }
    if (l.kind === "title" && /[0-9๐-๙]/.test(l.text.replace(/^asOf:\s*\S+/, "").replace(/\b[1-3]\)/g, ""))) {
      f.push({ level: "warn", n: l.n, msg: "a title holds a number: make sure the script's sourced lines carry it" });
    }
  }

  // Word-level checks on newmm segments, so substrings inside other words (กูเกิล, ชนะ) don't trip them.
  const spoken = lines.filter((l) => l.kind !== "title" && l.text);
  const dicts = [CORE_DICT, join(dirname(scriptPath), "dict.txt")].filter((p) => existsSync(p));
  const segs = await segmentTexts(spoken.map((l) => l.text), dicts);
  let particles = 0;
  spoken.forEach((l, i) => {
    for (const w of segs[i]!) {
      if (FORBIDDEN_WORDS.has(w)) f.push({ level: "error", n: l.n, msg: `forbidden pronoun: ${w}` });
      if (w === "มัน") f.push({ level: "warn", n: l.n, msg: "มัน: never for a company or a person (spec §5.2-3); read this line" });
      if (PARTICLES.has(w)) particles++;
    }
  });
  if (particles > MAX_PARTICLES) f.push({ level: "warn", n: 0, msg: `${particles} sentence-final particles (นะ/ล่ะ/จ้ะ…), over ${MAX_PARTICLES}: check by ear` });
  return f;
}

if (import.meta.main) {
  const [script = join(HERE, "script.md"), ledger = join(HERE, "research/ledger.yaml"), register = join(HERE, "media/register.yaml")] = process.argv.slice(2);
  for (const p of [script, ledger]) if (!existsSync(p)) { console.error(`lint-script: not found: ${p}`); process.exit(2); }
  const findings = await lint(script, ledger, register);
  for (const x of findings) console.log(`${x.level === "error" ? "ERROR" : "warn "} ${x.n ? `L${x.n}` : "    "}  ${x.msg}`);
  const errors = findings.filter((x) => x.level === "error").length;
  console.log(`${errors} error(s), ${findings.length - errors} warning(s)`);
  process.exit(errors ? 1 : 0);
}
