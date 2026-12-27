# Backlog

Pending tasks not covered by an active plan. Each one gets its own plan in `docs/plans/` (and user approval) before it is implemented. Remove items here once they are planned or done.

## Waiting for input
- **Navigation, audio reels, Cavalry animations**: not designed yet (not in the mobile mockup).
- **Quality Check video**: wire the "Tell me more" button (`href` + `data-video`) once `service-qa-1080.mp4` exists; add posters (`data-poster`) for both videos; the sound design button currently uses the 720p `sfx-reel-v1-720.mp4`.
- **Real-device tests** of the video popup (Android fullscreen/landscape, iPhone, keyboard).
- **Implementation button and video**: third service video (planned in [plans/service-videos.md](plans/service-videos.md)), pending the video itself.

- **Mockup fixes (user)**: mobile "How we work" label is 24 px (not 20); empty groups (`icon: sequencer`, `title: find us`, `subtitle: implementation`, `Synth icons`) in the desktop file.

## Test your speakers
- **Completion test**: [test-your-speakers-checklist.md](test-your-speakers-checklist.md).
- **Next screens**: need mockups and a plan; the second screen is a placeholder.
- **Before release**: replace the placeholder, check both `llms.txt` files against the finished test (written 2026-12-27), set up the `testyourspeakers.niknak.es` redirect in SiteGround, include its bold italic (Open Sans) in the font conversion.
- **Tablets held upright** use the phone sizes, so the page looks sparse there. Pending user decision.

## Design / accessibility
- **Contrast (WCAG AA fails)**: white button text on orange (~3.2:1, fails at the 16 px mobile size; OK at 20 px bold on desktop); blue `#0080FF` text on white and white text on blue labels (~3.8:1) at small/medium sizes.
- **Hero height**: since `aspect-ratio` was removed, the hero is ~332 px tall at 360 px (mockup: 400 px). Possible fix: `min-height: 25rem` on `.hero`. Pending user decision.
- **Reels in the illustration**: static for now; possibly animated (Cavalry) later.
- **Email scrambling**: `banana@niknak.es` is plain text (contact section and footer); protect it from scrapers without hurting accessibility.

## Before release
- **Fonts**: convert to subset WOFF2 (Latin), keep only used weights (Righteous 400, Encode Sans Condensed 500/700, Open Sans Italic 400), add `<link rel="preload">` for the critical ones, move the original TTF/OTF files out of `src/`. All SIL OFL, no license issue.
- **`.htaccess`**: compression and cache headers as decided in AGENTS.md; verify with `curl -I` after the first deploy.

## Notes
- Hero video `src/video/nik-nak-hero-720.mp4` contains a harmless timecode track; remove it in a future export if Resolve allows (new file name if the file changes).
