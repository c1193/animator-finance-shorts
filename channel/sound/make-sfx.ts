/**
 * Synthetic channel SFX, made with ffmpeg from seeded noise (deterministic, no provider call, nothing tonal):
 *   bun project/finance-shorts/channel/sound/make-sfx.ts  ->  channel/sound/whoosh.wav, channel/sound/card_in.wav
 * Why: Shin heard the ElevenLabs whoosh as a gulp ("เสียงคนกลืนน้ำลาย"). Measured (2026-11-16): the old whoosh is not
 * an air sound but a narrow low-mid burst (spectral flatness ~0.005, centroid 570-900 Hz, done in ~0.12 s; its
 * strongest band sits at ~300 Hz then ~180 Hz, only weakly pitched), and the old card_in is a clearly pitched thump
 * whose pitch glides down 264 -> 120 Hz in 0.18 s, the textbook gulp. card_in often plays right next to a whoosh.
 * Both replaced by noise: a noise band has no pitch, so it cannot glide.
 * - whoosh: pink noise, 1.2-7 kHz (4th-order edges) + a slight high shelf, 0.40 s: 0.10 s raised-cosine fade-in,
 *   0.28 s exponential fade-out (-32 dB, tapered to silence), gentle stereo spread (two seeded noises, L/R
 *   correlation ~0.78). Loudest ~0.11 s in (the old one ~0.07 s).
 * - card_in: a soft pitchless thud (pink noise low-passed at 200 Hz, 4 ms attack, 0.30 s exponential decay) under a
 *   short air tail (1.5-6 kHz noise, -9 dB). Loudest in the first ~10 ms, like the old one, so the cue offsets hold.
 * Level: the engine peak-normalises every sound to -6 dBFS (core/docs/sfx.md), but noise has a different crest factor
 * from the old tonal sounds: at equal peak the new whoosh would sit +5.3 dB louder and the new card_in 6.1 dB quieter
 * than the old ones. So each file is written (48 kHz stereo s16) at the old sound's in-mix loudness instead, i.e. the
 * old sound's momentary max (EBU M, 400 ms) after the engine's -6 dBFS peak step, and sfx.yaml sets normalize: false
 * so the engine keeps that level. Matched full-range; above 300 Hz (a phone speaker) the new whoosh reads +3.2 dB and
 * the new card_in +4.7 dB over the old ones, whose energy sat low. Tweak by ear here (mMaxLufs) and rerun.
 */
import { join } from "node:path";

const DIR = import.meta.dir;
const SR = 48000;
const BITEXACT = ["-fflags", "+bitexact", "-flags:a", "+bitexact"];

/** mMaxLufs: the old sound's momentary max (LUFS) at the engine's -6 dBFS peak normalisation = its level in the mix. */
interface Sound { file: string; mMaxLufs: number; graph: string }

const noise = (seed: number, d: number) => `anoisesrc=d=${d}:c=pink:r=${SR}:a=0.5:s=${seed}`;
/**
 * Per-sample envelope (stereo): a raised-cosine rise over `rise` s, a hold, then an exponential decay of `db` dB over
 * `fall` s, tapered linearly to exact silence at its end. (afade's "exp" curve falls ~100 dB, so its tail is inaudible.)
 */
function env(rise: number, hold: number, fall: number, db: number): string {
  const r = `0.5-0.5*cos(PI*t/${rise})`;
  const u = `(t-${rise + hold})/${fall}`;
  const e = `if(lt(t,${rise}),${r},if(lt(t,${rise + hold}),1,if(lt(t,${rise + hold + fall}),pow(10,-${db / 20}*${u})*(1-${u}),0)))`;
  return `aeval=exprs='val(0)*(${e})|val(1)*(${e})':channel_layout=stereo`;
}

