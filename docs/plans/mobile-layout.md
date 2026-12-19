# Plan: mobile layout (from `mockups/mobile.svg`)

**Status: DRAFT, awaiting approval.** No code written.

## Goal
Implement the mobile (base, `min-width`-first) layout of the one-page site as hand-written HTML + CSS, matching `mockups/mobile.svg`. Desktop comes later, when its mockup arrives.

## What the mockup shows
Artboard 1080 × 2821 px (treat 1080 px = 100% width, i.e. 2x of a ~390-540 px phone). Top to bottom:

1. **Hero** (~0-720 px tall, roughly 1:1 as per AGENTS.md): dark photo background (mixing desk, darkened ~70%), logo text "NIK NAK studio" (Righteous, white), tagline "Creative sound design for videogames" (outlined to paths in the mockup), then two justified paragraphs in Gotham (replaced Helvetica Light) ~36 px: *"We are Nik Nak Studio and we can build the whole audio system for your game, from idea to code."* and *"Our company will start working in January 2027."* (wording fixed)
2. **"What we do"**: grey (#DBDCDE) section. Heading on black label, Righteous, white.
3. **Three service blocks**, each: blue (#0080FF) Righteous speech-bubble title (white bubble with tail pointing at the illustration), a blue/orange line illustration, bold lead line + body text (Gotham Narrow Medium/Black, ~24 px, left aligned) on the right.
   - Quality Assurance: headphones/robot illustration.
   - Creative sound design: microphone + synth illustration (title split in two bubbles: "Creative" over the mic, "sound design" over the synth).
   - Implementation: TV + speaker illustration.
4. **Footer** (black): "Questions? Contact us at banana [orange cube icon] niknak.es" (Gotham Narrow Black, white).

Palette: blue `#0080FF`, orange `#FF5200`, grey `#DBDCDE`, black, white.

## Approach
- **Semantic structure**: `<header>` (hero) / `<main>` with `<section>` "What we do" containing three `<article>`s / `<footer>`. One `<h1>`, `<h2>` for "What we do", `<h3>` per service.
- **Layout in CSS**, fluid units (`rem`/`%`/`clamp`), not fixed pixels from the artboard. Each service block is a two-column grid (illustration left, text right); bubble title absolutely/grid-positioned over the illustration. The "Creative sound design" block needs a bespoke arrangement (two bubbles, two illustrations).
- **Speech bubbles**: pure CSS (background + `clip-path` or pseudo-element tail), text is real text, not an image.
- **Illustrations**: extract the vector paths from the mockup SVG into separate optimised SVG files in `src/images/` (inline SVG or `<img>`, decided per file; `<img>` preferred for cacheability). Note: the mockup contains them as vector paths, which is good. If they become Cavalry/Lottie animations later, the static SVG is the reduced-motion frame.
- **Hero**: per AGENTS.md "Hero video delivery" (1:1 container, `object-fit: cover`, poster/static WebP, reduced-motion handling). Text overlay with a dark gradient/scrim for contrast. The mockup's background is the still image; the video replaces it.
- **Footer contact**: plain text address (not a link), with the cube icon as an inline SVG standing in for "@".
- **Fonts**: Righteous, Gotham Narrow (Medium, Black), Gotham for the hero paragraphs (Helvetica dropped). Self-hosted WOFF2 subsets, `font-display: swap`, preload the 1-2 critical ones.
- **No JS** needed for this layout beyond the hero inline script already planned.

## Files affected
`src/index.html`, `src/css/style.css` (inline critical CSS is an option given the load-time priority), `src/images/*.svg` (illustrations, icon), `src/images/hero*.webp`, `src/fonts/*.woff2`, `src/llms.txt` (content from the mockup), `docs/status.md`.

## Decisions (from user feedback)
- **Contact**: `banana@niknak.es`, shown as **plain text, not a link** (no `mailto:`). The cube icon stands in for "@" (decorative; the accessible text must read as the full address).
- **Font sizes**: scale exactly as in the mockup (artboard 1080 px wide = viewport width, so sizes in `vw`/`rem` proportional to the artboard). Final sizes are decided after seeing it in the browser; keep them in CSS custom properties so they are easy to change.
- **Missing sections** (menu, reels, animations, etc.) are fine: this is an **early version**. The final version comes later.
- **Date wording fixed**: "Our company will start working in January 2027."
- **Palette** documented in `docs/design-guidelines.md`, which is the home for all future design info.

## Assets received and what they imply
- **Fonts** (`src/fonts/`): Righteous (TTF) and the Gotham Narrow family (18 OTFs, all weights/italics, plus two small `Gotham-MSN-Narrow*` TTFs). Helvetica is **replaced by Gotham** (hero paragraphs use Gotham, weight to match the mockup; Book/Light to be checked visually). Needed weights: Medium, Black, Book (+ Righteous). The mockup's tagline is converted to paths, so no XNarrow file is needed: the tagline is real text in Gotham Narrow Book (close match, check visually).
  - **Decision: the original OTF/TTF files are used directly** from `src/fonts/` for the local test (no WOFF2, no subsetting, no tools needed). Release version: WOFF2 subsets, originals out of `src/`.
- **Hero image**: `src/images/maschine+aloy.webp` (1920×1280, 3:2, 92 KB) is the poster/static image for now.
- **Hero video**: `src/video/nik-nak-hero.mp4` is used as is for the visual test. Measured: 1920×1080 H.264, **16.7 s, 18.4 MB (~8.8 Mbps)**, no audio track. This is far above the 3-5 MB target in AGENTS.md and is 16.7 s, not 20 s. Fine for local visual test, **must be re-encoded before deploying** (e.g. 1280×720, ~1.5-2 Mbps, `-an`, `+faststart`). Needs `ffmpeg` (not installed).

**Pending task (before any public release): font licensing.** Gotham is commercial. Resolve it by one of: (a) clarify/obtain a web license for Gotham; (b) replace it with an open-source alternative (e.g. SIL OFL fonts from Google Fonts; **Open Sans** is a viable candidate, but it is much wider than Gotham Narrow, so text wrapping and sizes would need re-checking against the mockup; test the current **variable** Open Sans, which has a width axis (75-100, i.e. Condensed/Semi-Condensed) and weights 300-800 in one file; do not use the old separate "Open Sans Condensed" family, which only has Light, Light Italic and Bold. Even at width 75 it may still be wider than Gotham Narrow, so verify wrapping visually); (c) use fonts included with the owner's Affinity Designer v2 license (acceptable, but check that the license allows web embedding). Righteous is SIL OFL and needs no action. Record the outcome in `docs/design-guidelines.md` and AGENTS.md.

## Early version (visual test) scope
Build the mobile layout with everything above, accepting missing pieces: no menu, reels or animations; illustrations extracted as static SVG; unoptimized video. Each missing piece is listed in `docs/status.md`.

## Missing pieces (do not block the visual test)
1. Re-encoded hero video (user will export from DaVinci Resolve; 16.7 s length is fine). Specs below.
2. (resolved) XNarrow font not needed.
3. Cavalry animations, audio reels, navigation (not designed yet).
4. No dev tools needed (fonts used as-is, video via Resolve).

The visual test is local only and will not be released, so the Gotham web license is not an issue for now (revisit before any public release).

### Video export spec (DaVinci Resolve; also recorded in AGENTS.md)
MP4, H.264, 1280x720, source frame rate, no audio, ~1.5-2 Mbps, Network Optimization on, key frame every ~2 s. Details in the reply to the user; file name `nik-nak-hero-720.mp4`.

## Workflow notes
- AGENTS.md currently says `mockups/` holds PDFs; mockups are now **SVG** (changed). Updated in AGENTS.md.
- Tooling: I can render the SVG to PNG with macOS `qlmanage` for visual checks; no extra dependencies needed.

## Approval
Draft. Awaiting the open items and explicit approval before coding.
