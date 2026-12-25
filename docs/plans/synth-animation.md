# Plan: animated synth in the Creative sound design service

**Status: DONE (2026-12-25).** Approved and implemented; checked in headless Chrome at 360 and 1920 px. Not committed or deployed; Firefox and real devices not tested.

## Goal
Replace the static synth icon (`src/images/icon-synthesizer.svg`) with the looped Cavalry composition `synth`, as Lottie. The microphone next to it stays as it is.

## Source
500 × 340, 60 fps, frames 0-249 (4.2 s), transparent background. Its ratio (1.471) matches the current icon (1.469), so no crop is needed. Only the screen moves: six spectrum bars and the oscilloscope line. The last frame meets the first, so the loop is seamless.

## Asset
`src/animations/synth-v1.json`, from a Cavalry export edited afterwards. The raw export is 556 KB / 94 KB gzipped and renders wrong in the site's player. A scratch version with the first five edits below is 115 KB / 11 KB gzipped and rendered correctly at the two frames checked (0 and 125).
- Invisible fills and strokes export as black: remove them.
- The oscilloscope line is baked at every frame: keep its 11 original poses with linear interpolation (0.001 px maximum difference).
- Spectrum bars are baked too: keep only the keyframes needed (tolerance: 1 percentage point of scale).
- Blue `#0075FF` becomes `#0080FF`.
- The needle of the second knob (top row) has a stroke of 0.05 in Cavalry and is nearly invisible: set it to 3, like the others.
- The dotted baseline on the screen exports as a solid line: restore the dots.
- Export again first: the scratch version predates the orange button.
- Merge the static artwork into as few layers as possible (the export has 77, the reference animation 10).

A new export needs the same edits again. The Cavalry scene is not changed.

## Page changes
- `src/index.html`: inside the existing `.service__icon`, wrap only the synth `<img>` in `div.lottie` (`aria-hidden="true"`, `data-anim="animations/synth-v1.json"`, `data-frame="0"`) with an empty `.lottie__anim`. The mic `<img>` stays outside the wrapper, so it is never hidden.
- `src/js/main.js`: no change.
- `src/css/style.css`: no change expected; only if the wrapper alters the size or the gap to the mic.
- Static image: `src` becomes `images/icon-synthesizer-v2.svg` (see Buttons).

## Buttons (decided 2026-12-25)
Six buttons: five blue, and one orange (bottom row, middle), as in the updated Cavalry scene. The four buttons in the current icon were an error. The static image gets the two missing buttons (top row, middle and right), under a new name, `src/images/icon-synthesizer-v2.svg`, because of the one-year image cache. It replaces `icon-synthesizer.svg`, which is removed if nothing else uses it.

## Verify
- Every frame against Cavalry's motion, including across the loop point.
- 360 px and 1920 px: same size and position as the static icon, mic unchanged, no visible jump when the animation takes over.
- Pause off screen; nothing downloads with reduced motion.

## Cost
About 11 KB gzipped, loaded only when the icon nears the viewport. The player is shared with the other animations.

## Result
- `synth-v1.json`: 81 KB raw / 9.6 KB gzipped, 8 layers (static artwork, oscilloscope line, six bars).
- All 250 frames compared with the raw export at 500 px: bars within 0.4 px, line within 0.002 px. Loop seam under 0.1 px.
- Synth, mic and text keep the same size and position as before at both widths; no script errors.
- Pauses off screen; with reduced motion neither the player nor the JSON is requested.
- `src/css/style.css` and `src/js/main.js` not changed. `icon-synthesizer.svg` deleted.
