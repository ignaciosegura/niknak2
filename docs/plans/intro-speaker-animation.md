# Plan: animated speaker in the intro section

**Status: DONE (2026-12-23).** Approved and implemented; not committed or deployed.

Result: crop 1264 × 1856, frames 0-799, JSON 36 KB raw / 3.8 KB gzipped, player (lottie-web 5.13.0 light) 46.6 KB gzipped. Checked in headless Chrome at 360 and 1920 px: same box size as before, pauses off screen, nothing downloads with reduced motion. Real devices not tested.

Changes to the composition needed for the export: blue set to `#0080FF`; Fill Alpha set to 0 on the outer case and both rings (see AGENTS.md, Lottie export rules). Both questions below are answered: right-hand speaker, Claude crops and exports.

## Goal
Replace the static right-hand speaker of the intro section (`src/images/icon-speaker.svg`) with the looped Cavalry animation, as Lottie. The left, talking speaker stays static.

## Source
Cavalry composition `raging speaker wire short`: 4000 × 2000, 60 fps, frames 0-800 (13.35 s), white background, 5 shapes and 2 nulls. Only the Mouth (woofer ring) and Eye (tweeter) are animated. Loop made seamless by hand. Its artwork matches `icon-speaker.svg`.

## 1. Crop the composition
The empty space matters. It adds almost nothing to the file size, but the player fits the whole canvas into the icon box, so the speaker would fill only about 32% of its width.
- Set the resolution to about **1264 × 1856** (the artwork including strokes, same ratio as the current icon). The artwork is centred, so nothing needs to move.
- Make the background transparent, so no white rectangle is exported.
- Check the edges with a snapshot: no clipped strokes, no margin.

## 2. Export
- File > Export Lottie to `src/animations/intro-speaker-v1.json` (new name on every change, per the cache rules).
- Check: vector only, no background layer, colours `#0080FF` / `#FF5200`, animation and loop seam match Cavalry.
- Check the size. Animated primitive radii are baked on export, so target under 30 KB gzipped. If it is larger, review the shape's Lottie Baking setting.

## 3. Player
- Add `src/js/lottie_light.min.js` (lottie-web light build, pinned version, MIT header kept). SVG renderer only.

## 4. Page
- `src/index.html`: wrap the right icon in a `div.intro__icon` holding the existing `<img>` (static fallback) and an empty layer for the animation, `aria-hidden="true"`.
- `src/css/style.css`: the wrapper takes the current icon size (40 px mobile, `160 * var(--u)` desktop) with a fixed 1264 / 1856 ratio, so nothing shifts.
- Small inline script:
  - `prefers-reduced-motion: reduce`: do nothing; neither player nor JSON downloads.
  - Otherwise, an `IntersectionObserver` loads the player and JSON when the icon nears the viewport.
  - Hide the static image only once the animation has rendered; on any load error it stays.
  - Start at the frame that matches the static icon (tweeter closed), so the swap is not visible.
  - Pause when off screen.
- No `.htaccess` change: `.js` and `.json` compression and caching are already there.

## 5. Verify
- 360 px and 1920 px: size and position match the current icon.
- Loop seam, reduced motion, JS off, pause off screen.
- Network panel: nothing extra downloads with reduced motion.

## Cost
The player is about 40 KB gzipped for one small icon at first. It is shared by the later animations already planned.

## Open questions
1. Confirm it is the right-hand speaker.
2. May Claude crop the composition and export through the Cavalry MCP, or will you do both by hand?
