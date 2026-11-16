# Organic 9:16 safe area and caption conventions (research, 2026-11-16)

Shin asked for online references instead of a phone test, because phones differ and he can't post yet. A research subagent collected these, and the controller condensed its report. The safe area the overnight run used (R1) is exactly the union of the three platforms' **ads** specs:
- top 288, bottom 672 and right 192 come from the YouTube vertical-ads SVG; Meta's ads specs give the same 35% bottom
- left 120 and a 300-px rail from y 840 come from TikTok's In-Feed **ads** template

None of the three platforms publishes **organic** pixel numbers. That was searched on the official domains with domain filters.

## Recommended organic union (adopted provisionally: RULINGS R19)

**Rule:** at least two independent organic sources (labelled organic or measured) must agree within about 30–50 px. Take the larger value of the agreeing pair, then the maximum across platforms.

| inset | ads (old) | **organic (new)** | agreeing sources | confidence |
|---|---|---|---|---|
| top | 288 | **240** | YouTube: Krumzi 240, YouTube blog image ~230. TikTok: Krumzi 240, Revid 220, TikTok's own template 240. Instagram: Krumzi 220, aiCarousels 211 | medium-high |
| bottom | 672 | **480** | TikTok sets the limit: Revid 480, aiCarousels 422 (Krumzi 380). YouTube: Krumzi 320, blog image 275–315. Instagram: Krumzi 320, Meta image 220–240. Dissents (discounted as old): AdMake YouTube 576 (from before the Jun 2026 redesign), RightBlogger 527 (2023) | medium |
| left | 120 | **70** | Krumzi 65–70 on all three, aiCarousels 65, Revid 60, Meta 6% = 65 | medium-high |
| right, above the column | 192 | **70** | Krumzi 65–70, YouTube and Meta product images, Meta's symmetric 6%. Dissent: five sources draw a full-height right strip of 120–184 | medium-low (TikTok) |
| button column | 300 wide | **230 wide (x ≥ 850)** | YouTube: Krumzi 230, blog image 150–200. TikTok: Krumzi 200. Instagram: Krumzi 200 | medium |
| column start | y 840 | **y 840 (kept)** | TikTok's own template. Krumzi alone has TikTok's avatar at y 780. YouTube and Instagram columns start lower | medium-low |

**Result:** text box x 70–1010 × y 240–1440, excluding x ≥ 850 for y ≥ 840. The vertical text band is 1200 px, up from 960.

**Full-bleed imagery is fine.** Every official spec restricts only key elements:
- Google: logos, products and supers
- Meta: "free from text, logos, or other important creative elements"
- YouTube's organic help says only that edges "might be partially hidden on some devices"

Keep faces, chart labels, numbers and logos inside the box.

## Caption conventions (phrase chunks, not karaoke)

- **Position:** centred, at about y 1000–1440 (Revid), or at 55–60% of the height (CapCut settings guide). The frame-centred maximum width is **620 px** (x 230–850) below the column top.
- **Size:** 60–75 px is standard for short phrases at 1080 wide; 48–55 is the minimum (Blitzcut).
- **Chunk:** one line preferred; 3–7 words (Blitzcut) or 3–6 words per line (VideoWizard). Each caption is on screen for at least about 1 s (Opus), and changes every 1.5–2 s at most (VideoWizard).
- **Style:** white text on a translucent dark plate (CapCut, Opus, the platforms' auto-captions), or white with an outline or shadow. A heavy stroke fills in the loops of Thai letters, so use a plate for Thai.
- **Thai** (Netflix Thai guide, 2025-10-17): about 35 base characters per line, with tone marks and above/below vowels not counted. One line preferred, 2 lines maximum, up to 17 characters per second. Never break inside a word.
- **Our pick (R21):**
  - one line, `maxGraphemes` about 16 (Intl grapheme clusters ≈ Netflix base characters)
  - `fontPx` 68, frame-centred
  - plate bottom on the safe bottom (y 1440)
  - The chunk length gets measured on the real font before the full build.

## Sources (as given by the research agent)
- **Official:**
  - support.google.com/google-ads/answer/9128498 (ads)
  - support.google.com/youtube/answer/16215842 (organic, qualitative)
  - blog.youtube "youtube-shorts-experience-updates-features" (Jun 2026 product video)
  - ads.tiktok.com/help/article/tiktok-auction-in-feed-ads (ads template zip)
  - facebook.com/business/ads-guide/update/video/instagram-reels (ads)
  - about.fb.com/news/2025/08/new-instagram-features/ (product image)
- **Independent:**
  - krumzi.com/tools/safe-zone-checker
  - revid.ai/tiktok-safe-zone
  - aicarousels.com free safe-zone checkers
  - admakeai.com/blog/vertical-video-dimensions-2026
  - rightblogger.com/blog/tiktok-safe-zone-template
  - blitzcutai.com/blog/best-caption-placement-short-form-video
  - postplanify.com
  - socialync.io/tools/safe-zones
  - hopperhq.com/blog/instagram-reel-size
- **Captions:**
  - blitzcutai.com/blog/best-caption-size-tiktok-2026
  - videowizardtools.com/capcut-captions-for-tiktok-settings
  - capcut.com/create/vertical-video-subtitles-placement-tips
  - opus.pro/blog/video-caption-design-placement
  - submagic.co/blog/how-to-make-alex-hormozi-captions
  - partnerhelp.netflixstudios.com/hc/en-us/articles/220448308 (Thai)
  - w3.org/TR/thai-lreq
