# Plan: desktop layout (from `mockups/Desktop FullHD.svg`)

**Status: FINISHED (2026-12-21).** Local proof of concept; see "Implementation notes" at the end.

## Goal
Add the desktop layout to the existing one-page site (`src/index.html`, `src/css/style.css`) as `min-width` enhancements on top of the finished mobile layout, matching `mockups/Desktop FullHD.svg`. Same HTML content, same local proof-of-concept scope as the mobile plan.

## Mockup basics
- Artboard **1920 × 4463**, 1 unit = 1 CSS px (designed for a 1920 px wide viewport).
- Group names match the mobile mockup (`text: hero section`, `icon: tv`, ...), plus new ones: `Diagram: workflow` (`step 1` ... `step 6`) and `text: how we work step 1` ... `step 6`.
- **From the user:**
  - Everything is the mobile design sized up, except "How we work".
  - **Content column: 1600 px max width**, centered (x 160-1760 at 1920). Section backgrounds stay 100% wide.
  - **Hero: 1920 × 1080**, and it keeps that height.
  - "How we work" has a **workflow diagram** (numbered circles 1-6 joined by arrows) that replaces the numeric bullets. Six text boxes, one per step.

## Measurements at 1920 (mockup px)
Grid: content x 160-1760. Services: 3 columns × 480, 80 gap (x 160 / 720 / 1280). How we work: 6 columns × 200, 80 gap (x 160 / 440 / 720 / 1000 / 1280 / 1560).

| Section | y range | Background | Contents |
|---|---|---|---|
| Hero | 0-1080 | photo + shade | Logo + tagline at x 160, y 81 (logo ~880 px wide, tagline Open Sans Italic 52 px). Hero text at x 480, y ~478, ~930 px wide, Encode Sans Condensed 48 px / 60 px line, paragraphs 144 px apart (baseline to baseline). |
| Intro | 1080-1640 (560) | white | `icon: talking speaker` 160 × 235 at x 160; `icon: speaker` 160 × 235 at x 1600; text at x 480, ~950 px wide, Bold 48 / 60, blue; vertically centered. |
| Services | 1640-2520 (880) | grey | 3 columns side by side. Each: icon + speech bubble on top (bottom-aligned at y ~2030), then lead + body text at y 2055 (24 / 30 px, 12 px between paragraphs), then button at y ~2398. Bubbles: Righteous 36 px, ~64 px box + tail; Quality Check and Creative sound design bubbles sit to the right of the icon, Implementation is right-aligned to the column. Icons: headphones ~246 × 251, synth ~190 × 129 + microphone 83 × 156 (desktop only), tv ~190 × 202, tv ~190 × 202. |
| How we work | 2520-3200 (680) | white | Label "How we work" (Righteous 48, box ~333 × 76) at y 2580. Diagram at y 2717: circles ~87 px diameter, ~6.7 px blue stroke, white fill, number Encode Sans Bold 48 px blue, each centered over its 200 px column; blue arrows between circles. Step text at y 2840, 24 / 30 px. **No sequencer icon** (the group is empty on desktop). |
| How to find us | 3200-4263 (1063) | grey | Label "How to find us" (Righteous 48, ~360 × 76) at x 160, y 3284. Text at y 3423, Encode Sans Medium 36 px. `image: gear and cables` at x 720-1760 (1040 × 843), right side. |
| Footer | 4263-4463 (200) | black | Text centered, ~31 px (Gotham Narrow Black in the mockup → Encode Sans Condensed 500 as decided for mobile). |

Buttons on desktop: **filled orange `#FF5200`, dark orange `#9A3100` border (~3 px), white text** Encode Sans Bold 20 px, ~173 × 47. (Mobile is orange outline + orange text.)

## Approach
- **Same HTML**, extra CSS in `min-width` media queries. Minimal markup changes:
  - Wrap each section's content in a container (or use padding) limited to `max-width: 1600px`, centered; backgrounds stay full width.
  - Services: grid becomes 3 columns; inside each article the icon and bubble go above the text (grid areas change per breakpoint).
  - How we work: the existing `<ol>` stays (screen readers still get an ordered list). On desktop it becomes a 6-column grid, `list-style: none`; each `<li>` gets its number drawn as a circle with a CSS counter (`::before`), and the arrow as a CSS pseudo-element (line + triangle) between circles. No images, no JS. The circles are decorative (`<ol>` already conveys the order).
  - Sequencer icon hidden on desktop.
