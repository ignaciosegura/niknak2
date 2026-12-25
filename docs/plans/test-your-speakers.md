# Plan: "Test your speakers" secondary site, initial implementation

**Status: DONE (2026-12-25), local, not deployed.** Approved and built with a placeholder second screen. Checked in headless Chrome (all sizes and behaviours below) and Firefox (main sizes, slide, Back). Safari and real phones not tested.

## Goal
A small full-screen site related to the studio's site, for testing **both speakers and headphones**. The name stays "Test your speakers". The page never scrolls: a button takes the visitor from one screen to the next with a sideways slide.

This first step builds the first screen and the slide mechanism. The mockups (`mockups/Test Mobile 360CSSpx.svg`, `mockups/Test Desktop FullHD.svg`) show **only the first screen**; the rest need their own mockups and plan.

## Structure
Same rules as the main site: static HTML, CSS and a little vanilla JS, no library, no build step.

- **Address: `niknakstudio.com/test-your-speakers/`**, a folder inside `src/`. It uses the existing deploy, fonts, cube icon and `.htaccess` as they are.
- **Short address: `testyourspeakers.niknak.es`**, which redirects there (301). It is set up in SiteGround, not in the site's code.
- All links to files are relative, so the page works under either domain and locally.
- **One HTML page holds all the screens.** They sit side by side in a strip, and the strip moves. Adding a screen means adding one `<section>`.
- **The footer stays outside the strip**, so it does not move when the screens slide.
- The page has its own CSS and JS files. The main site's `main.js` expects the hero video and would fail here.

## Behaviour
| | |
|---|---|
| Direction | The next screen comes in from the right, the current one leaves to the left (matches the button's arrow) |
| Timing | 0.5 s, quadratic out, `cubic-bezier(0.5, 1, 0.89, 1)`, as in the video overlay |
| Browser Back / Forward | Move one screen (each screen has its own `#name` in the address) |
| Opening an address with a `#name` | Shows that screen directly, no slide |
| Keyboard and screen readers | Focus moves to the new screen's title; hidden screens cannot be reached (`inert`) |
| Reduced motion | The screen changes at once, no slide |
| Without JS | The screens stack vertically and the button is a normal link to the next one |
| Repeated clicks during a slide | Ignored |

## Layout
Values measured from the mockups, in CSS px:

| | Mobile (360 × 700) | Desktop (1920 × 1080) |
|---|---|---|
| Left margin | 20 | 100 |
| Title, Encode Sans Condensed 700 | 30, baseline at y 62 | 64, baseline at y 148 |
| Text, weight 500 | 14, line 17.5, 7 between paragraphs | 36, line 45, 20 between paragraphs |
| First text baseline | y 132 | y 270 |
| "Make. Them. Tell...", weight 500 | 14, baseline at y 272 | 36, baseline at y 640 |
| Button box | 128 × 31 at x 20, y 368 | 330 × 78 at x 200, y 761 |
| Button text, Open Sans Bold Italic | 18 | 47 |
| Arrow, right of the button | about 28 wide | about 73 wide |
| Speaker | 98 × 145, right edge at x 339, y 318 | 482 × 716, x 1226, y 192 |
| Footer | 60 tall, text 14 on two lines | 80 tall, text 20 on one line |

- Background: dark blue `#003777` (changed by the user after the build; it was `#0080FF`). The other colours are the existing ones: orange button and cube, black footer. New: light grey `#E4E4E4` for the speaker's outline.
- **Mobile layout below 1024 px, desktop from 1024 px**, as on the main site.
- **Desktop sizes scale with both width and height** (`min(1px, 100vw / 1920, 100svh / 1080)`), so everything fits in a laptop window without scrolling. Above 1920 × 1080 they stop growing and the content is centred.
- **Phones held sideways** (under about 480 px tall) use the desktop arrangement with small sizes.
- **If the text still does not fit** (large text settings, high zoom), that screen scrolls vertically. The alternative is cutting the text off.
- The button is drawn 31 px tall on mobile, but its touch area is at least 44 px.

## Differences from the mockups
- **Text corrections:** "frecuencies" → "frequencies"; the mobile version lacks the "?" after "Can YOU trust your speakers".
- The speaker follows the Cavalry version (thinner rings, larger woofer, wider eye), not the mockup.
- The button is drawn twice, one copy on top of the other. Only one is built.
- "Nik Nak Studio" in the footer links to the main site (not shown in the mockups).

## Files
New:
- `src/test-your-speakers/index.html`
- `src/css/test-your-speakers.css`
- `src/js/test-your-speakers.js`
- `src/images/test-speaker.svg`, taken from the mockup and written by hand as simple shapes (under 1 KB; `svgoptimizer/` was not on the machine)

- `src/fonts/OpenSans-Italic-Variable.ttf`: an Open Sans italic that includes bold. The mockup's button is heavier than `OpenSans-Italic.ttf`, the only one in the project (regular weight); its letter widths point to Bold Italic. Proposed: copy the variable Open Sans Italic already installed on the user's Mac for the local version, and cut it down to the bold letters needed when the fonts are converted for release.

Reused: Encode Sans Condensed 500 and 700, and `src/images/icon-cube.svg`.

Docs: `AGENTS.md` (the secondary site and its decisions) once approved; `docs/design-guidelines.md` and `docs/status.md` as work progresses. `src/llms.txt` gets an entry when the site is released.

## Steps
1. Extract and optimize the speaker.
2. First screen, mobile, then desktop, then sideways phones.
3. Slide mechanism, tested with a **plain placeholder as second screen**.
4. Checks below.

**Deploy warning:** `npm run deploy` uploads all of `src/`, so from step 1 on, deploying the main site would also publish this unfinished one. Until it is ready, do not deploy, or keep this work on a git branch.

## Checks
- Compare with the mockups at 360 × 700 and 1920 × 1080.
- No scrolling and nothing cut off at 320 × 568, 375 × 553 (iPhone SE with browser bars), 768 × 1024, 1024 × 768, 1366 × 650, 2560 × 1440 and 667 × 375 sideways.
- Slide, Back and Forward, reload on the second screen, double click, keyboard only, reduced motion, no JS, 200% zoom.
- Chrome, Safari and Firefox; real phones by the user.

## Not included
- The following screens and any test sounds.
- Speaker animation (Cavalry): added afterwards, see [test-speaker-animation.md](test-speaker-animation.md).
- Contrast: solved for the text by the dark blue background (about 11.6:1). White on the orange button is still about 3.2:1, as on the main site (backlog).

## Decided (2026-12-25)
- The following screens are left for later.
- Address and short address as above.
- One site for speakers and headphones.
- Fonts: Encode Sans Condensed for text, Open Sans italic for the button.
- The short address is spelled `testyourspeakers.niknak.es`. It redirects straight to the final address, not through `niknak.es`.
- `niknakstudio.com` and `niknak.es` are the same site (`niknak.es` redirects permanently to `niknakstudio.com`), so the deploy settings stay as they are.

## Open questions
None.
