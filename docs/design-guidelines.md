# Design guidelines

Single home for all design information (palette, typography, spacing, components). Add any future design decision here. Source of truth for visuals is the mockups in `mockups/` (SVG); this file records the decisions extracted from them.

## Color palette

Extracted from `mockups/Mobile 360CSSpx.svg`.

| Name | Value | Use |
|---|---|---|
| Blue | `#0080FF` (rgb 0,128,255) | Illustrations, speech-bubble titles, intro text, title labels |
| Orange | `#FF5200` (rgb 255,82,0) | Illustration accents, tagline, buttons, footer cube icon |
| Grey | `#D8D8D8` (rgb 216,216,216) | Services and "How to find us" backgrounds (was `#DBDCDE`) |
| Black | `#000000` | Footer background, body text |
| White | `#FFFFFF` | Hero text, speech-bubble backgrounds, section backgrounds, text on black/blue |
| Dark Orange | `#9A3100` | (rgb 154,49,0) | Buttons' borders |

Notes:
- The hero background is a photo with a dark shade over it (CSS gradient).
- **Contrast (deferred, to fix later):** orange text on grey is ~2.3:1; blue `#0080FF` on white and white on blue are ~3.8:1. Both fail WCAG AA for normal-size text.

## Typography

All fonts are SIL OFL. Local test uses the original TTF files in `src/fonts/`.

| Font | Use |
|---|---|
| Righteous | Speech-bubble titles, section title labels (the logo is custom vector shapes based on it, not the font) |
| Open Sans Italic | Hero tagline |
| Encode Sans Condensed (Medium 500, Bold 700) | All other text (hero, intro, body, buttons, footer) |

Sizes at 360 px (mockup), all with line-height 1.25 unless noted. Defined as custom properties in `src/css/style.css`:

| Element | Font | Size |
|---|---|---|
| Logo "NIK NAK studio" | Custom shapes (modified Righteous), SVG `src/images/logo.svg`, never live text | 230 × 25 px |
| Tagline | Open Sans Italic | 13 px, orange |
| Hero text | Encode Sans Condensed 500/700 | 20 px |
| Intro text | Encode Sans Condensed 700 | 16 px, blue |
| Body text, list | Encode Sans Condensed 500 (lead line 700) | 14 px (mockup has 12 px; enlarged for readability) |
| Buttons | Encode Sans Condensed 700 | 16 px, orange |
| Speech-bubble titles | Righteous | 20 px, blue |
| Title labels | Righteous | 20 px ("How we work"), 24 px ("How to find us") |
| Footer | Encode Sans Condensed 500, letter-spacing 0.025em | 16 px, white (900 in the mockup was hard to read) |

Gotham is no longer used.

## Layout (mobile, 360 px)

- 1 mockup unit = 1 CSS px. Text reflows; sizes are not scaled with `vw`.
- Section backgrounds 100% wide. 20 px side gutters.
- Icon column 40 px (x 20-60), text column x 80-340.
- Hero 360 × 400 in the mockup, fallback image cropped centered. No `aspect-ratio` (too tall on wider devices); height comes from its content.
- Footer content horizontally centered, fixed width.
- Spacing: paragraphs 12 px apart; sections ~40 px vertical padding; 40 px between service blocks.

## Components (mobile)

- **Speech bubble** (service titles): white box, 35 px tall, 12 px side padding, 5 px radius, starts at x 54. Tail: 20 × 20 right triangle below the box, vertical edge 16 px from the box's left edge, pointing down at the icon.
- **Title label**: blue box, 40 px tall, 20 px side padding, 5 px radius, white Righteous text.
- **Button**: 2 px orange border, 8 px radius, 36 px tall, 10 px side padding, orange bold text. Non-functional for now.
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

### Block notes
_(none yet; add them here as mockups are restructured)_
