// The channel look (provisional G-S pick, RULINGS R12): S3 look B "print", promoted from
// spikes/s3-look/looks/b/theme.ts. Sound is package 3 (channel/sound/, R13), not B's spike pairing.
import type { BarRenderer, ChannelLayout, ChannelTokens, FootageVariant } from "./kit/index.ts";

export interface ChannelLook {
  /** Token values (every CHANNEL_TOKENS key). */
  tokens: ChannelTokens;
  layout: ChannelLayout;
  /** Footage framing + where a headline over it sits. */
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

export const channelLook: ChannelLook = {
  tokens: {
    "--ground": "#e7e9e4",
    "--surface": "#ffffff",
    "--ink": "#111317",
    "--ink-soft": "#4f555d",
    "--on-surface": "#111317",
    "--on-surface-soft": "#59606a",
    "--rule": "#b9beb6",
    "--accent": "#2a3bd6",
    "--on-accent": "#ffffff",
    "--up": "#0b8577",
    "--down": "#c81e5b",
    "--ok": "#5a8a17",
    "--bad": "#d9661a",
    "--marker": "#2a3bd6",
    "--frame": "#ffffff",
    "--footage-tint": "#11131700",
    "--credit-plate": "#111317b8",
    "--on-credit-plate": "#ffffff",
    "--font-display": '"Anuphan", "Noto Sans Thai", sans-serif',
    "--font-body": '"IBM Plex Sans Thai", "Noto Sans Thai", sans-serif',
    "--font-num": '"Anuphan", "Noto Sans Thai", sans-serif',
    "--fw-display": "700",
    "--fstretch-display": "100%",
    "--fs-headline": "78px",
    "--fs-value": "32px",
    "--fs-axis": "28px",
    "--fs-card-title": "44px",
    "--fs-band": "34px",
    "--fs-card-key": "24px",
    "--fs-card-body": "34px",
    "--fs-chip": "24px",
    "--fs-stamp": "24px",
    "--radius-plate": "0px",
    "--radius-card": "0px",
    "--radius-frame": "0px",
    "--radius-bar": "0px",
    "--line": "3px",
    "--line-thin": "2px",
    "--line-frame": "0px",
    "--line-accent": "5px",
    "--frame-pad": "18px",
    "--frame-rotate": "-1.6deg",
    "--stamp-rotate": "-2.5deg",
    "--stamp-bg": "#e7e9e4",
    "--stamp-ink": "#111317",
    "--stamp-line": "#111317",
    "--shadow-hard": "10px 12px 0 0 #1113171f",
    "--caption-plate": "#111317",
    "--caption-ink": "#ffffff",
    "--caption-radius": "0px",
  },
  layout: { captionWeight: 400 },
  // Positions below follow the R19 zones (kit/tokens.ts ZONE): TOP y 240..420, STAGE y 440..1290.
  footage: {
    variant: "print",
    box: { x: 76, y: 452, w: 928, h: 820 },
    push: { from: 1, to: 1.04 },
    enter: "drop",
    sill: false,
    headline: { y: 1000, w: 780, plate: "surface" },
  },
  stamp: "stamp",
  chart: { titleY: 250, y: 452, mute: 0.55, marker: true, valueGap: 12 },
  card: { y: 500 },
};
