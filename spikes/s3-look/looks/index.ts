// Look registry: the shared sequences pick the look named in beat params (`params: { look: a }` in video.yaml).
import type { SequenceCtx } from "../../../../../core/src/runtime/index.ts";
import { lookA } from "./a/theme.ts";
import { lookB } from "./b/theme.ts";
import { lookC } from "./c/theme.ts";
import type { Look } from "./types.ts";

export type { Look };
export const LOOKS: Record<Look["id"], Look> = { a: lookA, b: lookB, c: lookC };

export function lookOf(ctx: Pick<SequenceCtx, "beats">): Look {
  const id = ctx.beats[0]?.params.look;
  if (typeof id !== "string" || !(id in LOOKS)) throw new Error(`s3-look: beat params.look must be one of a|b|c, got ${JSON.stringify(id)}`);
  return LOOKS[id as Look["id"]];
}
