// Writes the G-S gallery: spikes/s3-look/out/index.html (plain local page, relative paths, no network).
//   bun project/finance-shorts/spikes/s3-look/tools/gallery.ts
// Looks: 3 hero stills, the motion test, 3 description lines, its sound package, measured render/loudness numbers.
// Sound: the three reels with numbers from sound/measurements.json only (no adjectives, no mood names).
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const f1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1);

const LOOKS = [
  {
    id: "a", name: "A · desk", pkg: 1,
    lines: [
      "Graphite ground #121519, one hot accent: saffron #ffb000 (watch-card tab, chip edge, footage sill, as-of mark).",
      "Hard edges (radius 0–2 px). Footage in a full-width window; the headline on flat graphite plates; captions left on the x = 120 axis.",
      "Flat bars, hero row at full strength. Market up #2fc5c0 / down #ff4f7b; status retuned to ok #9bcd3a / bad #ff8c2b.",
    ],
  },
  {
    id: "b", name: "B · print", pkg: 2,
    lines: [
      "Newsprint ground #e7e9e4, ink type #111317, one accent: ultramarine #2a3bd6, which is also the marker pen.",
      "Footage as a photo print (18 px white margin, −1.6° tilt, hard offset shadow) with the headline pasted on as white strips; the as-of mark is a −2.5° rubber stamp.",
      "Flat square-ended bars with a felt-marker loop on the hero row. Up #0b8577 / down #c81e5b; status ok #5a8a17 / bad #d9661a.",
    ],
  },
  {
    id: "c", name: "C · depth", pkg: 3,
    lines: [
      "Indigo ground #11163a, rounded UI (pill chips and plates, 24 px cards), warm gold accent #ffd166.",
      "Footage in a rounded inset window that wipes in; the caption plate is centred in the x 120–780 band.",
      "The one 3D element: the chart's bars are lit Three.js boxes under a slow camera drift (labels stay DOM, projected). Up #3fdcb4 / down #ff6f9c; status ok #b8e35a / bad #ffa04a.",
    ],
  },
];

type Rep = { renderSeconds: number; outputSeconds: number; ratio: number; loudness: { output: { i: number; tp: number } } };
const lookHtml = await Promise.all(LOOKS.map(async (l) => {
  const r = JSON.parse(await Bun.file(join(ROOT, "looks", l.id, "out", "report.json")).text()) as Rep;
  const stills = [1, 2, 3].map((i) =>
    `<figure><a href="${l.id}-s${i}.png"><img src="${l.id}-s${i}.png" alt="look ${l.id} shot ${i}" loading="lazy"></a>`
    + `<figcaption>shot ${i} · <a href="overlay/${l.id}-s${i}.png">with platform UI zones</a></figcaption></figure>`).join("");
  return `<section class="look" id="look-${l.id}">
  <h2>${esc(l.name)} <span class="pkg">sound package ${l.pkg}</span></h2>
  <ul class="desc">${l.lines.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
  <div class="row">${stills}
    <figure class="vid"><video controls preload="metadata" poster="${l.id}-s1.png" src="${l.id}-motion.mp4"></video>
    <figcaption>motion test ${f1(r.outputSeconds)} s · render ${f1(r.renderSeconds)} s (${r.ratio}× realtime, --quality looks) · out ${r.loudness.output.i} LUFS / ${r.loudness.output.tp} dBTP</figcaption></figure>
  </div>
</section>`;
}));

