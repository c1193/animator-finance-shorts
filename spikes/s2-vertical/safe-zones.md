# S2: 9:16 platform UI zones (live sources)

Access date for every source: **2026-11-16**, fetched between 02:49 and 03:00 +07:00 (Asia/Bangkok).
Frame: 1080×1920. "Zone" means platform UI may cover it. "Safe" means the rect left inside the zones.

**Read this first.** All three official figures are **ads** specs (TikTok Ads Manager, Meta Ads Guide, Google Ads Help). None of the three platforms publishes an official UI-zone figure for **organic** posts that I could find; searches turned up only third-party blogs and checker tools. The channel posts organically, so using the ad figures is a proxy (official for ads, **unverified for organic**). Organic UI (an expanded long caption, the music line, the Shorts title and channel row) may differ from the ad UI in either direction. Check on a real phone with a test upload before the first publish.

No unofficial figure is used anywhere in the union below.

## TikTok (In-Feed ads)

- **Page:** https://ads.tiktok.com/help/article/tiktok-auction-in-feed-ads?lang=en (title "TikTok Auction In-Feed Ads | TikTok Ads Manager").
- **Exact quotes**, verified in the raw HTML:
  - "The safe zone size is determined by the dimension (vertical, horizontal, or square), ad caption length, and any additional formats used. Downloadable safe zone files are available below."
  - "Note: There might be slight differences between the preview and the live version since the ad preview is not specific to a device."
  - "Note: All regions, except the Arabic region, should download the standard safe zone file. If using anchors in the video ads, please download the safe zone files with the anchor."
- **Page text gives no numbers.** The figures come from the linked template file "In-Feed-Standard Version LTR.zip": https://lf-tt4b.tiktokcdn.com/obj/i18nblog/tt4b_cms/en-US/5jqet0ab9qci-10e7f5Vig4uhAscNP8XPB0.zip
  - It contains `In-Feed/Feed.png` (2880×5120 RGBA). The image draws a 720×1280 design frame at 4× scale.
- **Labels printed on the template:** frame "720px" × "1280px", top band "160", bottom band "440", right button column "120" wide and "720" tall (measured up from the bottom edge), side bands "80" each (blue).
- **My pixel measurement of the PNG** (2880 px wide; divide by 4) matches every label:
  - top red rows 0–639 → 160
  - bottom red rows 3360–5119 → 440
  - right column x 2080–2559 → 120, rows 2240–5119 → 720
  - blue side bands x 0–319 and 2560–2879 → 80
- **The blue side bands have no legend** in the file. I treat them as zone (conservative). The anchor template below draws the same margin (60 of 540 = 11.1 %, the same as 80 of 720) as unsafe, which corroborates this.
- **At 1080×1920 (×1.5):**

| zone | rect (x0,y0)–(x1,y1) | inset |
|---|---|---|
| top | (0,0)–(1080,240) | top 240 |
| bottom | (0,1260)–(1080,1920) | bottom 660 |
| left | (0,0)–(120,1920) | left 120 |
| right | (960,0)–(1080,1920) | right 120 |
| right button rail | (780,840)–(1080,1920) | **right 300 for y ≥ 840** |

  TikTok safe area: x 120–960, y 240–1260, minus the rail notch (x > 780 for y ≥ 840).

- **Variant not used in the union: anchors.**
  - Source: "In-Feed with Anchor-Standard LTR.zip", https://lf-tt4b.tiktokcdn.com/obj/i18nblog/tt4b_cms/en-US/5jqet0ab9qci-2ECwVwzIZXPqszI99UlWm3.zip
  - Its `In-feed safezone Instruction.txt`, exact: "The 4 versions of in-feed safe zone show how safe zone varied when clients provide different lines of copy. From one line to 4 lines."
  - The vertical templates (`1. Vertical Feed- 540x960/feed_1..4.png`) label a 540×960 frame:
    - top 126, sides 60
    - right rail 120 from the right edge, over the lower 780
    - bottom **406 / 439 / 473 / 507** for 1 / 2 / 3 / 4 lines of copy
  - ×2 at 1080: top 252, sides 120, rail right 240 from y 360, bottom **812 / 878 / 946 / 1014**.
  - Anchors are an ads feature, so this variant's **bottom** figures are left out of the union.
  - **Open disagreement: the button rail.** The anchor file's rail does not depend on the anchor, and it disagrees with the standard file.
    - Anchor file: right 240 from y = 360.
    - Standard file: right 300 from y = 840.
    - The anchor templates show an older-looking app UI ("Following | For You" header, 750×1334 phone canvas), so I take the standard file, which the page tells everyone to download, as current. That is a judgement, not verified.
    - The conservative reading would also cap text at x ≤ 840 for y 360–840, which cuts into the headline band (proposed right edge 888). It does show that **the bottom zone grows about 33–34 px at 540 (about 67 px at 1080) per extra line of post caption**.
  - The standard template does not say which caption length its 440 assumes. The bottom figure is therefore unverified for long organic captions.

