// Finance-shorts channel kit (spike S3 -> P1 candidate for core). Token-driven signature components:
// every colour, font, radius and line weight is a CSS custom property (tokens.ts). A look = a token map + layout
// options; it never forks a component. Every component returns { el, tl } with a PAUSED timeline whose `at`
// options are SEQUENCE times: append el, then place(tl, part, 0).
export * from "./tokens.ts";
export * from "./text.ts";
export * from "./footage.ts";
export * from "./source-chip.ts";
export * from "./as-of.ts";
export * from "./headline.ts";
export * from "./bar-chart.ts";
export * from "./watch-card.ts";
export * from "./marker.ts";
export * from "./date-rail.ts";
export * from "./name-card.ts";
export * from "./week-strip.ts";
export * from "./end-card.ts";
export * from "./quote-card.ts";
// kit v2 (storyboard-v2, R19 zones)
export * from "./big-figure.ts";
export * from "./date-track.ts";
export * from "./photo-print.ts";
export * from "./logo-chip.ts";
export * from "./news-card.ts";
export * from "./sticker.ts";
export * from "./price-pair.ts";
