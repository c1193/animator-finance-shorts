// A look = channel tokens + small layout options. The shared sequences (../sequences/) read one of these and
// pass the options to the channel kit; no look forks a component.
import type { BarRenderer, ChannelLayout, ChannelTokens, FootageVariant } from "../../../channel/kit/index.ts";

export interface Look {
  id: "a" | "b" | "c";
  /** Token values (every CHANNEL_TOKENS key). */
  tokens: ChannelTokens;
  layout: ChannelLayout;
  /** Shot 1: footage framing + where the headline sits. */
  footage: {
    variant: FootageVariant;
    box: { x: number; y: number; w: number; h: number };
    push: { from: number; to: number };
    enter: "cut" | "wipe" | "drop";
    sill: boolean;
    headline: { y: number; w: number; plate: "surface" | "none" };
  };
  /** As-of stamp entrance. */
  stamp: "stamp" | "fade";
  /** Shot 2: chart top (title sits above it), mute strength, optional mark renderer (3D in look C). */
  chart: { titleY: number; y: number; mute: number; renderer?: BarRenderer; marker: boolean; valueGap: number };
  /** Shot 3: card top (the tab sits above it). */
  card: { y: number };
}
