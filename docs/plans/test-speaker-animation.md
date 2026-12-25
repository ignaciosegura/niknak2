# Plan: raging speaker animation in "Test your speakers"

**Status: BUILT (2026-12-25), local, not deployed.** Decisions by the user on 2026-12-25. Checked in headless Chrome, and in Firefox by the user; Safari and real phones not tested.

## Goal
Replace the static speaker on the first screen of `src/test-your-speakers/` with the looped Cavalry composition `raging speaker solid`, as Lottie.

## Decided
- The colour burst **stays around the speaker**; it does not fill the page.
- **Reduced motion: the animation does not play** (static image, nothing downloads). For everyone else the burst is **slowed down**: the original changes colour 12 times per second, above the accessibility limit of 3 flashes per second (WCAG 2.3.1).
- The original composition is not touched. The site uses a duplicate, **`raging speaker solid web`**, in the same Cavalry scene.

## Duplicate composition
2400 × 2400, 60 fps, frames 0-1400 (23.35 s), transparent. The borders did not need extending. Differences from the original:
- Burst (frames 640-1019): a new circle every 20 frames, each growing over 40 (originally 5 and 10), so 3 colour changes per second. Radius 1100, which surrounds the speaker and stays clear of the footer.
- The burst is 18 plain circles with keyframes, same colour sequence. The original's scripted shape stopped drawing once duplicated.
- No Background layer (the page has that colour).
- Woofer blue `#0080FF`; case outline `#E4E4E4`, as in the mockup.

## Asset
`src/animations/raging-speaker-v1.json`, 163 KB raw / 14.5 KB gzipped. The export was edited, and a new export needs the same edits:
- Case layer moved behind its children (it would cover them).
- Fills with colour alpha 0 set to opacity 0 (they render black).
- **Shake keyframes restored**: the export dropped many of them (up to 17° off). Rotation of the case and position of the mouth come from Cavalry's value on every frame.
- Burst circles reduced to two keyframes each.

It has 27 layers, more than the 10 of the reference animation, but the circles are very simple and at most 9 layers are drawn at once.

## Page
- `index.html`: `div.intro__speaker` holds the static `<img>` and an empty `.intro__anim`.
- `test-your-speakers.css`: the animation's canvas is 196.1% of the image's width, centred on it, so both speakers match. It goes behind the text and button. `overflow-y: clip` keeps it from causing scroll.
- `test-your-speakers.js`: small loader using `lottie_light.min.js`. Starts on frame 75, which the static image is drawn from. Pauses when the screen slides away.

## Result
- All 1,401 frames compared with Cavalry: case within 0.01°, mouth within 0.01 units, eye exact.
- The case matches the static image's size and position, and there is no vertical scrolling, at 360 × 700, 320 × 568, 768 × 1024, 1024 × 768, 1366 × 650, 1920 × 1080, 2560 × 1440 and 667 × 375.
- `src/images/test-speaker.svg` redrawn from frame 75 of the animation (it was the mockup's speaker), so there is no visible jump when the animation takes over: only edge smoothing differs, at 360 and 1920 px.
- On narrow phones the burst is cut by the right edge of the screen (the speaker is 20 px from it).
- Pauses and resumes with the slide; opening `#next` directly or using reduced motion downloads neither player nor animation.
