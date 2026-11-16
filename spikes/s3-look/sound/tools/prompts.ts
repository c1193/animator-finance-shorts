// S3 sound packages: bed (ElevenLabs Music music_v1) and sting (ElevenLabs sound generation) prompts.
// The six SFX prompts live in each package's sfx.yaml (core library format), not here.

export const PACKAGES = ["1", "2", "3"] as const;
export type Pkg = (typeof PACKAGES)[number];

export const BED_SECONDS = 75;
export const STING_REQUEST_SECONDS = 1.0;
export const STING_INFLUENCE = 0.6;

/** Shared by every bed: the voice-over constraints, the loop ending, and what the channel must not sound like. */
const BED_COMMON = [
  "Instrumental background bed for a calm, analytical finance explainer, with a male voice-over on top the whole time.",
  "Leave room for speech: no lead melody, nothing bright or busy in the midrange, no busy hi-hats; the energy sits in the low end with a little soft high air.",
  "Constant energy from the first bar to the last: no intro, no build-up, no drop, no breakdown, no outro, no fade-out; it ends mid-groove so the track loops back to its start seamlessly.",
  "No vocals, no choir, no spoken words.",
  "Not a TV news theme: no brass fanfare, no timpani, no cinematic hits, no risers, no hype EDM.",
].join(" ");

/**
 * Take 2 (beds 2 and 3): take 1 ended with a 2–4 s level drop and bed 2 built up over its first ~8 s (see README).
 * Take 2 asks for BED_SECONDS + 5 s and keeps only the first BED_SECONDS, so the model's ending is cut off.
 */
export const START_NOW = "It starts at full groove on the very first beat, with every instrument already playing.";
export const TAKE2_REQUEST_SECONDS = 80;

export const MOODS: Record<Pkg, { name: string; bed: string; sting: string; requestSeconds: number }> = {
  "1": {
    name: "restrained newsroom pulse",
    requestSeconds: BED_SECONDS, // take 1 kept: level-flat start and end
    bed: [
      "Restrained, focused and serious, understated tension without drama.",
      "A tight low synth-bass pulse in steady eighth notes, a soft muted kick on every beat, a dry quiet rim click,",
      "and sparse muted felt-piano chords low in the register every two bars. 100 bpm, minor key.",
      BED_COMMON,
    ].join(" "),
    sting:
      "a short sonic logo under one second: one tight low muted synth pulse followed by a single soft low muted piano note, dry, restrained, clean ending, no voice",
  },
  "2": {
    name: "warm analytical",
    requestSeconds: TAKE2_REQUEST_SECONDS,
    bed: [
      "Warm, thoughtful and curious, unhurried.",
      "Soft electric piano chords with a gentle tremolo, a mellow marimba playing a sparse low pattern, a round warm bass,",
      "and light brushed drums with a laid-back gentle groove. 88 bpm, major-seventh harmony.",
      START_NOW,
      BED_COMMON,
    ].join(" "),
    sting:
      "a short sonic logo under one second: two warm soft electric piano notes rising, with a soft low marimba tap, gentle and warm, clean ending, no voice",
  },
  "3": {
    name: "minimal electronic",
    requestSeconds: TAKE2_REQUEST_SECONDS,
    bed: [
      "Minimal, clean and modern, precise and calm.",
      "Sparse clean synth plucks in a slow low-register arpeggio, a soft airy pad held underneath, a gentle sub bass,",
      "and minimal soft electronic percussion: a muted kick and a very soft shaker. 110 bpm, neutral mood.",
      START_NOW,
      BED_COMMON,
    ].join(" "),
    sting:
      "a short sonic logo under one second: a clean two-note rising synth pluck motif with a short airy shimmer, minimal, clean ending, no voice",
  },
};