type Lv = { duration: number; lufs: number; truePeak: number; lra?: number };
type Pkg = {
  bed: Lv & { band: { relDb: number; above300RelDb: number }; shortTerm: { min: number; max: number; gaps: string[] }; loop: { first3sDb: number; last3sDb: number } };
  sting: Lv;
  sfx: Record<string, Lv>;
  reel: Lv & { gainsDb: Record<string, number> };
};
const m = JSON.parse(await Bun.file(join(ROOT, "sound", "measurements.json")).text()) as Record<string, Pkg> & {
  reference: { speech: { band: { relDb: number; above300RelDb: number } }; pinkNoise: { relDb: number; above300RelDb: number } };
};
const row = (k: string, ...v: (string | number)[]) => `<tr><th>${esc(k)}</th>${v.map((x) => `<td>${esc(String(x))}</td>`).join("")}</tr>`;
const pk = ["1", "2", "3"].map((k) => m[k]!);
const sfxIds = Object.keys(pk[0]!.sfx);
const soundTable = `<table>
<thead><tr><th></th><th>package 1</th><th>package 2</th><th>package 3</th></tr></thead>
<tbody>
${row("reel (listen)", ...[1, 2, 3].map(() => ""))}
${row("bed duration s", ...pk.map((p) => f1(p.bed.duration)))}
${row("bed integrated LUFS", ...pk.map((p) => p.bed.lufs))}
${row("bed true peak dBTP", ...pk.map((p) => p.bed.truePeak))}
${row("bed LRA LU", ...pk.map((p) => p.bed.lra ?? ""))}
${row("bed 1–4 kHz vs full band dB", ...pk.map((p) => f1(p.bed.band.relDb)))}
${row("bed above 300 Hz vs full band dB", ...pk.map((p) => f1(p.bed.band.above300RelDb)))}
${row("bed short-term LUFS min / max (t ≥ 3 s)", ...pk.map((p) => `${p.bed.shortTerm.min} / ${p.bed.shortTerm.max}`))}
${row("bed gaps (momentary < −35 LUFS) s", ...pk.map((p) => (p.bed.shortTerm.gaps.length ? p.bed.shortTerm.gaps.join(", ") : "none")))}
${row("bed RMS first 3 s / last 3 s dB", ...pk.map((p) => `${p.bed.loop.first3sDb} / ${p.bed.loop.last3sDb}`))}
${row("sting duration s", ...pk.map((p) => f1(p.sting.duration)))}
${row("sting integrated LUFS (raw)", ...pk.map((p) => p.sting.lufs))}
${row("sting true peak dBTP (raw)", ...pk.map((p) => p.sting.truePeak))}
${sfxIds.map((id) => row(`${id}: gain to −6 dBFS peak dB`, ...pk.map((p) => p.reel.gainsDb[`sfx-${id}`] ?? ""))).join("\n")}
${row("reel duration s", ...pk.map((p) => f1(p.reel.duration)))}
${row("reel integrated LUFS", ...pk.map((p) => p.reel.lufs))}
${row("reel true peak dBTP", ...pk.map((p) => p.reel.truePeak))}
${row("reel bed gain dB / sting gain dB", ...pk.map((p) => `${p.reel.gainsDb.bed} / ${p.reel.gainsDb.sting}`))}
</tbody></table>`.replace(
  /<tr><th>reel \(listen\)<\/th>(<td><\/td>){3}<\/tr>/,
  `<tr><th>reel (listen)</th>${[1, 2, 3].map((n) => `<td><audio controls preload="none" src="../sound/${n}/reel.mp3"></audio></td>`).join("")}</tr>`,
);
const ref = m.reference;

const html = `<!doctype html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>S3 looks and sound</title>
<style>
  :root { --bg: #f4f5f6; --fg: #15181c; --soft: #59606a; --line: #d4d8dc; }
  @media (prefers-color-scheme: dark) { :root { --bg: #121417; --fg: #e9ecef; --soft: #9aa3ad; --line: #2c3238; } }
  body { margin: 0; padding: 24px 16px 64px; background: var(--bg); color: var(--fg); font: 15px/1.6 system-ui, sans-serif; }
  main { max-width: 1400px; margin: 0 auto; }
  h1 { font-size: 24px; margin: 0 0 4px; } h2 { font-size: 20px; margin: 40px 0 6px; }
  .pkg { font-weight: 400; color: var(--soft); font-size: 15px; margin-left: 8px; }
  .meta, figcaption { color: var(--soft); font-size: 13px; }
  .desc { margin: 0 0 12px; padding-left: 20px; max-width: 80ch; }
  .row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; align-items: start; }
  figure { margin: 0; } img, video { width: 100%; height: auto; display: block; border: 1px solid var(--line); background: #000; }
  table { border-collapse: collapse; margin-top: 12px; font-variant-numeric: tabular-nums; }
  th, td { border-bottom: 1px solid var(--line); padding: 6px 12px; text-align: left; vertical-align: top; }
  thead th { font-weight: 600; } tbody th { font-weight: 400; color: var(--soft); }
  audio { width: 260px; }
  @media (max-width: 800px) { .row { grid-template-columns: 1fr 1fr; } table { display: block; overflow-x: auto; } }
</style></head>
<body><main>
<h1>S3: three looks × three sound packages</h1>
<p class="meta">Same three shots, narration (Zie, eleven_v4, stability 0.0), data (ep01-nvidia ledger, asOf 2026-11-16 03:06 +07:00) and sequences in every look; only the theme tokens, small layout options and the sound package change. 1080×1920, 30 fps. Hero stills are the anim check page (HyperFrames Chrome) at each shot's last caption cue − 0.12 s. Every look: anim check exit 0 (14 times, 0 issues); every visible text box inside the S2 union safe area and clear of the caption plate at all 14 check times + 3 hero times. The footage is a still pulled from register fx-01 (FOOTAGE-PLACEHOLDER).</p>
${lookHtml.join("\n")}
<section id="sound">
<h2>Sound packages</h2>
<p class="meta">Numbers from sound/measurements.json (not listened to). Reel = sting, 0.6 s gap, bed 0–20 s at −20 LUFS, each SFX at −6 dBFS peak, sting. Speech-band references through the same filter: Zie narration 1–4 kHz ${f1(ref.speech.band.relDb)} dB, above 300 Hz ${f1(ref.speech.band.above300RelDb)} dB; pink noise ${f1(ref.pinkNoise.relDb)} dB, ${f1(ref.pinkNoise.above300RelDb)} dB. Pairing in the motion tests: A↔1, B↔2, C↔3.</p>
${soundTable}
</section>
</main></body></html>
`;
await Bun.write(join(ROOT, "out", "index.html"), html);
console.log(`wrote ${join(ROOT, "out", "index.html")}`);