## Instagram Reels (Meta Ads Guide)

- **Page:** https://www.facebook.com/business/ads-guide/update/video/instagram-reels?locale=en_US (title "Awareness Video Ad Specs on Instagram Reels | Facebook Ads Guide").
- **Quote, en_US:** "Consider leaving at least 14% of the top, 35% of the bottom, and 6% on each side of your asset free from text, logos, or other important creative elements." Then: "This will help ensure that key parts of your design are not cropped, covered by the profile icon or call-to-action or placed too close to the edges of devices with screens taller than a 9:16 aspect ratio." Also: "Resolution: 1440 x 2560 pixels", "Ratio: 9:16".
- **Same page, Thai locale** (fetched without `locale`): "คุณควรเว้นพื้นที่ 14% จากด้านบน 35% จากด้านล่าง และ 6% จากด้านข้างทั้งสองด้านของสินทรัพย์ของคุณ" … "ไม่ให้มีข้อความ โลโก้ หรือองค์ประกอบชิ้นงานโฆษณาที่สำคัญอื่นๆ"
- **Verification caveat:** these quotes are **model-extracted (WebFetch)**, joined from fragments, and not byte-verified. A plain `curl` of the page returned Meta's error page ("Sorry, something went wrong"). The two locales agree on 14 / 35 / 6.
- **Related help page:** https://www.facebook.com/business/help/980593475366490, "About text overlays and the safe zone for ads in Stories and Reels | Meta Business Help Center". Only its title came back; the body could not be read.
- **At 1080×1920** (percentages of the frame, rounded outward):

| zone | rect | inset |
|---|---|---|
| top 14 % | (0,0)–(1080,269) | top 269 (268.8) |
| bottom 35 % | (0,1248)–(1080,1920) | bottom 672 |
| sides 6 % | (0,0)–(65,1920), (1015,0)–(1080,1920) | left 65, right 65 (64.8) |

  Reels safe area: x 65–1015, y 269–1248. Meta gives no right-rail figure; the like/comment buttons are covered only by the 6 % side and the 35 % bottom.

## YouTube Shorts (Google Ads, vertical video ads)

- **Page:** https://support.google.com/google-ads/answer/9128498?hl=en (title "Use square and vertical video to engage mobile customers - Google Ads Help").
- **Exact quotes**, verified in the raw HTML:
  - "Overlays, call-to-actions, and buttons may appear in different places depending on the format, campaign type, and screen."
  - "Use this image as a reference to ensure important elements like your logo, product, supers, and others are within the red safe area to avoid risk of elements being covered within certain inventory."
- **The figure is in the image.** https://storage.googleapis.com/support-kms-prod/jbb4hOyc2nGdunbKddqpFAEQpHOQvy582jIR is an SVG with alt text "Vertical video ad with pixel measurements around a red rectangle marked 'Safe Zone'. Resolution 1080x1920."
  - Its text labels, read from the SVG source: "YouTube | Vertical Video Ads", "Safe Zone", "Dimensions in pixels", "Resolution 1080x1920", "288", "672", "192", "48".
  - I rendered the SVG to confirm which label belongs to which side: **top 288, bottom 672, left 48, right 192**.
- **Shorts ads guide:** https://support.google.com/google-ads/answer/16041697 ("Your guide to YouTube Shorts ads") gives no safe-zone figure. It says (model-extracted): "The RHS panel includes like, dislike, comment, and share buttons."
- **At 1080×1920:**

| zone | rect | inset |
|---|---|---|
| top | (0,0)–(1080,288) | top 288 |
| bottom | (0,1248)–(1080,1920) | bottom 672 |
| left | (0,0)–(48,1920) | left 48 |
| right | (888,0)–(1080,1920) | right 192 |

  Shorts safe area: x 48–888, y 288–1248 (840×960). This figure is for vertical video **ads** on YouTube, not organic Shorts.

## Union (what every platform leaves clear)

| edge | inset (px at 1080×1920) | set by |
|---|---|---|
| top | **288** | YouTube (TikTok 240, Reels 269) |
| bottom | **672** | YouTube and Reels (TikTok 660) |
| left | **120** | TikTok (Reels 65, YouTube 48) |
| right | **192** | YouTube (TikTok 120, Reels 65) |
| right, for y ≥ 840 | **300** | TikTok button rail (180 wide, inside the 120 side band) |

- The union safe area is an L-shape: polygon (120,288) (888,288) (888,840) (780,840) (780,1248) (120,1248).
  - Above y = 840 it is 768 wide (x 120–888).
  - From y = 840 down to the bottom inset (y = 1248) it is 660 wide (x 120–780). Its centre is x = 450, not 540.
  - Height 960 (y 288–1248).
- These figures are drawn in `safe-overlay.png` and checked numerically in `tools/measure.ts` (`ZONES`).
