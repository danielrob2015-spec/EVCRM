---
version: alpha
name: Energy Valves
description: >-
  The Energy Valves look for videos, end cards, social posts and web pages. A wholesale master
  distributor of oilfield valves that sells to resellers: plain-spoken, industrial, trustworthy.
  One strong brand blue (#004C89) taken from the EV oval logo, a deep navy field (#0e1a2c) for
  video, a brushed-steel light ground for print-style cards (the EV mouse pad), white type, and
  heavy geometric sans capitals (Montserrat 800-900). Colour on screen comes from photographs
  and charts; graphics stay blue, navy, white and steel.
# Format follows Google Stitch's DESIGN.md (as collected in VoltAgent/awesome-design-md):
# tokens in this front matter, rules in the body. Sources for every value are listed at the end.

colors:
  ev-blue: "#004C89"          # logo, wordmark, brand bars. THE brand colour.
  ev-blue-deep: "#0b2547"     # shadow side of the blue (studio tone 'brand')
  ev-blue-light: "#5f9be0"    # highlight of the blue; glows and chart accents only
  ev-blue-glow: "#2d5f9e"     # radial light behind the logo on the end card
  navy: "#0e1a2c"             # video field: opening card, chart cutaways, end card
  navy-ink: "#050d1a"         # deepest navy, vignette edges
  white: "#f5f5f2"            # type on navy and on pictures (warm white, not #fff)
  white-pure: "#ffffff"       # logo knock-out and QR quiet zone only
  steel: "#c9d1dc"            # brushed-steel ground (mouse pad / print end card)
  steel-dark: "#a0acb8"       # brushed-steel shadow
  steel-light: "#e0e4ed"      # brushed-steel highlight
  ink-blue: "#2e5777"         # small text on steel (contact lines, city list)
  charcoal: "#1c1c1e"         # caption tabs and letterbox around pictures (engine theme)
  ink: "#121213"              # dark type on bright pictures
  rule: "#3a3a3e"             # hairlines on dark
  mute: "#9a9a9f"             # secondary text on dark (source notes)
  signal: "#ff5a1f"           # one alert accent (a falling number, a warning). Rare.

typography:
  display:                    # THE big word or number on screen
    fontFamily: "Montserrat, 'Arial Black', sans-serif"
    fontWeight: 900
    fontSize: 240px           # big stat at 1080x1920
    letterSpacing: -0.02em
    textTransform: uppercase
  headline:
    fontFamily: "Montserrat, sans-serif"
    fontWeight: 800
    fontSize: 118px           # max; fitted to 80% of frame width
    lineHeight: 1.08
    textTransform: uppercase
  phone:
    fontFamily: "Montserrat, sans-serif"
    fontWeight: 900
    fontSize: 84px
    letterSpacing: 0.02em
  label:                      # tags, AI ILLUSTRATION label, name strap, source notes
    fontFamily: "'Inter Tight', 'Inter', sans-serif"
    fontWeight: 800
    fontSize: 26px
    letterSpacing: 0.2em
    textTransform: uppercase
  body:                       # web and documents
    fontFamily: "'Inter Tight', 'Inter', system-ui, sans-serif"
    fontWeight: 400
    fontSize: 18px
    lineHeight: 1.5
  slogan:                     # "Our Product is Valves. Our Business is Customer Service."
    fontFamily: "Montserrat, sans-serif"
    fontWeight: 800
    fontStyle: italic
  numerals: tabular           # prices, rig counts, dates line up

spacing:
  unit: 8px
  scale: [4, 8, 16, 24, 32, 48, 64, 96, 128]
  video-safe-top: 220px       # nothing above this (platform top bar); Evie's face clear of it
  video-safe-bottom: 1470px   # nothing below this (platform buttons, captions)
  video-side-margin: 80px

rounded:
  none: 0                     # video graphics: square corners
  card: 8px                   # web cards, the brand bar on the mouse pad
  pill: 999px                 # "SCAN ME" chip, web buttons

frame:
  video: 1080x1920            # vertical, 30 fps
  logo-corner: "small white logo, top right, whole video"
  logo-open-width: 720px
  logo-end-width: 520px

motion:
  beat: 0.2s                  # arrivals land on a 0.2 s grid, expo-out
  dissolve: 0.4s              # between scenes; never hard cuts
  end-fade: 0.9s              # Evie's outro into the end card
  camera: "slow eased push on stills; never snap or punch in"
---

## Overview

Energy Valves is a wholesale master distributor of oilfield valves (WKM, Wheatley, Grove, KF, NAVCO,
Tom Wheatley, SCV, Demco, Nutron, Galli & Cassina, Cameron T30) with distribution centers in
Shreveport LA, Stafford TX, Broussard LA and Carlsbad NM. It sells only to resellers. The look should
feel like a well-run supply yard: solid, clean, a little steel, no gimmicks. The brand voice ends every
video with **"Let us know how we can help."** The tagline is **"Our Product is Valves. Our Business is
Customer Service."**

Two grounds, one blue:
- **Navy video world.** Deep navy `#0e1a2c` with a soft blue glow behind the white logo. Used for the
  opening card, every full-screen chart and the video end card.
- **Brushed-steel print world.** Light brushed metal (`#c9d1dc` to `#e0e4ed`) between blue bands
  `#004C89`, as on the EV mouse pad. Used for the brands end card, flyers and light web pages.

## Colors

- **EV blue `#004C89`** is the logo and wordmark colour. Use it for brand bars, the logo on light
  grounds, links and primary buttons on the web. Never tint it purple or teal.
- **Navy `#0e1a2c`** is the video field. Chart cutaways set `backdrop: '#0e1a2c'` so no charcoal border
  shows around them.
- **White `#f5f5f2`** carries all type on navy and on pictures. The white logo
  (`assets/ev-fixed/brand/ev-logo-white.png`) goes only on navy or dark pictures; the blue logo
  (`ev-logo.png`) goes on white or steel.
- **Steel** tones are a ground, never type.
- Charts: series in EV blue, light blue and white on navy. Up = white or light blue, down =
  `signal` orange only when the drop is the story. Gas and oil are told apart by label, not by
  red/green.
- Brand logos on the brands card keep their own colours (WKM blue, KF orange, Demco green, Cameron
  red). They are the only other colours allowed on a brand graphic.

## Typography

- **Montserrat** 800-900 capitals for the one big word or number on screen, the show title, the phone
  number. One idea per screen, as large as fits inside the safe zone.
- **Inter Tight** 800, wide tracking (0.2em), small capitals for labels: `AI ILLUSTRATION`,
  `EVIE · ENERGY VALVES`, source notes (`EIA · WEEK TO DEC 4`, `BAKER HUGHES · DEC 11`).
- The EV wordmark itself is a wide geometric sans in capitals; never retype it, use the logo file.
- Numbers keep digits on screen (for example `$xx.xx` with two decimals, `1,234` with a comma); prices show the dollar sign and two decimals.
- On the web, Inter Tight (or Inter) for body text at 16-18 px; Montserrat only for headings.

## Layout

- Video is 1080x1920. Keep every word between **y 220 and y 1470**, at least 80 px from the sides.
- Big stats sit at y 640 so the source tab clears the picture title above it.
- The small white corner logo stays top right through the whole video.
- Web: an 8 px spacing grid, generous whitespace, a single column on phones. Most readers are on a
  phone in a truck or a yard: big tap targets (48 px), high contrast, phone number tappable.

## Elevation & Depth

Flat. Depth comes from light (a radial glow behind the logo, a soft lift shadow under white type on
bright pictures), never from stacked cards or visible drop shadows on graphics.

## Shapes

Square corners on video graphics. On print/web cards a small 8 px radius, as on the mouse pad's
"THE BRANDS YOU KNOW" bar. Pills only for small chips (SCAN ME) and buttons.

## Components

- **Opening card** (`text/brand-open`): white logo rises on navy with a light sweep, show title and
  date ("Week Ending MM/DD/YYYY" on the Weekly Market Recap), about 2.9 s.
- **Stat** (`overlays/stat`): one huge number, a label under it, one source note.
- **Chart cutaway** (d3 `bar-chart`, `big-number`, `percent-strips`, `ranking`): full-screen on navy.
- **Scene label** (`overlays/scene-label`): `AI ILLUSTRATION` on every AI picture.
- **Name strap** (`text/lower-third`): text and bar appear together, never an empty box.
- **End card**: the vertical mouse-pad card: blue bands top and bottom, brushed steel, EV logo and
  wordmark, contact block (energyvalves.com, sales@energyvalves.com, 855-908-6352), distribution
  centers, "THE BRANDS YOU KNOW" bar, the brand logos, a QR code with "SCAN ME", the tagline in white
  italic on the bottom band. Four seconds.
- **Captions**: a few words at a time on a charcoal tab; they step aside over Evie's face and charts.

## Do's and Don'ts

Do
- Use EV blue, navy, white and steel; let photographs and charts bring any other colour.
- Put one idea on screen at a time, large.
- Cite one source on every number.
- Label every AI picture.
- Keep it a resource: facts and help, not a sales pitch (the only ask is the closing line).

Don't
- No purple-blue gradients, neon, glow on type, chrome, script fonts (except partner logos).
- No music, no hard cuts, no punch-in zooms.
- No stock "AI" look: no glassy cards, no rounded icon tiles, no gradient text.
- Don't put the white logo on a light ground or the blue logo on navy.
- Don't retype the wordmark or recolour partner logos.

## Responsive Behavior

Video: fixed 1080x1920. Web: phone first (360-430 px), then tablet (768) and desktop (1280 max
content width). The phone number and email stay visible and tappable at every size.

## Sources

- Logo colour: sampled from the ev-video-pipeline repo's `assets/ev-fixed/brand/ev-logo.png` and `ev-logo-original.png` (#004888,
  within rounding of #004C89, the house value in `docs/STYLE_GUIDE.md`).
- Navy, layout, motion and video rules (ev-video-pipeline repo): `docs/STYLE_GUIDE.md`, `ev/notes/ev-video-house-rules.md`,
  `ev/weekly.py` (`NAVY`, safe zone, stat y 640, end fade).
- Fonts and dark tones: the ContentSkills `modern` theme kit (`library/themes/modern/kit.js`:
  Montserrat, Inter Tight; the `brand` tone and `navy` field added in `engine/contentskills.patch`).
- Steel and band colours, contact block, cities, brands, tagline: sampled from the vertical end card
  made from the EV mouse pad graphic (Dec 16, 2026).
- Not yet checked against energyvalves.com's own stylesheet (the site's fonts may differ); update
  this file if they do.
