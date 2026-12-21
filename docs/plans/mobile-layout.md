# Plan: mobile layout (from `mockups/Mobile 360CSSpx.svg`)

**Status: IMPLEMENTED (2026-12-21).** Local proof of concept; see "Implementation notes" at the end.

Replaces the earlier plan based on `mockups/mobile.svg` (removed).

## Goal
Implement the mobile (base, `min-width`-first) layout of the one-page site as hand-written HTML + CSS, matching `mockups/Mobile 360CSSpx.svg`. This is an **early proof of concept** for a local visual test, not a release. Desktop comes later, when its mockup arrives.

## Mockup basics
- Artboard **360 × 2232**, portrait. **1 artboard unit = 1 CSS px** (designed for a 360 CSS px wide phone).
- Objects are named with their function (Affinity IDs, e.g. `text: hero section`, `icon: tv`). Those names are used below and as hints for class names.
- **Behavior** (from the user):
  - Text objects are **responsive** (they reflow with the width; sizes are not scaled with `vw`).
  - **Section backgrounds are 100% wide.**
  - **Footer** text and image are **horizontally centered, fixed width**.
  - The hero image is the **fallback** for the video (video provided later).
- Grid at 360 px: **20 px side gutters**; icon column 40 px (x 20-60); text column from x 80 to x 340 (20 px gap after the icon). Speech-bubble titles start at about x 54, tail pointing down at the icon.

## Sections (top to bottom, y in mockup px)
1. **Hero** (`section hero video/image container`, 0-400, i.e. **360 × 400**, not 1:1): background video / fallback image `src/images/maschine+aloy.webp`, **cropped centered** (`object-fit: cover; object-position: center`). Dark shade over it (embedded JPEG gradient in the mockup; **rebuilt as a CSS gradient**).
   - `logo and tagline`: "NIK NAK studio" (Righteous, white, ~36 px) and tagline "Creative sound design for video games" (Open Sans Italic, orange, ~28 units in the file, check visually).
   - `text: hero section`: "**HOWDY!** We are **Nik Nak Studio** and we offer audio related services for your upcoming video game." / "Our company will start working in **January 2027**." Encode Sans Condensed Medium/Bold, 20 px, white.
