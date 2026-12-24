# Plan: animated talking speaker in the intro section

**Status: DONE (2026-12-24).** Approved and implemented; not committed or deployed. Checked in headless Chrome at 500 and 1920 px: both boxes keep their size, one player load, nothing loads with reduced motion. Pause off screen and real devices not tested.

## Goal
Replace the static left-hand speaker of the intro section (`src/images/icon-talking-speaker.svg`) with the looped Cavalry animation `raging speaker mouth short`.

## Asset (done)
`src/animations/intro-talking-speaker-v1.json`: 1264 × 1856, 60 fps, 1000 frames (16.7 s), 310 KB raw / 33 KB gzipped. Frame 0 matches the static icon. Loop confirmed clean by the user.

The raw Cavalry export renders wrong, so the file was edited after export:
- Attribute expressions are not exported. Applied per frame from the mouth height `h`: nose scale `min(1+(h-40)/200, 1.15)`, throat height `max(0, (h-46.86)*2.823)`.
- The teeth and throat masks are exported as static. Animated from the mouth size.
- Blue changed from `#0075FF` to `#0080FF`; length from 1001 to 1000 frames.

A new export from Cavalry needs the same edits again.

## Page changes
- `src/index.html`: wrap the left icon like the right one (`div.intro__icon.speaker` with the static `<img>` and an empty `.speaker__anim`, `aria-hidden="true"`).
- Same file, inline script: handle every `.speaker` instead of one. Each takes its JSON path and start frame from `data-` attributes (right: frame 80, left: frame 0). The player is loaded once and shared. Lazy loading, reduced motion, off-screen pause and static fallback stay as they are.
- `src/css/style.css`: no change expected.

## Verify
360 px and 1920 px size and position, both animations playing, pause off screen, nothing downloads with reduced motion.
