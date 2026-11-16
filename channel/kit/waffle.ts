// waffle(): a cols x rows grid of cells where 1 cell = a fixed share of a whole (100 cells = 100%). Segments fill
// cells in reading order, one cell after another (the count is the animation), each starting on a fresh cell by
// default; a fractional last cell fills that fraction of its width, so 6.14 shows as 6 full cells + 14% of one.
// The grid fades in column by column. Everything is ONE setter driven by a 0 -> duration tween (seek-safe).
// Geometry is computed (never measured); segBox() gives a segment's cell span for labels and annotations.
import { gsap, htmlEl, n3, padTo, preroll, tl0, type Box, type Part } from "../../../../core/src/kit/index.ts";

export interface WaffleSegment {
  id: string;
  /** Cells (may be fractional). */
  value: number;
  /** Fill colour token, e.g. "--accent". */
  color: string;
  /** Fill start (sequence s) and how long the whole segment takes. */
  at: number;
  dur?: number;
  /** First cell index (default: the next whole cell after the previous segment). */
  startCell?: number;
}

export interface WaffleOpts {
  x: number;
  y: number;
  cols: number;
  rows: number;
  /** Cell pitch and cell size (px); the gap is pitch - cell. */
  pitch: number;
  cell: number;
  segments: WaffleSegment[];
  /** The empty grid fades in from here (sequence s). Default 0. */
  gridAt?: number;
  /** Empty cell fill (CSS colour). Default: --rule mixed toward --ground. */
  empty?: string;
  duration: number;
}

export interface Waffle extends Part<HTMLDivElement> {
  /** World box spanning segment i's cells (single row spans; multi-row: the bounding box). */
  segBox(i: number): Box;
  /** Total size (px). */
  w: number;
  h: number;
}

export function waffle(o: WaffleOpts): Waffle {
  const n = o.cols * o.rows;
  const w = o.cols * o.pitch - (o.pitch - o.cell);
  const h = o.rows * o.pitch - (o.pitch - o.cell);
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(w)}px;height:${n3(h)}px`, "fs-waffle");
  const empty = o.empty ?? "color-mix(in oklab, var(--rule), var(--ground) 30%)";

  // Assign cells to segments.
  type Fill = { inner: HTMLDivElement; at: number; dur: number };
  const cells: { box: HTMLDivElement; col: number; fill?: Fill }[] = [];
  for (let i = 0; i < n; i++) {
    const col = i % o.cols;
    const row = Math.floor(i / o.cols);
    const box = htmlEl("div", `position:absolute;left:${n3(col * o.pitch)}px;top:${n3(row * o.pitch)}px;width:${n3(o.cell)}px;height:${n3(o.cell)}px;`
      + `background:${empty};overflow:hidden`, "fs-waffle-cell");
    el.append(box);
    cells.push({ box, col });
  }
  const spans: { first: number; last: number }[] = [];
  let next = 0;
  for (const s of o.segments) {
    const start = s.startCell ?? next;
    const whole = Math.floor(s.value);
    const frac = s.value - whole;
    const count = whole + (frac > 1e-9 ? 1 : 0);
    if (start + count > n) throw new Error(`waffle: segment ${s.id} runs past ${n} cells`);
    const dur = s.dur ?? 0.8;
    const step = count > 1 ? (dur - 0.22) / (count - 1) : 0;
    for (let m = 0; m < count; m++) {
      const c = cells[start + m]!;
      const part = m < whole ? 1 : frac;
      const inner = htmlEl("div", `position:absolute;left:0;top:0;width:${n3(o.cell * part)}px;height:100%;background:var(${s.color});`
        + "transform-origin:0% 50%;transform:scaleX(0)", "fs-waffle-fill");
      c.box.append(inner);
      c.fill = { inner, at: s.at + m * step, dur: 0.22 };
    }
    spans.push({ first: start, last: start + count - 1 });
    next = start + count;
  }

  const gridAt = o.gridAt ?? 0;
  const ease = gsap.parseEase("power2.out");
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const draw = (t: number) => {
    for (const c of cells) {
      c.box.style.opacity = n3(clamp01((t - gridAt - c.col * 0.018) / 0.3));
      if (c.fill) c.fill.inner.style.transform = `scaleX(${n3(ease(clamp01((t - c.fill.at) / c.fill.dur)))})`;
    }
  };
  let cur = 0;
  const drive = { get t() { return cur; }, set t(v: number) { cur = v; draw(v); } };
  draw(0);
  const tl = tl0();
  tl.fromTo(drive, { t: 0 }, { t: o.duration, duration: o.duration, ease: "none", immediateRender: false }, 0);
  padTo(tl, o.duration);
  preroll(tl);

  return {
    el, tl, w, h,
    segBox(i) {
      const s = spans[i]!;
      const c0 = s.first % o.cols, r0 = Math.floor(s.first / o.cols);
      const c1 = s.last % o.cols, r1 = Math.floor(s.last / o.cols);
      const x0 = o.x + Math.min(c0, r1 > r0 ? 0 : c0) * o.pitch;
      const x1 = o.x + (r1 > r0 ? o.cols - 1 : c1) * o.pitch + o.cell;
      return { x: x0, y: o.y + r0 * o.pitch, w: x1 - x0, h: (r1 - r0) * o.pitch + o.cell };
    },
  };
}
