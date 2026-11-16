// S3 icons through the core asset pipeline (idempotent: cached + locked). One UI set per clip: Fluent UI System Icons.
//   bun project/finance-shorts/spikes/s3-look/tools/fetch-assets.ts
import { join } from "node:path";
import { addAssets } from "../../../../../core/src/assets/index.ts";

export const IDS = [
  "fluent:document-data-24-regular", // watch card illustration: the earnings report
  "fluent:calendar-clock-24-regular", // alternative (not used unless picked)
];

if (import.meta.main) {
  const r = await addAssets(join(import.meta.dir, ".."), IDS);
  console.log(`added ${r.added.length}: ${r.added.map((e) => e.id).join(", ") || "-"}; skipped ${r.skipped.length}`);
}