const SOUNDS: Sound[] = [
  {
    file: "whoosh.wav",
    mMaxLufs: -22.65, // old ElevenLabs whoosh (cache f8f57439…): peak -0.47 dBFS in its file
    graph:
      `${noise(1101, 0.4)}[a];${noise(2203, 0.4)}[b];` +
      "[a][b]join=inputs=2:channel_layout=stereo," +
      "pan=stereo|c0=0.85*c0+0.3*c1|c1=0.85*c0-0.3*c1," + // mid + a little independent side: a gentle spread
      "highpass=f=1200,highpass=f=1200,lowpass=f=7000,lowpass=f=7000,highshelf=f=4500:g=2.5," +
      `${env(0.10, 0.02, 0.28, 32)}[out]`,
  },
  {
    file: "card_in.wav",
    mMaxLufs: -16.61, // old ElevenLabs card_in (cache 9f044777…): peak -2.84 dBFS in its file
    graph:
      `${noise(3307, 0.32)},lowpass=f=200,lowpass=f=200,highpass=f=45,pan=stereo|c0=c0|c1=c0,` +
      `${env(0.004, 0, 0.30, 30)}[thud];` +
      `${noise(4409, 0.32)}[x];${noise(5501, 0.32)}[y];[x][y]join=inputs=2:channel_layout=stereo,` +
      "pan=stereo|c0=0.85*c0+0.3*c1|c1=0.85*c0-0.3*c1,highpass=f=1500,highpass=f=1500,lowpass=f=6000," +
      `${env(0.003, 0, 0.25, 36)},volume=-9dB[air];` +
      "[thud][air]amix=inputs=2:normalize=0[out]",
  },
];

async function ffmpeg(args: string[]): Promise<string> {
  const p = Bun.spawn(["ffmpeg", "-hide_banner", "-nostats", ...args], { stderr: "pipe", stdout: "ignore" });
  const err = await new Response(p.stderr).text();
  if ((await p.exited) !== 0) throw new Error(`ffmpeg failed: ${err.slice(-800)}`);
  return err;
}

/** Sample peak (dBFS) and momentary max (LUFS; padded with silence so a short sound still fills a 400 ms block). */
async function measure(graph: string): Promise<{ peak: number; mMax: number }> {
  const err = await ffmpeg(["-filter_complex", `${graph};[out]aformat=channel_layouts=stereo,astats=measure_perchannel=none,apad=whole_dur=3,ebur128=metadata=1,` +
    "ametadata=print:key=lavfi.r128.M[o]", "-map", "[o]", "-f", "null", "-"]);
  const peak = Number(/Peak level dB:\s*(-?[\d.]+)/.exec(err)?.[1]);
  const mMax = Math.max(...[...err.matchAll(/lavfi\.r128\.M=(-?[\d.]+)/g)].map((m) => Number(m[1])));
  if (!Number.isFinite(peak) || !Number.isFinite(mMax)) throw new Error(`no level measured: ${err.slice(-400)}`);
  return { peak, mMax };
}

for (const s of SOUNDS) {
  // Pass 1: the raw level. Pass 2: the same seeded graph, gained so its momentary max lands on s.mMaxLufs.
  const raw = await measure(s.graph);
  const gain = s.mMaxLufs - raw.mMax;
  if (raw.peak + gain > -0.1) throw new Error(`${s.file}: ${s.mMaxLufs} LUFS needs a ${(raw.peak + gain).toFixed(2)} dBFS peak`);
  const out = join(DIR, s.file);
  await ffmpeg(["-y", "-filter_complex", `${s.graph};[out]volume=${gain.toFixed(4)}dB[o]`, "-map", "[o]",
    ...BITEXACT, "-c:a", "pcm_s16le", "-ar", String(SR), "-ac", "2", out]);
  console.log(`${s.file}: M max ${s.mMaxLufs} LUFS, peak ${(raw.peak + gain).toFixed(2)} dBFS (gain ${gain.toFixed(2)} dB) -> ${out}`);
}
