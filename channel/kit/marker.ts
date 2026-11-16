// markerLoop() / markerUnderline(): a hand-drawn annotation in --marker (a felt-pen loop round a box, or a
// stroke under it), drawn on a cue with core drawPath. The wobble is seeded (rng), so it is identical every render.
import { drawPath, n3, rng, type Box, type DrawnPath } from "../../../../core/src/kit/index.ts";

export interface MarkerOpts {
  at: number;
  dur?: number;
  /** Stroke width (px). Default 7. */
  width?: number;
  seed?: number;
  duration?: number;
}

/** A loop drawn round `box` (a bit more than one turn, starting top-left), for an SVG layer. */
export function markerLoop(box: Box, o: MarkerOpts): DrawnPath {
  const r = rng(o.seed ?? 7);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const rx = box.w / 2 + 16;
  const ry = box.h / 2 + 12;
  const pts: string[] = [];
  const steps = 56;
  const turn = 1.12;
  const ph = r() * Math.PI * 2; // seeded phase: a smooth, low-frequency wobble (a hand, not noise)
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI * 0.82 + (i / steps) * Math.PI * 2 * turn;
    const wob = 1 + 0.03 * Math.sin(2 * a + ph) + (i / steps) * 0.05;
    pts.push(`${n3(cx + Math.cos(a) * rx * wob)} ${n3(cy + Math.sin(a) * ry * wob)}`);
  }
  const d = `M${pts[0]} ` + pts.slice(1).map((p) => `L${p}`).join(" ");
  return drawPath(d, { color: "--marker", width: o.width ?? 7, at: o.at, dur: o.dur ?? 0.7, ease: "power1.inOut", duration: o.duration });
}

/** A slightly bowed stroke under `box`. */
export function markerUnderline(box: Box, o: MarkerOpts): DrawnPath {
  const r = rng(o.seed ?? 11);
  const y = box.y + box.h + 6;
  const x0 = box.x - 6;
  const x1 = box.x + box.w + 10;
  const d = `M${n3(x0)} ${n3(y + (r() - 0.5) * 4)} Q${n3((x0 + x1) / 2)} ${n3(y + 9)} ${n3(x1)} ${n3(y - 5)}`;
  return drawPath(d, { color: "--marker", width: o.width ?? 7, at: o.at, dur: o.dur ?? 0.45, ease: "power2.out", duration: o.duration });
}
