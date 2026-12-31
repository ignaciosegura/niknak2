# Design guidelines

Single home for all design information (palette, typography, spacing, components). Add any future design decision here. Source of truth for visuals is the mockups in `mockups/` (SVG); this file records the decisions extracted from them.

## Color palette

Extracted from `mockups/Mobile 360CSSpx.svg`.

| Name | Value | Use |
|---|---|---|
| Blue | `#0080FF` (rgb 0,128,255) | Illustrations, speech-bubble titles, title labels |
| Orange | `#FF5200` (rgb 255,82,0) | Illustration accents, tagline, buttons, footer cube icon |
| Grey | `#D8D8D8` (rgb 216,216,216) | Services and "How to find us" backgrounds (was `#DBDCDE`) |
| Black | `#000000` | Footer background, body text |
| White | `#FFFFFF` | Hero text, speech-bubble backgrounds, section backgrounds, text on black/blue |
| Dark Orange | `#9A3100` (rgb 154,49,0) | Button borders (desktop mockup) |
| Dark Blue | `#004483` (rgb 0,68,131) | "Previous works" background |
| Light Blue | `#70BAFF` (rgb 112,186,255) | "Previous works" credits lines (the mockups' `#66B5FF` was lightened for contrast: 4.7:1 on Dark Blue) |

Notes:
- The hero background is a photo with a dark shade over it (CSS gradient).
- **Contrast (deferred, to fix later):** orange text on grey is ~2.3:1; blue `#0080FF` on white and white on blue are ~3.8:1. Both fail WCAG AA for normal-size text.

## Typography

All fonts are SIL OFL. Local test uses the original TTF files in `src/fonts/`.

| Font | Use |
|---|---|
| Righteous | Speech-bubble titles, section title labels (the logo is custom vector shapes based on it, not the font) |
| Open Sans Italic | Hero tagline |
| Encode Sans Condensed (Medium 500, Bold 700) | All other text (hero, body, buttons, footer) |

Sizes at 360 px (mockup), all with line-height 1.25 unless noted. Defined as custom properties in `src/css/style.css`:

| Element | Font | Size |
|---|---|---|
| Logo "NIK NAK studio" | Custom shapes (modified Righteous), SVG `src/images/logo.svg`, never live text | 230 × 25 px |
| Tagline | Open Sans Italic | 13 px, orange |
| Hero text | Encode Sans Condensed 500/700 | 20 px |
| Body text, list | Encode Sans Condensed 500 (lead line 700) | 14 px (mockup has 12 px; enlarged for readability) |
| Buttons | Encode Sans Condensed 700 | 16 px mobile, 20 px desktop, white on orange |
| Speech-bubble titles | Righteous | 20 px, blue |
| Title labels | Righteous | 24 px (both; the 20 px in the mobile mockup was an error), 48 px on desktop |
| Footer | Encode Sans Condensed 500, letter-spacing 0.025em | 16 px, white (900 in the mockup was hard to read) |

Gotham is no longer used.

## Layout (mobile, 360 px)

- 1 mockup unit = 1 CSS px. Text reflows; sizes are not scaled with `vw`.
- Section backgrounds 100% wide. 20 px side gutters.
- Icon column 40 px (x 20-60), text column x 80-340.
- Hero 360 × 400 in the mockup, fallback image cropped centered. No `aspect-ratio` (too tall on wider devices); height comes from its content.
- Footer content horizontally centered, fixed width.
- Spacing: paragraphs 12 px apart; sections ~40 px vertical padding; 40 px between service blocks.

## Layout (desktop, 1920 px)

From `mockups/Desktop FullHD.svg` (1920 × 4463, 1 unit = 1 CSS px) and the user:
- Same design as mobile, sized up, except "How we work".
- **Content column max width 1600 px**, centered (x 160-1760 at 1920). Section backgrounds 100% wide.
- **Hero 1920 × 1080** in the mockup: fills the viewport height, max 1080 px, no fixed ratio.
- Breakpoints: mobile layout below 1024 px; desktop from 1024 px with sizes scaling (`clamp()`) to the mockup values at 1920; workflow 3 × 2 below 1280 px.
- Microphone next to the synthesizer: desktop only.
- **"How we work"**: a workflow diagram (numbered circles 1-6 joined by arrows) replaces the numeric bullets; six text boxes, one per step, in 6 columns of 200 px with 80 px gaps.
- Services: 3 columns of 480 px with 80 px gaps.
- Desktop sizes at 1920 (scaled by `--u = min(1px, 100vw / 1920)` below that, with minimums): tagline 52, hero text 48 (line 60), body 24 (line 30), buttons 20, bubbles 36, labels 48, contact text 36, workflow numbers 48 bold blue, footer 30.
- **Logo capped at 540 px wide** (deviation from the mockup's 880 at 1920, which looked too big). The tagline (52 → ≈ 32 px), the gap under it (48 → ≈ 29 px) and the hero's top padding above the logo (81 → ≈ 50 px) scale with it and stop at the same point. The cap applies from ~1178 px viewport width up.
- Icons: headphones 246, synth 190 + mic 83, tv 190; gear-and-cables 1040.
- Workflow circles 87 px, ~6.7 px blue border, white fill; arrows 4 px blue line with a 16 px head.
- Speech bubbles right-aligned in their column on desktop.
- Full measurement table: `docs/plans/desktop-layout.md`.

The mockups still show an intro section (two speakers around a blue text); it was removed from the site on 2026-12-24 and is stored with its styles in `docs/sections/intro.html`.

## Components (mobile)

- **Speech bubble** (service titles): white box, 35 px tall, 12 px side padding, 5 px radius, starts at x 54. Tail: 20 × 20 right triangle below the box, vertical edge 16 px from the box's left edge, pointing down at the icon.
- **Title label**: blue box, 40 px tall, 20 px side padding, 5 px radius, white Righteous text.
- **Button** (all sizes, from the desktop mockup): filled orange `#FF5200`, dark orange `#9A3100` border, white bold text; 8 px radius, 36 px tall, 10 px side padding on mobile. Non-functional for now.
- **Icons**: 40 px wide column, SVG files in `src/images/`, decorative (`alt=""`).

## Mockup rules (how to prepare SVG mockups)

Mockups are SVG files exported from Affinity, one per breakpoint (`mobile.svg`, `desktop.svg`, ...). An SVG shows only one drawn size; it cannot say what should stretch, wrap or stack at other widths. These rules give the structure and behavior that the drawing can't. Follow them for every new mockup so layouts can be built as normal flow layout (stacking, grid) instead of guessed positions.

### 1. Name layers and groups: the names are the structure
Affinity exports each layer/group name as an `id` on the SVG `<g>` element. That is the only structural information that survives the export (custom attributes are not supported), so name everything that matters.

- **One group per structural block**, nested to mirror the page:
  ```
  hero
  services
    service-qa
      bubble
      illustration
      text
    service-sound-design
      bubble-1, bubble-2, illustration-mic, illustration-synth, text
    service-implementation
  footer
  ```
- Nesting means "belongs together" (e.g. bubble + illustration + text form one service block).
- **Repeated components use the same child names** (`bubble`, `illustration`, `text`), so it is clear they are the same component.
- **Same names across breakpoints.** Mobile and desktop mockups use identical group names, so the two can be compared directly.
- Optional: a **no-fill container rectangle** per block (e.g. `service-qa-box`) to show where the block starts and ends, including its padding and the gap to the next block.
- Put the **role in the name when it matters**: `row` (side by side) or `stack` (vertical), `fixed` or `fills-width` for sizing.
- Name items that must **align** (same left edge, same baseline) explicitly, e.g. `align-left-qa`, so near-misses are not mistaken for intent.

### 2. Keep text live
Do not convert text to outlines/paths. Live text keeps its content, font and weight readable from the file. (In `mobile.svg` the tagline was outlined; the text was then taken from the user.) If text must be outlined, state its content, font and size in the structure notes below.

### 3. Keep the design file clean
- The design artboard lives in its own file (or at least its own artboard), with **no scratch copies** and no unused artboards.
- Illustrations/assets that are reused go in a separate library file or page, each in a named group (`illustration-microphone`, ...), vector only. Illustrations used in the design should be vector paths, not embedded rasters.
- Photos may stay embedded; name them (`hero-photo`) and say which file in `src/images/` is the final one.

### 4. Describe behavior in words (per block, in this document)
For each block, add a short "structure and behavior" note under a heading here, covering:
- **Layout** at the mockup's size (e.g. "illustration left, text right").
- **What stretches/wraps** (e.g. "text column takes the remaining width").
- **Overlaps and anchors** (e.g. "bubble overlaps the top of the illustration; tail points at it").
- **Other breakpoints** (e.g. "desktop: the three service blocks sit side by side").
- **Fixed vs flexible** sizes, and minimum/maximum sizes if they matter.

### 5. Measurements
The SVG is the source for sizes and spacing. Take them from the file (artboard units); record the ones that become design tokens (font sizes, gaps, radii) in this document. Artboard width = viewport width unless stated otherwise.

### 6. Export settings
- Export at **72 DPI** so 1 unit = 1 CSS px (a 300 DPI export scales everything ×4.1667).
- Dashed/dotted lines must be plain centered strokes with constant width so they export as `stroke-dasharray`, not as rasters or many small shapes.

### Block notes
_(none yet; add them here as mockups are restructured)_

## Previous works (from both mockups)
- Each game: capsule image, title (Righteous), credits line ("what we did", light blue), text (one weight, no bold), "Show me the game -->" button (opens the release page in a new tab).
- **Mobile (360):** a plain list, no carousel. Label at 32 from the top; image full width, 20 below the label; title 20 px, 12 below the image; credits 6 below the title; text 14 px, 20 below the credits; standard button, 16 below the text; 40 between games and at the bottom.
- **Desktop (1920):** a carousel, section 900 tall. Label at 64; slide 60 below the label; markers 24 below the image; 60 below the markers. Slide: image 1040 wide + 80 gap + text column 480. Title 48, top aligned with the image; credits 24 / 30, 60 below the title's top; text 24 / 30, 60 below the credits; button bottom aligned with the image.
- Markers (desktop): 40 × 20 pills, 40 apart, white; current one orange. The current marker is the pause/play toggle (no icon yet); another marker slides to its game.
- Motion (desktop): 10 s per slide; 0.3 s ease-in-out slide left; last → first slides right in 0.3 s; constants at the top of the carousel code in `src/js/main.js`. Touch swipe snaps to the closest slide. Reduced motion: starts paused, no sliding.

## Service video overlay (desktop, from `mockups/video overlay.svg`)
- Full-viewport overlay, opaque black, 32 px rounded corners. Video area 16:9, inset 100 px left/right and ~56 px top/bottom at 1920 × 1080, scaled to fit smaller windows. Browser-default video controls.
- Close button: 40 px circle, orange `#FF5200`, 2 px `#9A3100` outline, white ×, top-right corner of the overlay (40 px from top and right edges to its centre).
- Open: 0.5 s, 90% → 100% size, 50% → 100% opacity, quadratic out; the video plays when it ends. Close: 0.5 s, 100% → 90% size, fading to 0%, quadratic out. None with reduced motion.
- Mobile: no overlay; the video opens in native fullscreen.
