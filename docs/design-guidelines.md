# Design guidelines

Single home for all design information (palette, typography, spacing, components). Add any future design decision here. Source of truth for visuals is the mockups in `mockups/` (SVG); this file records the decisions extracted from them.

## Color palette

Extracted from `mockups/mobile.svg`.

| Name | Value | Use |
|---|---|---|
| Blue | `#0080FF` (rgb 0,128,255) | Illustrations (strokes/fills), speech-bubble titles |
| Orange | `#FF5200` (rgb 255,82,0) | Illustration accents, footer cube icon |
| Grey | `#DBDCDE` (rgb 219,220,222) | "What we do" section background |
| Black | `#000000` | Section heading label, footer background, body text |
| White | `#FFFFFF` | Hero text, speech-bubble backgrounds, text on black |

Notes:
- The hero background is a photo darkened to roughly 70% black.
- Contrast to verify when building: blue `#0080FF` on white (bubble titles) is about 3.8:1, fine only for large text (the titles are large display type).
