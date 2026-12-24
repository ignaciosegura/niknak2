# Plan: animated TV in the Implementation service

**Status: DONE (2026-12-24).** Approved, implemented, checked in Firefox by the user and committed; not deployed.

## Goal
Replace the static TV icon (`src/images/icon-tv.svg`) with the looped Cavalry composition `scrambled TV`, as Lottie.

## Source
1100 × 1172, 60 fps, frames 0-1007 (16.8 s), transparent background. Its ratio (0.939) matches the current icon (0.940), so no crop is needed and nothing moves on the page. Only the screen waves move (a 144-frame cycle, 7 cycles, so the loop is seamless).

## Asset
`src/animations/tv-v1.json`. A test export was 180 KB raw / 12 KB gzipped, within the complexity ceiling.

The raw export renders wrong in the site's player, so the file is edited after export (as with the talking speaker). The edits:
- Invisible fills export as black: set their opacity to 0.
- The screen mask scrolls with the waves: keep the layer still and move the waves inside it, with exact keyframes for the 144-frame cycle.
- Layers end at frame 1001, so the TV vanished before the loop: extend every layer to 1008.
- Wave strokes export thin (10 instead of 48.4).
- Blue `#0075FF` becomes `#0080FF`.
- Invisible 1 px strokes on the knobs and legs export as black: set their opacity to 0.

A new export from Cavalry needs the same edits again. The Cavalry scene is not changed.

## Page changes
- `src/index.html`: the TV becomes `div.service__icon.lottie` (`aria-hidden="true"`) holding the static `<img>` and an empty `.lottie__anim`, with `data-anim` and `data-frame`.
- `src/css/style.css`: add the wrapper rules (the image sizes the box, the animation sits on top, the image hides once ready).
- `src/js/main.js`: the existing "Animated speakers" code handles any `.lottie` box. Lazy loading, reduced motion, off-screen pause and static fallback stay as they are.
- `docs/sections/intro.html`: rename the `speaker` classes to `lottie` so the stored section still works.
- `src/images/icon-tv.svg` stays, as the fallback for reduced motion and no JS.

## Verify
360 px and 1920 px (same size and position), loop seam, no visible jump from the static image (choose `data-frame` to match), pause off screen, nothing downloads with reduced motion.

## Cost
This brings the player back into use (about 47 KB gzipped, plus 12 KB for the TV), loaded only when the icon nears the viewport.
