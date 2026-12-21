# Plan: service videos (popup player)

**Status: DRAFT (2026-12-21).** Awaiting user approval. No code until approved.

## Goal
The buttons in the Services section ("Tell me more", "Prove it") open a showcase video in a popup. No YouTube, no Vimeo, no third-party player: the videos are self-hosted and played with the browser's native player.

## Decided with the user
- **Popup** over the page. Its visual design comes later from the user; until then it gets a minimal, neutral placeholder style (see "Placeholder style").
- **Up to three videos**, two for now (Quality Check, Creative sound design). Implementation gets a button and a video later. Each is **30 s to 1 min**.
- **Mobile:** the video tries to go **fullscreen in landscape**.

## Approach

### Hosting and files
- Self-hosted on SiteGround in `src/video/`. No account, no tracking, no cookie banner, no external requests.
- **Unlike the hero, these videos keep their audio** (the sound is the product).
- One file per video: **MP4 / H.264, 1080p (16:9), about 4 Mb/s video, AAC 256 kb/s stereo, Network Optimization on** (moov atom first, so playback starts while downloading). Expect about 15-30 MB per video. Keep the source frame rate and a keyframe every ~2 s.
- One **poster image per video** (WebP, `src/images/`), shown in the popup while the video loads.
- File names include the resolution and change whenever the file changes (one-year `immutable` cache, as decided in AGENTS.md): e.g. `service-qa-1080.mp4`, `service-sound-design-1080.mp4`, `service-qa-poster.webp`.
- If 1080p proves too heavy on mobile, add a 720p version and choose it by screen size when the popup opens. Not now.

### Markup
- Each button becomes a real link to its MP4: `<a class="button" href="video/service-qa-1080.mp4" data-video data-poster="images/service-qa-poster.webp">`. **Without JS**, the link opens the video in the browser's own player, so it still works.
- One shared `<dialog>` at the end of `<body>`: a title (visually hidden or visible, depending on the final design), a close button, and an empty `<video controls playsinline preload="none">`.

### Behaviour (small vanilla JS, inline or `js/video-popup.js`, ~40 lines)
- **Click on a button:** cancel the link, set the video `src` and `poster`, set the dialog's accessible name to the service name, `showModal()`, then `play()`. Nothing downloads before the click. Because the click is a user action, playback with sound is allowed.
- **Close:** close button, Esc (native in `<dialog>`) or click on the backdrop. Closing pauses the video, removes its `src` and calls `load()` so the download stops. Focus returns to the button that opened it (native in `<dialog>`).
- **Only one thing plays at a time:** when a service video starts, any playing audio reel pauses, and vice versa (same rule as the audio reels, one shared `play` listener on the document).
- **Mobile fullscreen landscape** (only on touch devices with a small screen, e.g. `matchMedia('(pointer: coarse) and (max-width: 1023px)')`):
  - **Android / Chrome:** `video.requestFullscreen()`, then `screen.orientation.lock('landscape')`. Both are called right after the click.
  - **iPhone / Safari:** no element fullscreen and no orientation lock. Use `video.webkitEnterFullscreen()` (Apple's native fullscreen player); it rotates with the device, so the user turns the phone. Landscape cannot be forced on iOS.
  - If the browser refuses either call, the popup simply stays as it is (no error shown).
  - **Leaving fullscreen on mobile closes the popup** and stops the video (otherwise the user would be left with a small popup to close by hand).
- **Reduced motion:** the video never autoplays inside the popup for users with `prefers-reduced-motion: reduce`; it opens paused with the poster, and they press play. (Opening it is their explicit choice, but autoplay of motion still deserves respect.)

### Placeholder style (until the user's design)
- Dark translucent backdrop, video centered at up to 90% of the viewport width/height keeping 16:9, plain close button (×, with `aria-label="Close video"`) in the top-right corner. Uses existing palette tokens only. Recorded as temporary in `docs/design-guidelines.md`.

### Caching and compression
- Nothing new: MP4 and WebP are already covered by the one-year `immutable` rule and are not compressed by `.htaccess`.

## Files affected
- `src/index.html`: button `href`/`data-*` attributes, the `<dialog>`, the script.
- `src/css/style.css`: dialog placeholder styles.
- `src/video/`, `src/images/`: the videos and posters (supplied by the user).
- `src/llms.txt`: mention the showcase videos.
- `docs/design-guidelines.md`, `docs/status.md`, `docs/backlog.md`, `AGENTS.md` (decisions, once approved).

## Checks
- Keyboard only: open with Enter, controls reachable with Tab, Esc closes, focus returns to the button.
- Android Chrome and iPhone Safari (real devices if possible): fullscreen, landscape on Android, closing on fullscreen exit.
- Desktop Chrome, Firefox, Safari: popup, backdrop click, one-at-a-time with an audio reel.
- No JS: links open the MP4.
- DevTools network: no video bytes before the click; download stops on close. Throttled "Fast 4G": time to first frame.

## Open questions
1. **Captions:** do the videos contain speech or narration? If so, they need WebVTT captions (`<track>`). If they are sound design only, a short text description next to the button may be enough.
2. **Export:** is 1080p / ~4 Mb/s / AAC 256 kb/s acceptable, or do you prefer a smaller 720p file?
3. **Reduced motion:** OK to open the video paused for those users (instead of playing right away)?
