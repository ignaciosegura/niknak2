# Plan: animated speaker with headphones in the Quality Check service

**Status: DONE (2026-12-25).** Loop length corrected by the user (0-788). Checked in headless Chrome at 360 and 1920 px, and in Firefox by the user; not committed or deployed. Real devices not tested.

## Goal
Replace the static Quality Check icon (`src/images/icon-speaker-headphones.svg`) with the looped Cavalry composition `mouth speaker with headphones`, as Lottie.

## Source
2384 × 2464, 60 fps, transparent background. The loop is the playback range, **frames 0-788** (789 frames, 13.15 s); the composition itself runs to 1000, and the rest is not used. It has two parts:
- **Speaker**: a reference to the composition `mouth speaker`. This is the talking speaker already exported and fixed for the old intro section (`src/animations/intro-talking-speaker-v1.json`): the mouth size matches at all 30 frames compared, and the nose and throat expressions are the same.
- **Headphones**: 12 static strokes, no animation (plus an invisible bounding rectangle, left out).

## Asset
New file `src/animations/qa-speaker-v1.json`, built **without a new Cavalry export**: start from `intro-talking-speaker-v1.json` and add the headphones, taking their geometry and stroke widths from the Cavalry scene. A fresh export would need all the talking speaker fixes again (lost expressions, frozen masks).
- Speaker moved to its place in the new composition (301.5 px below the centre).
- Headphones in `#0080FF` (the scene uses `#0075FF`).
- 789 frames; keyframes past the end are removed. The mouth height goes 24.7, 36.6 (frame 788), 40 (frame 0), so the loop joins cleanly.
- Canvas widened from 2384 to 2410, artwork centred, to match the proportions of the static icon (0.978 against 0.968). Otherwise the drawing would shrink by about 1% when the animation takes over.
- Size: 102 KB raw / 9.6 KB gzipped.

The intro JSON and the Cavalry scene are not changed.

## Page changes
- `src/index.html`: the icon becomes `div.service__icon.lottie` (`aria-hidden="true"`) holding the static `<img>` and an empty `.lottie__anim`, with `data-anim="animations/qa-speaker-v1.json"` and `data-frame="0"` (frame 0 matches the static icon). Same markup as the TV.
- `src/css/style.css` and `src/js/main.js`: no change.
- `src/images/icon-speaker-headphones.svg` stays, as the fallback for reduced motion and no JS.

## Verify
- Built JSON against Cavalry snapshots at several frames (mouth closed, wide, tall, small), and every frame across the loop point.
- 360 px and 1920 px: same size and position as the static icon, no visible jump when the animation takes over.
- Pause off screen; nothing downloads with reduced motion.

## Cost
About 10 KB gzipped more, loaded only when the icon nears the viewport. The player is shared with the TV.

## Result
- Same box as the static icon at both widths (40 × 40.9 and 246 × 251.5 px), no horizontal overflow, no script errors.
- Pauses off screen; with reduced motion neither the player nor the JSON is requested.
- The speaker body lines up with the static icon. The headphones are drawn slightly smaller in Cavalry than in the static icon, so they shift by about 2 px at desktop size when the animation takes over. Accepted by the user.
