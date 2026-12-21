# Implementation status

| Item | Plan | Status |
|---|---|---|
| Mobile layout (from `mockups/Mobile 360CSSpx.svg`) | [plans/mobile-layout.md](plans/mobile-layout.md) | Approved (2026-12-21), not started |
| Desktop layout | - | Blocked: mockup not delivered |
| Hero video | - | Not planned in detail yet |
| Audio reels | - | Not in mobile mockup |
| Cavalry animations | - | Not in mobile mockup |
| Deploy script | - | Decided in AGENTS.md |

## Deal with later
- **Contrast (WCAG AA)**: orange button text on grey (~2.3:1); blue #0080FF text on white and white on blue labels (~3.8:1).
- **Body font size**: 12 px body text is small for mobile (14-16 px suggested).
- **Email scrambling**: `banana@niknak.es` is plain text (contact section and footer); protect it from scrapers later.
- **Buttons** ("Tell me more", "Prove it"): go nowhere for now; decide destinations.
- **Gear and cables illustration**: contains two embedded PNGs by mistake; used as-is until the user provides a clean vector export.
- **Reels in the illustration**: static for now; maybe animated later.
- ~~Hero video~~ **done**: `src/video/nik-nak-hero-720.mp4` (3.7 MB, 1280×720, H.264 High, ~1.75 Mbps, 16.7 s, no audio, moov first). Only a harmless timecode track remains (remove in a future export if Resolve allows).
- **Fonts for release**: originals used as-is for the local test; convert to subset WOFF2, keep only used weights, move originals out of `src/`. All fonts are now SIL OFL (Righteous, Encode Sans Condensed, Open Sans), so no license issue.
- Navigation, audio reels, Cavalry animations, desktop mockup: not designed yet.
