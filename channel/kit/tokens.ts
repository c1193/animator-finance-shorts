// Channel kit tokens + page plumbing (finance shorts, 9:16).
// Every kit component reads ONLY these CSS custom properties (plus core tokens.css). A look is a token map
// (look.ts) applied with applyChannel(); it never forks a component.
// The safe area is core's (core/src/runtime/safe-area.ts = the --safe-* tokens, RULINGS R19): the channel never
// redefines it. Captions are placed by video.yaml meta.captions (core captions-layer.ts), never by the channel.
import { theme } from "../../../../core/src/kit/index.ts";
import { SAFE_AREA } from "../../../../core/src/runtime/safe-area.ts";

const S = SAFE_AREA["9:16"];

/** The 9:16 frame. */
export const FRAME = { w: 1080, h: 1920 } as const;

/**
 * Core's 9:16 safe area as frame coordinates (R19, organic): text and key information stay in x 70..1010 for
 * y 240..840, then x 70..850 for y 840..1440 (x >= 850 is the platforms' button column). Photos, footage, card
 * grounds and the page ground may bleed past it. In a sequence prefer ctx.safe; this is the same numbers, for
 * module-level layout constants.
 */
export const SAFE = {
  top: S.top, //                     240
  left: S.left, //                   70
  right: FRAME.w - S.right, //       1010: x limit above the button column
  railTop: S.railTop, //             840: the button column starts here
  railRight: FRAME.w - S.railRight, // 850: x limit from railTop down
  bottom: FRAME.h - S.bottom, //     1440: the caption plate's bottom edge (meta.captions.bottomPx 480)
} as const;

/** The caption plate (meta.captions: fontPx 68, one line, frame-centred) is fontPx x --lh-th + 2 x --caption-pad-y tall. */
export const CAPTION = { fontPx: 68, top: SAFE.bottom - Math.ceil(68 * 1.65 + 2 * 10) } as const; // top 1308

/**
 * The 9:16 zones (storyboard-v2, R19). TOP holds one thing (the date rail, a section headline or the as-of stamp);
 * STAGE holds the hero content, big, filling the width; CAPTION holds the engine captions only.
 * Below SAFE.railTop, STAGE text ends at SAFE.railRight (850); above it, at SAFE.right (1010).
 */
export const ZONE = {
  top: { y: SAFE.top, bottom: 420 },
  stage: { y: 440, bottom: CAPTION.top - 18 }, // 440..1290
  caption: { y: CAPTION.top, bottom: SAFE.bottom },
} as const;

/**
 * The channel token set: name -> default. The defaults are neutral greys (no look), so a component renders
 * sanely before a look is applied. Colours are plain literals (the core audit reads tokens back raw).
 */
export const CHANNEL_TOKENS = {
  // ground and surfaces
  "--ground": "#d9dcdf", //          stage ground (core token, retuned per look)
  "--surface": "#ffffff", //         plates, cards, chips
  "--ink": "#15181c", //             text on --ground (core token)
  "--ink-soft": "#5b636e", //        secondary text on --ground (core token)
  "--on-surface": "#15181c", //      text on --surface
  "--on-surface-soft": "#5b636e", // secondary text on --surface
  "--rule": "#b9bfc6", //            zero lines, dividers, frame hairlines
  // meaning
  "--accent": "#3b5bdb", //          the ONE hot accent: hero series, watch-card tab
  "--on-accent": "#ffffff",
  "--up": "#138a8a", //              market up (never --ok)
  "--down": "#c2255c", //            market down (never --bad)
  "--ok": "#5c940d", //              status only (core token, retuned away from --up)
  "--bad": "#e8590c", //             status only (core token, retuned away from --down)
  "--marker": "#3b5bdb", //          hand annotation stroke
  // footage
  "--frame": "#ffffff", //           print-photo margin / window frame line colour
  "--footage-tint": "#00000000", //  flat overlay on footage (alpha in the literal)
  "--credit-plate": "#15181cb8", //  translucent plate under a footage credit (sourceChip media; alpha in the literal)
  "--on-credit-plate": "#ffffff", // text on --credit-plate
  // type
  "--font-display": '"Anuphan", "Noto Sans Thai", sans-serif',
  "--font-body": '"IBM Plex Sans Thai", "Noto Sans Thai", sans-serif',
  "--font-num": '"Anuphan", "Noto Sans Thai", sans-serif', // numbers: every bundled face has tabular digits
  "--fw-display": "700",
  "--fstretch-display": "100%", //   Noto Sans Thai width axis (62.5..100%); ignored by Anuphan/Plex
  "--fs-headline": "76px", //        S2: test 72..80 in 9:16
  "--fs-value": "30px", //           chart value labels
  "--fs-axis": "26px", //            chart series/group labels
  "--fs-card-title": "40px", //      card and chart titles
  "--fs-band": "34px", //            chart band labels (dates)
  "--fs-card-key": "24px",
  "--fs-card-body": "34px",
  "--fs-chip": "24px", //            source chip (core token)
  "--fs-stamp": "24px",
  // shape
  "--radius-plate": "4px", //        chips, stamps, plates
  "--radius-card": "6px", //         watch card (core token)
  "--radius-frame": "0px", //        footage window
  "--radius-bar": "3px", //          data end of a bar
  "--line": "3px", //                (core token)
  "--line-thin": "2px", //           (core token)
  "--line-frame": "0px", //          window frame stroke
  "--line-accent": "6px", //         accent bars/tabs
  "--frame-pad": "0px", //           print-photo paper margin
  "--frame-rotate": "0deg", //       print-photo tilt
  "--stamp-rotate": "0deg",
  "--stamp-bg": "#ffffff", //        as-of stamp plate (it often sits on footage)
  "--stamp-ink": "#15181c",
  "--stamp-line": "#5b636e",
  "--shadow-hard": "none", //        zero-blur offset shadow, or none
  // captions (core tokens)
  "--caption-plate": "#15181cd9",
  "--caption-ink": "#ffffff",
  "--caption-radius": "4px",
} as const satisfies Record<string, string>;

export type ChannelTokens = Record<keyof typeof CHANNEL_TOKENS, string>;

export interface ChannelLayout {
  /** Caption weight (body face). Position, size and width come from video.yaml meta.captions. */
  captionWeight?: 400 | 600;
}

const STYLE_ID = "fs-channel-style";

/**
 * Applies a look: every channel token on <html> (so captions and screen-space layers see it too) and the caption
 * weight. Idempotent: every sequence of the video calls it from mount. It never touches the --safe-* tokens or the
 * caption plate's position (core owns both).
 */
export function applyChannel(doc: Document, tokens: Partial<ChannelTokens>, layout: ChannelLayout = {}): void {
  const html = doc.documentElement;
  theme(html, { ...CHANNEL_TOKENS, ...tokens });
  html.style.setProperty("background", "var(--ground)");
  if (doc.getElementById(STYLE_ID)) return;
  const s = doc.createElement("style");
  s.id = STYLE_ID;
  s.textContent = `.caption{font-weight:${layout.captionWeight ?? 400}}`;
  doc.head.append(s);
}

/** A full-frame screen-space ground behind the world (static), in --ground. */
export function ground(root: HTMLElement, size: { w: number; h: number }): HTMLDivElement {
  const d = root.ownerDocument;
  const el = d.createElement("div");
  el.className = "fs-ground";
  el.style.cssText = `position:absolute;left:0;top:0;width:${size.w}px;height:${size.h}px;background:var(--ground);pointer-events:none`;
  const parent = root.parentElement;
  if (parent) parent.insertBefore(el, root);
  else root.prepend(el);
  return el;
}
