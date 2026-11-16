/**
 * The ep01 music track, derived from the timing: channel/sound/bed.mp3 looped to exactly the clip's length, flat under
 * the narration, then lifted for the music-only outro after the last line (s07-close: no end card, tail 2.6 s).
 *   bun project/finance-shorts/<episode>/make-music.ts  ->  <episode>/music.wav
 * ORDER (the track is cut to out/timing.json, so a stale timing gives a stale track):
 *   1. bun core/src/cli/anim.ts build project/finance-shorts/ep01-nvidia/video.yaml --out project/finance-shorts/ep01-nvidia/out
 *   2. bun project/finance-shorts/ep01-nvidia/make-music.ts
 *   3. bun core/src/cli/anim.ts render ...   (video.extra.yaml meta.music points at music.wav)
 * Rerun 2 after anything that moves the timing (a re-voiced line, a gap or tail change), before rendering the full clip.
 * Envelope (gain on the bed, per sample):
 *   0 dB until the last narration sentence ends, then a 0.4 s smoothstep rise to +OUTRO_LIFT_DB, a hold, and a linear
 *   fade to silence over the final 1.2 s. The mix (core/src/audio/mix.ts) still applies meta.music gainDb -20 and the
 *   narration duck on top, so the lift only shows where nobody speaks (no-lift tail: ~-31 LUFS, too quiet to read).
 * Format: 48 kHz stereo 32-bit float WAV, exactly round(duration x 48000) samples (the mix's narration length). Float
 * because the lifted section peaks above 0 dBFS (the bed's own true peak is -2.83 dBTP): the mix's -20 dB brings it
 * back down, an integer WAV would clip it. ~70 MB, derived: never commit it (project/ is git-ignored anyway).
 * Note: a `--sequence` render plays this file from its start (core loops the bed from 0, no offset), so it does not
 * hear the outro; judge the outro on a full render, or on a full-clip mix cut to the sequence.
 */
import { join } from "node:path";

const DIR = import.meta.dir;
const SR = 48000;
const BED = join(DIR, "../channel/sound/bed.mp3");
const OUT = join(DIR, "music.wav"); // video.extra.yaml meta: music: { path: music.wav, gainDb: -20 }
const TIMING = join(DIR, "out/timing.json");

/**
 * The outro lift over the bed's level (dB). Measured on the full mix (2026-11-16, -14.0 LUFS integrated, narration
 * momentary median -15.0 LUFS): +12 put the outro hold at -18.7 LUFS momentary (only 3.7 dB under the narration, past
 * the -20..-24 target); +9 lands it in the band. Each dB here moves the outro by ~1 dB.
 */
const OUTRO_LIFT_DB = 9;
/** Rise after the last line (s), and the final fade to silence (s). */
const RISE = 0.3;
const FADE = 0.8;

interface Timing { duration: number; sentences: { id: string; start: number; end: number }[] }
const timing = (await Bun.file(TIMING).json()) as Timing;
const D = timing.duration;
const lineEnd = Math.max(...timing.sentences.map((s) => s.end));
const n = Math.round(D * SR);
if (!(D > 0) || !Number.isFinite(lineEnd)) throw new Error(`make-music: bad timing in ${TIMING}`);
const hold = D - lineEnd - RISE - FADE;
// No room for the outro (e.g. a first build on placeholder worlds, before the closing sequence sets its tail):
// write the plain looped bed with a short fade so draft renders still work, and say so.
const outro = hold >= 0;
if (!outro) console.warn(`make-music: tail after the last line is ${(D - lineEnd).toFixed(2)} s (< rise + fade ${RISE + FADE} s): no outro lift; set the closing sequence's tail (e.g. "tail: 2.6")`);
const LIFT = outro ? OUTRO_LIFT_DB : 0;
const FADE_S = outro ? FADE : Math.max(0.05, D - lineEnd);

const f = (x: number) => x.toFixed(6);
// u: 0..1 through the rise; the lift is a smoothstep in dB; the fade is linear in amplitude down to exactly 0 at D.
const u = `clip((t-${f(lineEnd)})/${RISE},0,1)`;
const g = `pow(10,${LIFT / 20}*${u}*${u}*(3-2*${u}))*clip((${f(D)}-t)/${FADE_S},0,1)`;
const graph = `aresample=${SR},aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=N/SR/TB,atrim=end_sample=${n},` +
  `aeval=exprs='val(0)*${g}|val(1)*${g}':channel_layout=stereo`;

const p = Bun.spawn(["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-i", BED, "-af", graph,
  "-c:a", "pcm_f32le", "-ar", String(SR), "-ac", "2", OUT], { stderr: "pipe" });
const err = await new Response(p.stderr).text();
if ((await p.exited) !== 0) throw new Error(`make-music: ffmpeg failed: ${err.slice(-800)}`);

const probe = Bun.spawnSync(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=duration_ts,sample_rate,channels",
  "-of", "default=noprint_wrappers=1", OUT]).stdout.toString();
const got = Number(/duration_ts=(\d+)/.exec(probe)?.[1]);
if (got !== n) throw new Error(`make-music: wrote ${got} samples, expected ${n}`);
console.log(`music.wav: ${D.toFixed(3)} s (${n} samples @ ${SR}), flat to ${lineEnd.toFixed(3)} s (last line end), ` +
  `+${LIFT} dB over ${RISE} s, hold ${Math.max(0, hold).toFixed(2)} s, fade ${FADE_S.toFixed(2)} s -> ${OUT}`);
