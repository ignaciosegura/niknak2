# Plan: service videos (popup player)

**Status: APPROVED (2026-12-22).** Implemented as a local proof of concept: popup + mobile fullscreen in `src/index.html` and `src/css/style.css`. Both buttons are wired: Creative sound design to `video/sfx-reel-v1-720.mp4` and Quality Check to `video/qa-example-v1-720.mp4` (added 2026-12-28; 720p, H.264 + AAC 256 kb/s stereo, 98 s, 20.9 MB, moov first). No posters yet. Real-device checks pending.

## Goal
The buttons in the Services section ("Tell me more", "Prove it") open a showcase video in a popup. No YouTube, no Vimeo, no third-party player: the videos are self-hosted and played with the browser's native player.

## Decided with the user
- **Popup** over the page, **desktop only**. Design: `mockups/video overlay.svg` (see "Overlay design"). On mobile there is no overlay: the video goes straight to fullscreen.
- **Playhead/controls: the browser's default** (`<video controls>`), for now. No custom UI.
- **Up to three videos**, two for now (Quality Check, Creative sound design). Implementation gets a button and a video later. Each is **30 s to 1 min**.
- **Mobile:** the video tries to go **fullscreen in landscape**.

## Approach

### Hosting and files
- Self-hosted on SiteGround in `src/video/`. No account, no tracking, no cookie banner, no external requests.
- **Unlike the hero, these videos keep their audio** (the sound is the product).
- One file per video: **MP4 / H.264, 1080p (16:9), about 4 Mb/s video, AAC 256 kb/s stereo, Network Optimization on** (moov atom first, so playback starts while downloading). Expect about 15-30 MB per video. Exact settings in "Export settings (DaVinci Resolve)" below.
- One **poster image per video** (WebP, `src/images/`), shown in the popup while the video loads.
- File names include the resolution and change whenever the file changes (one-year `immutable` cache, as decided in AGENTS.md): e.g. `service-qa-1080.mp4`, `service-sound-design-1080.mp4`, `service-qa-poster.webp`.
- If 1080p proves too heavy on mobile, add a 720p version and choose it by screen size when the popup opens. Not now.

### Markup
- Each button becomes a real link to its MP4: `<a class="button" href="video/service-qa-1080.mp4" data-video data-poster="images/service-qa-poster.webp">`. **Without JS**, the link opens the video in the browser's own player, so it still works.
- One shared `<dialog>` at the end of `<body>`: a title (visually hidden or visible, depending on the final design), a close button, and an empty `<video controls playsinline preload="none">`.

