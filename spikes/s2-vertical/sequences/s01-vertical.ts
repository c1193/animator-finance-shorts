// S2 spike sequence: three text boxes placed against a safe area, so the check stills show where
// they land against the platform UI zones (safe-overlay.png).
//   - headline near the top safe edge (display face, --fs-title)
//   - source chip right-aligned to the right safe edge, just under the headline (rail-safe edge in proposed)
//   - label card under the chip (mid-frame), kept left of TikTok's right rail (x <= 780 below y = 840)
// Layout comes from beat b01's params.layout:
//   "stock"    : the core 9:16 tokens as they are (--safe-x 72, --safe-y 240, captions centred, max-w 920)
//   "proposed" : the union safe area from safe-zones.md (top 288, bottom 672, left 120, right 192, and
//                right 300 for y >= 840). SPIKE HACK: it overrides the core caption tokens on <html>
//                and shifts .caption with an !important rule (core sets left/right inline). P1 must do
//                this in core (tokens + captions layer), not from a sequence.
// Static layout, no camera move: everything is a pure function of time through tweens.
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";

const HEADLINE = "ทำไม Nvidia ตัวเดียวลากทั้งตลาดได้";
const CHIP = "ที่มา: Nvidia 10-Q (ตัวเลขทดสอบ)";
const LABEL_REV = "รายได้ 2 ไตรมาส 108,000 ล้านดอลลาร์";
const LABEL_MARGIN = "อัตรากำไรขั้นต้น 74%";

export const texts = [HEADLINE, CHIP, LABEL_REV, LABEL_MARGIN];

const W = 1080;
const LAYOUTS = {
  stock: { top: 240, left: 72, right: 72, railRight: 72, labelAlign: "center" },
  proposed: { top: 288, left: 120, right: 192, railRight: 300, labelAlign: "flex-start" },
} as const;

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const doc = root.ownerDocument;
  const which = ctx.beats[0]?.params.layout === "proposed" ? "proposed" : "stock";
  const L = LAYOUTS[which];

  if (which === "proposed") {
    // Caption: bottom edge at y = 1920 - 672, inside x 120..780 (the rail band), plate <= 660 wide.
    const rs = doc.documentElement.style;
    rs.setProperty("--safe-x", "120px");
    rs.setProperty("--safe-y", "672px");
    rs.setProperty("--caption-max-w", "660px");
    const style = doc.createElement("style");
    style.textContent = `.caption{left:${L.left}px !important;right:${L.railRight}px !important}`;
    doc.head.append(style);
  }

  const el = (css: string, parent: HTMLElement = root) => {
    const e = doc.createElement("div");
    e.style.cssText = css;
    parent.append(e);
    return e;
  };

  // One flow column from the top safe edge: headline, then the chip, then the label (CSS flow, no measuring),
  // so the label lands wherever the headline's real line count puts it.
  const colW = W - L.left - L.right;
  const col = el(`position:absolute;left:${L.left}px;top:${L.top}px;width:${colW}px;display:flex;flex-direction:column;gap:24px`);

  const headline = el("color:var(--ink);font-family:var(--font-display);font-size:var(--fs-title);font-weight:600;" +
    "line-height:var(--lh-th)", col);
  headline.dataset.s2 = "headline";
  ctx.text.th(headline, HEADLINE, { maxWidth: colW });

  // Proposed: under a 3-line headline the chip lands at y ~790-850, across y = 840, so it right-aligns to the
  // rail-safe edge x = 780 (first run aligned it to 888 and crossed TikTok's rail by 8 px: see REPORT).
  const chipInset = which === "proposed" ? L.railRight - L.right : 0;
  const chip = el(`align-self:flex-end;margin-right:${chipInset}px;max-width:${colW - chipInset}px;box-sizing:border-box;` +
    "padding:6px 22px;border-radius:var(--radius-chip);" +
    "border:var(--line-thin) solid var(--ink);background:var(--paper);color:var(--ink);font-family:var(--font-body);" +
    "font-size:var(--fs-chip);line-height:var(--lh-th);white-space:nowrap", col);
  chip.dataset.s2 = "chip";
  ctx.text.th(chip, CHIP);

  // Label card: stock centres it on the frame; proposed keeps it inside x 120..780 (it sits in the rail band).
  const labelW = W - L.left - L.railRight;
  const slot = el(`align-self:${L.labelAlign};display:grid;max-width:${which === "stock" ? colW : labelW}px`, col);
  const mkLabel = (text: string, key: string) => {
    const c = el("grid-area:1/1;box-sizing:border-box;padding:12px 28px;border-radius:var(--radius-card);" +
      "border:var(--line) solid var(--ink);background:var(--paper);color:var(--ink);font-family:var(--font-display);" +
      "font-size:var(--fs-label);font-weight:600;line-height:var(--lh-th)", slot);
    c.dataset.s2 = key;
    ctx.text.th(c, text, { maxWidth: (which === "stock" ? colW : labelW) - 62 });
    return c;
  };
  const labelRev = mkLabel(LABEL_REV, "label-rev");
  const labelMargin = mkLabel(LABEL_MARGIN, "label-margin");

  const tl = ctx.gsap.timeline({ paused: true });
  tl.to({}, { duration: ctx.duration }, 0);
  const c = (n: string) => {
    const v = ctx.cues[n];
    if (v === undefined) throw new Error(`missing cue ${n}`);
    return v;
  };
  const fade = (target: HTMLElement, at: number, to: number) =>
    tl.to(target, { opacity: to, duration: Math.min(0.3, ctx.duration - at), ease: "none" }, at);

  tl.set([headline, chip, labelRev, labelMargin], { opacity: 0 }, 0);
  fade(headline, 0, 1);
  fade(chip, c("chip"), 1);
  fade(labelRev, c("rev"), 1);
  fade(labelRev, c("margin"), 0);
  fade(labelMargin, c("margin"), 1);
  return tl;
}