- **Sizes**: tokens (custom properties) redefined per breakpoint; at 1920 they equal the mockup values.
- **Images**: the existing SVG icons scale up (vector). The `gear-and-cables.svg` illustration is reused, larger.
- **Hero**: same video/image, `object-fit: cover` centered; height per the answer below. Content positioned inside the 1600 column.
- **Checks**: headless Chrome screenshots at 1920 against a render of the mockup, plus the intermediate widths, and the mobile layout unchanged at 360/320.

## Files affected
`src/index.html` (small structural additions only), `src/css/style.css`, `src/images/illustration-mic.svg`, `docs/design-guidelines.md`, `docs/status.md`, `docs/backlog.md`, `AGENTS.md`.

## Decisions (from user feedback, 2026-12-21)
1. **Hero height**: fills the viewport height, max 1080 px (`height: min(100svh, 1080px)`, with a `100vh` fallback); no fixed ratio. On short screens the hero content must still fit: hero text sizes scale down with the viewport, and the hero never gets shorter than its content.
2. **Intermediate widths**: mobile layout below **1024 px** (content centered, comfortable max width); desktop layout from 1024 px, with font and icon sizes scaling smoothly (`clamp()`) up to the mockup values at 1920; the workflow is **3 × 2 below 1280 px**, 6 columns from 1280 px.
3. **Buttons**: the desktop style is the new button style for **all sizes**: filled orange `#FF5200`, dark orange `#9A3100` border, white bold text. Mobile keeps its size (16 px text, 36 px tall). Note: white on orange is ~3.2:1, which fails AA at 16 px; added to the contrast item in the backlog.
4. **Microphone** next to the synthesizer: **desktop only** (removed from mobile for lack of space). In the mockup it is an **embedded PNG** (83 × 156), not vector. Until the user supplies a clean vector, the PNG is extracted and used as a temporary WebP (`src/images/mic-temp.webp`, `alt=""`, hidden on mobile with `display: none` and `loading="lazy"`, so mobile does not download it). Added to the backlog.
5. **Hero image**: unchanged, `maschine+aloy.webp`.
6. **Labels**: both "How we work" and "How to find us" are **24 px on mobile** (mobile mockup error) and 48 px on desktop.

The user will fix the mockups (mobile label size, empty groups, embedded rasters) later.

## Approval
Approved by the user on 2026-12-21. Implemented and closed on 2026-12-21.

## Implementation notes
- Desktop CSS lives in one `@media (min-width: 64em)` block at the end of `src/css/style.css`, plus `@media (min-width: 80em)` for the 6-column workflow.
- Scaling unit `--u: min(1px, 100vw / 1920)`: every mockup measurement is written as `calc(N * var(--u))`, exact at 1920 and above, proportional below. Text sizes have minimums (`max(...)`), so text is relatively larger on smaller desktops and wraps more.
- Side padding `--pad-x`: on mobile `max(20px, (100% - 640px) / 2)` (content centered, max 640 px below 1024); on desktop `max(160 * u, (100% - 1600px) / 2)`.
- Hero: `min-height: min(100svh, 1080px)` (with `100vh` fallback); hero text vertically centered between the tagline and the bottom with auto margins.
- Speech bubbles are sized in `em`, so one rule serves both breakpoints. In the mockup all three desktop bubbles end at the right edge of their column, so they are right-aligned (`justify-self: end`).
- Services buttons line up at the bottom of the row (`margin-top: auto` in a flex column).
- Workflow: `<ol>` kept; circles via `li::before` (CSS counter), arrows via `li::after` (line gradient + inline SVG arrowhead). The arrow after step 3 is hidden in the 3 × 2 layout.
- Contact: `.contact__body` uses `display: contents` on desktop so the label, text and illustration share one 2-column grid (560 : 1040).
- Microphone: `src/images/illustration-mic.svg` (83 × 156, vector; replaced the temporary `mic-temp.webp` on 2026-12-22); hidden on mobile (`display: none` + `loading="lazy"`, so it isn't downloaded).
- HTML changes: modifier classes `service--qa`, `service--sound`, `service--impl`; the synth icon and microphone are wrapped in `div.service__icon`; `label--large` removed (both labels 24 px on mobile).
- Mobile changes: new button style (filled orange, dark orange border, white text), labels 24 px, content centered at max 640 px up to 1023 px.
- Checked in headless Chrome at 1920 (against the mockup), 1366, 1280, 1024, 800, and 360/320 (via iframes, since headless Chrome windows can't be narrower than ~500 px).
