// Shot 3: the watch-point card (ledger c-q3fy27-period, c-earnings-date, c-earnings-thai-time, c-q3-rev-guide,
// c-consensus-rev-lseg). Illustration: one recoloured Fluent UI icon (the earnings report).
import { place, preroll } from "../../../../../core/src/kit/index.ts";
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";
import { asOfStamp, sourceChip, watchCard, watchCardTexts } from "../../../channel/kit/index.ts";
import reportIcon from "../assets/icons/fluent/document-data-24-regular.svg";
import { WATCH_ROWS, WATCH_SOURCE } from "../data.ts";
import { BASE_TEXTS, POS, STAMP_TEXT, setup } from "./common.ts";

export const texts = [...BASE_TEXTS, WATCH_SOURCE, ...watchCardTexts(WATCH_ROWS)];

export function mount(root: HTMLElement, ctx: SequenceCtx) {
  const { look, tl, c } = setup(root, ctx);
  const D = ctx.duration;
  const at = { what: 0.75, when: c("when"), why: c("what") - 0.6 };

  const stamp = asOfStamp(ctx, STAMP_TEXT, { ...POS.stamp, enter: { at: 0, kind: "fade" }, duration: D });
  const card = watchCard(ctx, {
    x: POS.stamp.x, y: look.card.y, w: POS.colWRail,
    rows: WATCH_ROWS.map((r) => ({ ...r, at: at[r.key] })),
    illustration: reportIcon,
    enter: { at: 0.3 },
    duration: D,
  });
  const chip = sourceChip(ctx, WATCH_SOURCE, { ...POS.chip, kind: "data", enter: { at: 1.1 }, duration: D });
  for (const p of [card, stamp, chip]) {
    root.append(p.el);
    place(tl, p, 0);
  }
  return preroll(tl);
}
