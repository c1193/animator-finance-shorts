// nameCard(): who someone is, in type only (no portrait slot: use it when the register has no image of the person).
//   A --surface card with an --accent rule on the left: the name in the display face, a hairline, then the role.
// peopleCard(): a group of people and what they did (e.g. three committee chairs and their request).
//   A --surface card: a title line, one row per name (one of them can light up in --accent on its cue), a rule,
//   then action lines that land on their own cues.
// Both take every `at` as a sequence time and never measure the DOM; heights follow the type tokens.
import { BEAT, EASE, channel, gsap, htmlEl, mixVar, n3, padTo, preroll, tl0, type Part } from "../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../core/src/runtime/index.ts";

export interface NameCardOpts {
  /** Top-left corner and width (world px). */
  x: number;
  y: number;
  w: number;
  /** Card lands; the role follows `roleAt` (default at + 0.35). */
  at: number;
  roleAt?: number;
  exit?: { at: number };
  duration?: number;
}

export function nameCard(ctx: Pick<SequenceCtx, "text">, name: string, role: string, o: NameCardOpts): Part<HTMLDivElement> {
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px`, "fs-namecard");
  const card = htmlEl("div", "position:relative;background:var(--surface);color:var(--on-surface);border-radius:var(--radius-card);"
    + "border-left:calc(var(--line-accent) * 2) solid var(--accent);box-shadow:var(--shadow-hard);padding:22px 34px 26px 32px", "fs-namecard-card");
  const nm = htmlEl("div", "white-space:nowrap;font:var(--fw-display) var(--fs-headline)/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-namecard-name");
  ctx.text.th(nm, name);
  const rule = htmlEl("div", "height:var(--line-thin);background:var(--rule);margin:6px 0 10px", "fs-namecard-rule");
  const rl = htmlEl("div", "font:600 var(--fs-card-title)/var(--lh-th) var(--font-body);color:var(--on-surface)", "fs-namecard-role");
  ctx.text.th(rl, role, { maxWidth: o.w - 70 });
  card.append(nm, rule, rl);
  el.append(card);

  const tl = tl0();
  gsap.set(card, { autoAlpha: 0, y: 36 });
  tl.to(card, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.at);
  tl.to(card, { y: 0, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.at);
  const clip = channel(0, (p) => { nm.style.clipPath = `inset(-20% ${n3((1 - p) * 105)}% -20% -5%)`; });
  tl.to(clip, { v: 1, duration: BEAT.enter + 0.15, ease: EASE.enter }, o.at + 0.1);
  gsap.set(rule, { scaleX: 0, transformOrigin: "0% 50%" });
  tl.to(rule, { scaleX: 1, duration: BEAT.enter, ease: EASE.enter }, o.at + 0.2);
  const ra = o.roleAt ?? o.at + 0.35;
  gsap.set(rl, { autoAlpha: 0, y: 12 });
  tl.to(rl, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, ra);
  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl };
}

export interface PeopleCardLine { text: string; at: number }

export interface PeopleCardOpts {
  x: number;
  y: number;
  w: number;
  /** Card + title land. Names stagger in from `namesAt` (default at + 0.3). */
  at: number;
  namesAt?: number;
  /** Lights one name in --accent (bold) at `at`. */
  highlight?: { index: number; at: number };
  lines?: PeopleCardLine[];
  exit?: { at: number };
  duration?: number;
}

export interface PeopleCard extends Part<HTMLDivElement> {
  names: HTMLDivElement[];
}

/** Every string the card renders: spread into the sequence's texts. */
export function peopleCardTexts(title: string, names: string[], lines: Pick<PeopleCardLine, "text">[] = []): string[] {
  return [title, ...names, ...lines.map((l) => l.text)];
}

export function peopleCard(ctx: Pick<SequenceCtx, "text">, title: string, names: string[], o: PeopleCardOpts): PeopleCard {
  const inner = o.w - 2 * 30;
  const el = htmlEl("div", `position:absolute;left:${n3(o.x)}px;top:${n3(o.y)}px;width:${n3(o.w)}px`, "fs-people");
  const card = htmlEl("div", "position:relative;background:var(--surface);color:var(--on-surface);border-radius:var(--radius-card);"
    + "border-top:var(--line-accent) solid var(--ink);box-shadow:var(--shadow-hard);padding:16px 30px 20px", "fs-people-card");
  const ttl = htmlEl("div", "font:var(--fw-display) var(--fs-band)/var(--lh-th) var(--font-display);font-stretch:var(--fstretch-display)", "fs-people-title");
  ctx.text.th(ttl, title, { maxWidth: inner });
  card.append(ttl);
  const list = htmlEl("div", "padding:6px 0 10px", "fs-people-names");
  const rows = names.map((n) => {
    const r = htmlEl("div", "display:flex;align-items:center;gap:16px;white-space:nowrap;font:600 var(--fs-card-body)/var(--lh-th) var(--font-body)", "fs-people-name");
    const dot = htmlEl("span", "display:inline-block;flex:none;width:12px;height:12px;background:var(--on-surface-soft)", "fs-people-dot");
    const t = htmlEl("span", "", "fs-people-name-text");
    ctx.text.th(t, n);
    r.append(dot, t);
    list.append(r);
    return { r, dot, t };
  });
  card.append(list);
  const lineEls = (o.lines ?? []).map((l, i) => {
    const d = htmlEl("div", `${i === 0 ? "border-top:var(--line-thin) solid var(--rule);padding-top:10px;" : ""}`
      + "font:700 var(--fs-card-body)/var(--lh-th) var(--font-body);color:var(--on-surface)", "fs-people-line");
    ctx.text.th(d, l.text, { maxWidth: inner });
    card.append(d);
    return d;
  });
  el.append(card);

  const tl = tl0();
  gsap.set(el, { autoAlpha: 1 });
  gsap.set(card, { autoAlpha: 0, y: 40 });
  tl.to(card, { autoAlpha: 1, duration: 0.15, ease: "none" }, o.at);
  tl.to(card, { y: 0, duration: BEAT.enter + 0.1, ease: EASE.enter }, o.at);
  const na = o.namesAt ?? o.at + 0.3;
  rows.forEach(({ r }, i) => {
    gsap.set(r, { autoAlpha: 0, x: -16 });
    tl.to(r, { autoAlpha: 1, x: 0, duration: BEAT.enter, ease: EASE.enter }, na + i * 0.14);
  });
  if (o.highlight) {
    const h = rows[o.highlight.index];
    if (!h) throw new Error(`peopleCard: no name ${o.highlight.index}`);
    // Colour through a tweened mix channel (GSAP cannot interpolate var() colours); the state is a pure function of t.
    const mix = channel(0, (p) => {
      h.t.style.color = mixVar("--on-surface", "--accent", p);
      h.t.style.fontWeight = p > 0.5 ? "700" : "";
      h.dot.style.background = mixVar("--on-surface-soft", "--accent", p);
    });
    tl.to(mix, { v: 1, duration: 0.3, ease: "power1.out" }, o.highlight.at);
    gsap.set(h.dot, { scale: 1 });
    tl.to(h.dot, { scale: 1.5, duration: 0.35, ease: EASE.pop }, o.highlight.at);
  }
  (o.lines ?? []).forEach((l, i) => {
    gsap.set(lineEls[i]!, { autoAlpha: 0, y: 12 });
    tl.to(lineEls[i]!, { autoAlpha: 1, y: 0, duration: BEAT.enter, ease: EASE.enter }, l.at);
  });
  if (o.exit) tl.to(el, { autoAlpha: 0, duration: BEAT.exit, ease: EASE.exit }, o.exit.at);
  padTo(tl, o.duration ?? 0);
  preroll(tl);
  return { el, tl, names: rows.map((x) => x.r) };
}
