// dateRail(): a vertical timeline of dated events (spec storyboard "date rail"). Rows are laid out in date order but
// each one lands on its own cue, so a rail can be revealed in narration order (the middle date first, then the one
// before it). A row = a square marker on a thin rail, the date in the display face, then one line of parts that can
// land separately (e.g. "ตลาดเด้ง" now, "· Nvidia −4.3%" on its number), plus an optional smaller note line.
// Geometry is computed from the options (never measured); rowBox() is exact for annotations.
import { BEAT, EASE, channel, gsap, htmlEl, n3, padTo, preroll, tl0, type Box, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export type RailTone = "ink" | "soft" | "accent" | "up" | "down";

export interface DateRailPart {
  text: string;
  /** Sequence time this part lands. */
  at: number;
  tone?: RailTone;
  bold?: boolean;
}

export interface DateRailItem {
  /** e.g. "8 พ.ย." */
  date: string;
  /** Marker + date land. */
  at: number;
  /** One line after the date; parts join with a space. */
  parts: DateRailPart[];
  /** A smaller second line (ink-soft), parts join with a space. */
  note?: DateRailPart[];
  /** The marker is filled --accent instead of --ink (the row the story turns on). */
  hot?: boolean;
}

export interface DateRailOpts {
  /** Top-left corner and width (world px). */
  x: number;
  y: number;
  w: number;
  items: DateRailItem[];
  /** band: date + line at --fs-band, note at --fs-axis. title: --fs-card-title / --fs-card-body (a rail that is the shot). */
  size?: "band" | "title";
  /** Row pitch without / with a note line (px). Defaults 70 / 112 (band), 86 / 140 (title). */
  rowH?: number;
  noteRowH?: number;
  /** Date column width (px). Default 150. */
  dateW?: number;
  /** The rail line appears (default: the first row to land). */
  railAt?: number;
  exit?: { at: number };
  duration?: number;
}

export interface DateRail extends Part<HTMLDivElement> {
  rowBox(i: number): Box;
  height: number;
}

/** Every string the rail renders: spread into the sequence's texts. */
export function dateRailTexts(items: Pick<DateRailItem, "date" | "parts" | "note">[]): string[] {
  return items.flatMap((it) => [it.date, ...it.parts.map((p) => p.text), ...(it.note ?? []).map((p) => p.text)]);
}

const toneCss = (t: RailTone | undefined, fallback: string) =>
  `color:var(${t === "soft" ? "--ink-soft" : t === "accent" ? "--accent" : t === "up" ? "--up" : t === "down" ? "--down" : fallback})`;

export function dateRail(ctx: Pick<SequenceCtx, "text">, o: DateRailOpts): DateRail {
  const big = o.size === "title";
  const fsMain = big ? "--fs-card-title" : "--fs-band";
  const fsNote = big ? "--fs-card-body" : "--fs-axis";
  const rowH = o.rowH ?? (big ? 86 : 70);
  const noteRowH = o.noteRowH ?? (big ? 140 : 112);
  const dateW = o.dateW ?? 150;
  const mark = 18;
  const textX = o.x + mark + 26;
  const el = htmlEl("div", "position:absolute;left:0;top:0;width:0;height:0", "fs-rail");
  const tl = tl0();
  gsap.set(el, { autoAlpha: 1 });

  // Row geometry: each row's first line is centred on yc (the marker's centre).
  const boxes: Box[] = [];
  let y = o.y;
  for (const it of o.items) {
    const h = it.note?.length ? noteRowH : rowH;
    boxes.push({ x: o.x, y, w: o.w, h });
    y += h;
  }
  const height = y - o.y;
  const lineH = big ? 72 : 56; // first line box (the main size at --lh-th)
  const yc = (i: number) => boxes[i]!.y + lineH / 2;

  // Rail: a thin rule through every marker centre, grown downward when the first row lands.
  const first = Math.min(...o.items.map((it) => it.at));
  const railTop = yc(0), railBottom = yc(o.items.length - 1);
  const rail = htmlEl("div", `position:absolute;left:${n3(o.x + mark / 2 - 1)}px;top:${n3(railTop)}px;width:2px;height:${n3(railBottom - railTop)}px;`
    + "background:var(--rule);transform-origin:50% 0%", "fs-rail-line");
  el.append(rail);
  gsap.set(rail, { scaleY: 0 });
  tl.to(rail, { scaleY: 1, duration: 0.6, ease: EASE.move }, (o.railAt ?? first) - 0.15);

  o.items.forEach((it, i) => {
    const m = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(yc(i) - mark / 2)}px;width:${mark}px;height:${mark}px;`
      + `background:var(${it.hot ? "--accent" : "--ink"})`, "fs-rail-mark");
    const date = htmlEl("div", `position:absolute;left:${n3(textX)}px;top:${n3(boxes[i]!.y)}px;width:${n3(dateW)}px;white-space:nowrap;`
      + `color:var(--ink);font:var(--fw-display) var(${fsMain})/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)`, "fs-rail-date");
    ctx.text.th(date, it.date);
    const line = htmlEl("div", `position:absolute;left:${n3(textX + dateW)}px;top:${n3(boxes[i]!.y)}px;white-space:nowrap;`
      + `font:600 var(${fsMain})/var(--lh-th) var(--font-body)`, "fs-rail-text");
    el.append(m, date, line);

    gsap.set(m, { scale: 0, transformOrigin: "50% 50%" });
    tl.to(m, { scale: 1, duration: 0.35, ease: EASE.pop }, it.at);
    // Date: wiped in from the left (a clip channel, so the audit sees it as hidden until it starts).
    const clip = channel(0, (p) => { date.style.clipPath = `inset(-20% ${n3((1 - p) * 105)}% -20% -5%)`; });
    tl.to(clip, { v: 1, duration: BEAT.enter, ease: EASE.enter }, it.at + 0.05);

    const addParts = (host: HTMLElement, parts: DateRailPart[], fallback: string) => {
      parts.forEach((p, j) => {
        const s = htmlEl("span", `display:inline-block;${toneCss(p.tone, fallback)};${p.bold ? "font-weight:700;" : ""}`, "fs-rail-part");
        ctx.text.th(s, p.text);
        if (j > 0) host.append(" ");
        host.append(s);
        gsap.set(s, { autoAlpha: 0, x: -12 });
        tl.to(s, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, p.at);
      });
    };
    addParts(line, it.parts, "--ink");
    if (it.note?.length) {
      const note = htmlEl("div", `position:absolute;left:${n3(textX + dateW)}px;top:${n3(boxes[i]!.y + lineH - 2)}px;white-space:nowrap;`
        + `font:600 var(${fsNote})/var(--lh-th) var(--font-body)`, "fs-rail-note");
      el.append(note);
      addParts(note, it.note, "--ink-soft");
    }
  });

  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, height, rowBox: (i) => boxes[i]! };
}
