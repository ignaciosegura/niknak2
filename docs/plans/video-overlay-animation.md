# Plan: open and close animation for the service video overlay

**Status: DONE (2026-12-25).** Approved with closing fading to 0% and no guarantee of automatic playback. Checked in headless Chrome (desktop: all closing routes, double click, reduced motion). Not committed or deployed; Safari, Firefox and mobile fullscreen on real devices not tested.

## Goal
The overlay appears and the video starts at once, which is confusing. Animate the overlay in, and start the video only when it has arrived. This is a deliberate exception to "as fast as possible".

## Behaviour
| | Open | Close |
|---|---|---|
| Duration | 1 s | 1 s |
| Size | 80% → 100%, from the centre | 100% → 80% |
| Opacity | 50% → 100% | 100% → 0%, then removed |
| Easing | ease-out (fast start, soft landing) | ease-in (the opposite curve) |
| Video | poster (or first frame, if there is none) shown, plays when the animation ends | pauses as soon as closing starts, last frame stays visible |

- The whole overlay animates as one piece: black background, video and close button. The page stays visible around it.
- **Loading starts at the click**, so the second of animation is also buffering time.
- **Closing while it is still opening** goes back from the current point, without a jump, in the time spent so far, and the video never starts.
- **All ways of closing** (close button, Esc, click on the black area) use the animation. A second Esc may close at once: browsers can force this.
- **Clicks on the black area are ignored while opening**, so a double click on the service button does not close the overlay again. The close button and Esc still work.
- **Reduced motion:** no animation; the overlay opens and closes at once, and the video stays paused, as now.
- **Mobile:** no change. The video goes straight to native fullscreen, which the browser only allows right after the tap.

## Approach
Two Web Animations API animations on the `<dialog>` (`transform` and `opacity` only), one to open and one to close. No library and no new files.

- `open()`: set `preload = 'auto'` and `src`, `showModal()`, start the animation; call `play()` when it finishes.
- `requestClose()` (new): pause the video, start the closing animation from the current state, call `dialog.close()` when it finishes. The close button, the black area and Esc (`cancel` event, default prevented) call it.
- The existing `close` handler still does the cleanup (remove `src`, return focus), and also cancels the animation and restores `preload="none"`.

**Playback:** browsers allow playback with sound only as a result of a click, and here `play()` comes a second later. If playback is refused, the overlay stays open, paused, and the visitor presses play. This is accepted (2026-12-25), so there is no workaround.

## Files affected
- `src/js/main.js`: the service videos block.
- `src/css/style.css`: no change expected.
- On completion: `docs/design-guidelines.md` (overlay section), `docs/plans/service-videos.md` (behaviour), `docs/status.md`.

## Checks
- Desktop Chrome, Safari and Firefox: open, video starts after the animation (or waits for a click), close by each route.
- Close halfway through opening; double click on the service button; reopen right after closing, and with the other video.
- Focus returns to the service button after closing.
- Reduced motion: no animation, video paused.
- Mobile: fullscreen as before; leaving it closes the overlay at once.
- No video bytes before the click; the download stops once closed.

## Open questions
None.