2. **Intro** (white, `text: intro header` 400-~575): `icon: talking speaker` left, `icon: speaker` right, blue (#0080FF) Encode Sans Condensed Bold text in between: "We cover the full path from idea to the finished product. Sound design and music, audio middleware, in-game code."
3. **Services** (grey #D8D8D8, ~575-1460). Hidden `<h2>` "What we do" (visually hidden, for screen readers). Three `<article>`s, each: speech-bubble title (`subtitle: …`, Righteous, blue on white bubble), icon in the left column, bold lead line + body text (Encode Sans Condensed, 12 px, black) in the text column, optional button.
   - **Quality Check** (`icon: speaker with headphones`, `text: quality`, `button: tell me more` "Tell me more -->").
   - **Creative sound design** (`icon: synthesizer`, `text: creative sound design`, `button: prove it` "Prove it -->").
   - **Implementation** (`icon: tv`, `text: implementation`, no button).
   - Buttons: orange outline, rounded, orange text. **They go nowhere for now** (proof of concept): rendered as non-functional elements (e.g. `<a>` without `href`, or `aria-disabled`), to be wired later.
4. **How we work** (white, ~1460-1903): `icon: sequencer` + `title: how we work` (white Righteous text on a blue label), then `text: how we work` as an `<ol>` with 6 steps (Encode Sans Condensed, 12 px).
5. **How to find us** (grey, ~1903-2138): `title: find us` (blue label), `text: contact` "Just throw us a good 'ole e-mail:" + `banana@niknak.es` (plain text), `image: gear and cables` illustration on the right.
6. **Footer** (`section: footer`, black, 2138-2232): `footer email` "Questions? Contact us at banana [orange cube icon] niknak.es", centered, fixed width, Encode Sans Condensed Medium (500, letter-spacing 0.025em; Black in the mockup), white.

Ignore: `Synth icons` (empty group), `section background` rects (used only as section fills).

## Approach
- **Semantic structure**: `<header>` (hero, one `<h1>` for the studio name) / `<main>` with intro `<section>`, services `<section>` (hidden `<h2>` "What we do", `<h3>` per service), "How we work" `<section>` (`<h2>`), "How to find us" `<section>` (`<h2>`) / `<footer>`.
- **Layout in CSS**: normal flow + CSS grid for the icon/text columns. Sizes in `rem` taken from the mockup at 360 px (1 unit = 1 px); text wraps naturally at other widths. Section backgrounds full width; content uses the 20 px gutter. Font sizes in CSS custom properties so they are easy to change.
- **Speech bubbles and labels**: pure CSS (background + pseudo-element tail), real text.
- **Icons and illustrations**: extracted from the mockup SVG into separate SVG files in `src/images/` (`<img>`, cacheable). Icons used twice (speakers, synth, tv) are reused files.
  - `image: gear and cables` contains **two embedded PNGs by mistake** (mic and synth). Used **as-is** for now; the user will provide a clean vector export later.
  - `Reel L` / `Reel R` in that illustration are **static** for now.
- **Hero**: per AGENTS.md "Hero video delivery": container 360 × 400 in the mockup (`aspect-ratio` removed by the user: too tall on wider devices), `object-fit: cover`, centered; `maschine+aloy.webp` as poster and reduced-motion/no-JS static image. Video: `src/video/nik-nak-hero-720.mp4` (final encode).
- **Emails**: plain text, not links (both in "How to find us" and in the footer). The footer cube icon stands in for "@" (decorative; accessible text reads the full address).
- **Fonts** (originals used directly for the local test, per AGENTS.md): Righteous, Encode Sans Condensed (Medium, Bold), Open Sans Italic (`src/fonts/OpenSans-Italic.ttf`). All SIL OFL.
- **No JS** beyond the hero inline script already planned.

## Files affected
`src/index.html`, `src/css/style.css`, `src/images/*.svg` (icons, illustration, cube), `src/llms.txt` (content from the mockup), `docs/status.md`, `docs/design-guidelines.md`.

## Decisions (from user feedback)
- Grey is now **#D8D8D8** (palette updated).
- Buttons go nowhere for now.
- Emails stay plain text (scrambling later).
- `maschine+aloy.webp` is the hero fallback, cropped centered.
- Reels in the gear illustration: static.
- Raster images inside "gear and cables": used as-is; clean version to come.
- `Synth icons` group ignored.
- Hidden `<h2>` "What we do" added.
- Gotham dropped; Encode Sans Condensed replaces it (also in the footer). Open Sans Italic for the tagline.
- Contrast and body font size: **deferred** (see "Deal with later").

## Deal with later
Also tracked in `docs/status.md`.
1. **Contrast (WCAG AA fails)**: orange button text on grey (~2.3:1); blue #0080FF text on white and white text on blue labels (~3.8:1) at small/medium sizes.
2. ~~Body font size~~: **done**, body text is now 14 px (mockup: 12 px).
3. **Email scrambling**: protect `banana@niknak.es` from scrapers (both occurrences) without hurting accessibility.
4. **Buttons**: decide destinations (sub-pages or anchors) and wire them up.
5. **Gear and cables illustration**: replace with the clean vector export (no embedded PNGs).
6. **Reels** in the illustration: possibly animated (Cavalry) later.
7. ~~Hero video~~: delivered, `src/video/nik-nak-hero-720.mp4` (3.7 MB, no audio, meets spec).
8. **Fonts for release**: subset WOFF2, only used weights, originals out of `src/`.
9. Navigation, audio reels, Cavalry animations, desktop mockup: not designed yet.

## Approval
Approved by the user on 2026-12-21. Implemented on 2026-12-21.

## Implementation notes
- Files: `src/index.html`, `src/css/style.css`, `src/llms.txt`, icons in `src/images/` (`icon-talking-speaker.svg`, `icon-speaker.svg`, `icon-speaker-headphones.svg`, `icon-synthesizer.svg`, `icon-tv.svg`, `icon-sequencer.svg`, `icon-cube.svg`, `gear-and-cables.svg`, `logo.svg`).
- Icons were cut out of the mockup SVG with a throwaway script (ancestor transforms + referenced defs only, viewBox = Inkscape bounding box). Not optimized yet.
- Checked in headless Chrome at 360 px against a render of the mockup (near pixel match) and at 320 px (reflows, no horizontal scroll).
- **Logo** uses the original custom shapes from the mockup (modified Righteous letterforms), exported as `src/images/logo.svg` (230 × 25 px) inside the `<h1>` with `alt="Nik Nak Studio"`. Never rebuild it as live text.
- Sizes measured from the mockup: tagline 13 px, bubble titles 20 px, "How we work" label 20 px, "How to find us" label 24 px (as in the mockup; possibly unintended), footer 16 px.
- Footer side padding is 12 px instead of 20 px so the ~320 px line does not wrap at 360 px; the e-mail part never breaks (`nowrap`), the rest wraps on narrower screens.
- Footer cube image has `alt="@"`, so the accessible text is "banana@niknak.es".
- Hero video: `src` is set by the inline script only without `prefers-reduced-motion: reduce`; otherwise (and without JS) only the static image loads.
- Mockup copy typos fixed on the site: "otherwordly" → "otherworldly", "whavever" → "whatever".