### Behaviour (small vanilla JS, inline or `js/video-popup.js`, ~40 lines)
- **Click on a button:** cancel the link, set the video `src` and `poster`, set the dialog's accessible name to the service name, `showModal()`, then `play()` (since 2026-12-25, after a 0.5 s opening animation on desktop; see [video-overlay-animation.md](video-overlay-animation.md)). Nothing downloads before the click. Because the click is a user action, playback with sound is allowed.
- **Close:** close button, Esc (native in `<dialog>`) or click on the backdrop. Closing pauses the video, removes its `src` and calls `load()` so the download stops. Focus returns to the button that opened it (native in `<dialog>`).
- **Only one thing plays at a time:** when a service video starts, any playing audio reel pauses, and vice versa (same rule as the audio reels, one shared `play` listener on the document).
- **Mobile fullscreen landscape** (only on touch devices with a small screen, e.g. `matchMedia('(pointer: coarse) and (max-width: 1023px)')`):
  - **Android / Chrome:** `video.requestFullscreen()`, then `screen.orientation.lock('landscape')`. Both are called right after the click.
  - **iPhone / Safari:** no element fullscreen and no orientation lock. Use `video.webkitEnterFullscreen()` (Apple's native fullscreen player); it rotates with the device, so the user turns the phone. Landscape cannot be forced on iOS.
  - If the browser refuses either call, the popup simply stays as it is (no error shown).
  - **Leaving fullscreen on mobile closes the popup** and stops the video (otherwise the user would be left with a small popup to close by hand).
- **Reduced motion (agreed):** the video never autoplays inside the popup for users with `prefers-reduced-motion: reduce`; it opens paused with the poster, and they press play.
- **Captions (agreed):** none. The videos have no speech.

### Overlay design (from `mockups/video overlay.svg`, 1920 × 1080 viewport, desktop)
- **Backdrop:** covers the whole viewport, **opaque black**, with **32 px rounded corners** (the mockup shows the rounded shape; as a `<dialog>` this is a full-viewport box with `border-radius: 32px`).
- **Video area:** 16:9, **1720 × 967.5** at x=100, y=56.25, i.e. **inset 100 px left/right (~5.2% of width) and 56.25 px top/bottom (~5.2% of height)**, centered. Implemented as `width: min(calc(100vw - 200px), calc((100vh - 112.5px) * 16 / 9))` so it keeps 16:9 on any desktop window. Also opaque black (letterbox colour behind the video).
- **Controls:** browser default, overlaid at the bottom of the video area (the mockup's grey bar is only a placeholder, 1680 × 40 at y=960).
- **Backdrop and video-area colour:** black `#000000` (the SVG default fill, from the palette), **opaque** (translucency was distracting; changed 2026-12-22).
- **Close button:** round, **40 px** diameter, orange `#FF5200` with a 2 px Dark Orange `#9A3100` outline and a white ×. Centre at (1880, 40) in the 1920 × 1080 mockup, i.e. **top-right corner of the overlay, outside the video area**, 40 px from the top and right edges. `aria-label="Close video"`. Positioned relative to the overlay, so it stays in the corner at any window size.

### Desktop vs mobile
- **Desktop** (`(pointer: fine)` or width ≥ 1024 px): the `<dialog>` overlay above.
- **Mobile** (`(pointer: coarse) and (max-width: 1023px)`): the dialog is not shown. The click goes to the fullscreen path below, using a video element kept inside the (closed-looking) dialog or a hidden one; the implementation detail is decided while coding, the user-visible result is just the native fullscreen player.

### Export settings (DaVinci Resolve)
Deliver page → Render Settings → **Custom Export**.

**Video tab**
| Setting | Value |
|---|---|
| Format | MP4 |
| Codec | H.264 (or H.264 hardware encoder if available; same settings) |
| Resolution | 1920 × 1080 HD |
| Frame rate | Same as the timeline (do not convert) |
| Quality | **Restrict to 4000 Kb/s** |
| Encoding profile | High |
| Key frames | Every **48-60 frames** (about 2 s; 48 at 24 fps, 60 at 30 fps) |
| Frame reordering | On (default) |
| Network Optimization | **On** (in Advanced Settings on some versions) |
| Data levels | Auto / Video |
| Color space / gamma tag | Same as project. If the export looks washed out in Safari/QuickTime on a Mac, set the gamma tag to Rec.709-A and export again |

**Audio tab**
| Setting | Value |
|---|---|
| Export Audio | **On** |
| Codec | AAC |
| Data rate | **256 Kb/s** |
| Sample rate | 48 kHz |
| Output track | Main / Bus 1, **Stereo** (2 channels) |

**File tab**
- File names: `service-qa-1080.mp4`, `service-sound-design-1080.mp4` (later `service-implementation-1080.mp4`). A changed video gets a new name (e.g. `service-qa-1080-v2.mp4`).

**Loudness (suggestion):** about **-16 LUFS integrated, true peak ≤ -1 dBTP**, the same for all videos, so they play at a comfortable, consistent level on laptops and phones and AAC encoding does not clip.

**Expected size:** about 4.3 Mb/s total → ~16 MB for 30 s, ~32 MB for 1 min. If a file comes out much larger, check that "Restrict to" was applied.

**Poster:** one still per video, from a representative frame (Resolve: right-click the viewer → Grab Still, then export it from the Gallery as PNG). It gets converted to WebP (1920 × 1080, quality ~80) when added to the site; file names `service-qa-poster.webp`, `service-sound-design-poster.webp`.

### Caching and compression
- Nothing new: MP4 and WebP are already covered by the one-year `immutable` rule and are not compressed by `.htaccess`.

## Files affected
- `src/index.html`: button `href`/`data-*` attributes, the `<dialog>`, the script.
- `src/css/style.css`: dialog overlay styles (from the mockup).
- `src/video/`, `src/images/`: the videos and posters (supplied by the user).
- `src/llms.txt`: mention the showcase videos.
- `docs/design-guidelines.md` (overlay design above), `docs/status.md`, `docs/backlog.md`, `AGENTS.md` (decisions, once approved).

## Checks
- Keyboard only: open with Enter, controls reachable with Tab, Esc closes, focus returns to the button.
- Android Chrome and iPhone Safari (real devices if possible): fullscreen, landscape on Android, closing on fullscreen exit.
- Desktop Chrome, Firefox, Safari: popup, backdrop click, one-at-a-time with an audio reel.
- No JS: links open the MP4.
- DevTools network: no video bytes before the click; download stops on close. Throttled "Fast 4G": time to first frame.

## Open questions
None. (Captions: none, no speech. Export: 1080p settings above. Reduced motion: opens paused.)
