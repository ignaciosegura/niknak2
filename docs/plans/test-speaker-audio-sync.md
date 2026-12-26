# Plan: "Test your speakers" second screen, speaker animation driven by audio

**Status: ON HOLD (2026-12-26), waiting for the audio file. Not approved; no code written.** No coding until the file is here.

## Goal
On the second screen, show the `mouth speaker solid` speaker with the same size and x/y position as the speaker on the first screen. The animation never plays on its own: the script sets its frame from the position of an audio file (supplied by the user). The rest of the screen is not designed yet and is not part of this plan.

## Feasibility: yes
The lottie-web player already in the site can show any frame on request (`anim.goToAndStop(frame, true)`), with `autoplay: false`. While the audio plays, the script reads `audio.currentTime` on every screen refresh (`requestAnimationFrame`), works out the frame and shows it. The animation follows the audio through pause, seek, replay and stalls, because it has no clock of its own.

Accuracy: within about one or two frames (17 to 33 ms) is what to expect, to be confirmed on real devices. Bluetooth headphones add delay that browsers compensate unevenly. If it is not good enough, the fallback is the Web Audio API clock, with the same mapping.

## Time to frame mapping
The composition is 60 fps, frames 0 to 1000 (16.7 s). In broad strokes: the mouth widens (0 to 100), opens (100 to 750), then closes while the nose scrambles (750 to 1000).

| Option | How | When it fits |
|---|---|---|
| **Cue list (proposed)** | A short list of `[audio second, frame]` pairs, straight lines between them | The audio was not cut to the animation, or has its own length. Two pairs give plain 1:1 |
| 1:1 | `frame = currentTime * 60` | The audio was made to the animation's timing |
| Loudness | Frame follows the audio's volume, measured in advance into a list | The mouth should "speak" with the sound |

The cue list lives in `test-your-speakers.js` and can be tuned by ear without a new export.

## Asset
New export: `src/animations/mouth-speaker-solid-v1.json`. The similar talking speaker (`intro-talking-speaker-v1.json`) needed edits after export, so expect the same here:
- Nose scale and throat height applied per frame (attribute expressions and connections may not export).
- Teeth and throat masks animated (they export frozen).
- Nose scramble compared frame by frame with Cavalry.
- Colours checked against the site's.

Every frame from 0 to 1000 is compared with Cavalry in the site's player.

Static image: `src/images/test-speaker-mouth.svg`, drawn from frame 0.

## Same size and position
- The second screen uses the same grid and speaker classes as the first, so the speaker box gets the same x, y and width at every screen size, including the wide layout. The first screen's text and button keep their space in the grid (the second screen's content is still unknown, so invisible copies or fixed grid rows stand in).
- The two cases have the same shape. The canvas is 103.3% of the box width (1264 / 1223.9 comp units), centred, so the case outlines line up.
- **Outline: matched to the first speaker** (decided). The export's outline is thinned from about 78 to 37 units, so the outer edges line up too. The Cavalry composition is not changed, so a new export needs this edit again.

## Page changes
- `src/test-your-speakers/index.html`: replace the placeholder title with the instructions, the Play button, the speaker (`data-anim`, `data-cues`) and an `<audio preload="none">`. A visually hidden title stays for focus and screen readers.
- `src/css/test-your-speakers.css`: share the first screen's layout rules; canvas size for the new speaker.
- `src/js/test-your-speakers.js`: loader shared by both speakers; audio-driven frames for the second. The loop stops when the audio pauses or ends. Leaving the screen pauses the audio. When it ends, frame 0 is shown.
- `src/audio/`: the user's file, web-optimised.

## Decisions (2026-12-26)
| | |
|---|---|
| Start | A **Play** button on the second screen, after instructions for the visitor. "GO, GO, GO!" only slides to the screen |
| End | The audio does not loop; the animation returns to frame 0 |
| Reduced motion | The audio plays, the static image stays, the player is not downloaded |
| Outline | Same thickness as the first speaker |

## Open questions
1. **The audio file**, and whether it was made to the animation's timing (decides the mapping).
2. **Instructions text and Play button:** wording, position and look (not in the mockups).
3. **Pause:** does the Play button also pause, or does the audio always run to the end?

## Verify
Box position and size equal on both screens at 360 × 700, 768 × 1024, 1024 × 768, 1920 × 1080 and 667 × 375. Frame matches audio time after play, pause, seek and replay. Nothing extra downloads before the second screen. Safari and iPhone, where audio start rules are strictest.
