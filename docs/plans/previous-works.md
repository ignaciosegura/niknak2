# Plan: "Previous works" carousel

**Status: revision 4 APPROVED and implemented (2026-12-30).** Local, not committed or deployed. Checked in headless Chrome at 360, 1280 and 1920 (layout against both mockups, carousel, breakpoint crossing). Not tested: Safari, Firefox, real devices, screen readers. Revisions 1-3 were approved and the desktop carousel is implemented and committed (`57e812c`). Checked in headless Chrome at 1920 and 1280: layout against the mockup, auto-advance and rewind, pause/play, marker clicks, touch swipe (snap, one slide max, no wrap), reduced motion. Not tested: Safari, Firefox, real touch devices, screen readers. Mobile layout waits for its mockup (a temporary stacked slide is in place).

- Revision 2: the tabs became carousel markers, the section is an auto-advancing carousel, texts and links settled.
- Revision 3: markers moved below the slides (mockup updated); the current marker is the pause/play toggle; touch swipe.
- **Revision 4: both mockups updated.** Mobile gets the section as a plain list (no carousel); desktop markers are half as wide; every game gets a "what we did" credits line; desktop text drops from 30 to 24 px. Details in "Revision 4" below.
- Implementation notes (revision 3): the viewport spans the full page width, so slides enter and leave at the screen edges (each slide keeps the section padding). Markers are buttons with an invisible 8 px hit area around the pill. The keyboard-focus pause only applies to keyboard focus (`:focus-visible`), not to a mouse click on the button. The capsule originals were moved to `originals/capsules/` (repo root, not deployed).

## Revision 4

Sources: `mockups/Desktop FullHD.svg` (still 1920 × 5389) and `mockups/Mobile 360CSSpx.svg` (now 360 × 3477; section at y 1859-3132).

### Credits line (new, both layouts)
Under each game title, a line saying what we did, from the mobile mockup:

| Game | Credits |
|---|---|
| Chromatic Memories | Sound FX, foley, music, trailer music, FMOD implementation |
| Raven Quest | Music, trailer music |
| Bouncerback | Sound FX, music, Howler implementation |

(The desktop mockup's Bouncerback line says "Music" with a capital M; the mobile lowercase version is used.)

- Light blue **`#70BAFF`** (rgb 112,186,255; new colour token `--light-blue`), Encode Sans Condensed Medium 500. Decided 2026-12-30 instead of the mockup's `#66B5FF`, for contrast; the user will update the mockups.
- Markup: a `<p class="work__credits">` right after the `<h3>`, with a visually hidden "Our work: " prefix so screen readers get the meaning the colour gives sighted users.
- Also added to `llms.txt`.

### Desktop changes (at 1920)
| Element | Before | Now |
|---|---|---|
| Markers | 80 × 20, 40 apart | **40 × 20**, 40 apart (x 160, 240, 320), fully rounded |
| Title | top aligned with the image | unchanged (y 3400) |
| Credits | - | 24 px (line 30), light blue, top 60 below the title's top (y 3460) |
| Text | 30 px / 37.5, about 88 below the image top | **24 px / 30** (the site's body size, `--fs-body`), top at y 3520 (60 below the credits); **no bold first sentence**: all text in one weight |
| Button, section, image, markers' position | | unchanged |

`--fs-work-text` is dropped (the text uses `--fs-body`).

### Mobile layout (new, from the mockup at 360)
A plain list: the three games one below another, **no carousel, no markers, no auto-advance, no swipe**. All three are always visible.

| Element | Value |
|---|---|
| Section | full width, dark blue, label at 32 from the top |
| Title label | existing `.label` (24 px) |
| Item | image full content width (320 × 183 at 360), 20 below the label |
| Game title | Righteous 20, white, 12 below the image |
| Credits | light blue, 6 below the title |
| Text | white, about 20 below the credits; Encode Sans Condensed |
| Button | existing `.button`, **standard mobile size** (36 px, 16 px text; not the mockup's 27 px), about 16 below the text |
| Between items / bottom | **40** (the mockup's 28 / 39 / 31 were set by eye) |

Following the existing rules for mobile text (design guidelines): the mockup's 12 px Regular (400) text and credits are set at **14 px Medium (500)**, the site's normal body size and weight (Regular is not loaded).

### Carousel only on desktop
- The carousel runs only from 1024 px (`min-width: 64em`, the desktop breakpoint), checked with `matchMedia`. Below it, `main.js` leaves the list alone: no `inert`, no transform, no timer, markers hidden.
- When the window crosses the breakpoint (resizing, tablet rotation), the carousel is set up or taken down live: taking it down clears the timer, transform and `inert`; setting it up starts again on the first game.
- Touch swipe stays, for touch screens 1024 px and wider (e.g. a tablet in landscape). The revision 3 "mobile swipe" is no longer needed on phones.
- Without JS: unchanged (list on every width).

### Contrast
- Light blue `#70BAFF` on `#004483`: about **4.7:1**, passes WCAG AA for normal text on both layouts. (The mockup's `#66B5FF` was about 4.4:1, just under.)

### Implementation notes (revision 4)
- The long Chromatic Memories credits line wraps to two lines on both layouts (the mockups only show it on mobile at 12 px, where it fits one line); the text below moves down with it.
- Desktop section is 908 tall at 1920 (mockup 900): the bottom padding is 60 plus the markers' 8 px hit area, as left in the committed CSS.
- The user's committed tweaks to the game text (letter-spacing 0.06ex, mobile line height 1.4) are kept.

### Decisions (revision 4, 2026-12-30)
1. **No bold**: the game text is all in one weight (Medium 500, the site's normal body weight), on both layouts. The `<strong>` on the first sentence is removed (revisions 1-3 had it).
2. **Mobile button**: standard size.
3. **Mobile spacing**: 40 px between items and at the bottom of the section.
4. **Credits colour**: `#70BAFF`.

## Goal
A new section that shows three games we have worked on: **Chromatic Memories** (out on Steam), **Raven Quest** (coming soon on Steam) and **Bouncerback** (out on itch.io). It is a carousel that moves to the next game every 10 seconds. Each slide shows the game's capsule image, title, a short text and a button that opens its release page in a new tab. The section shows our work; it does not promote the games, so every slide has the same button text.

## Source
`mockups/Desktop FullHD.svg` (updated 2026-12-30; 1920 × 5389). The section sits between "How we work" and "How to find us", at y 3200-4100. The mockup shows the third slide (Bouncerback) as the current one.

### Measurements at 1920 (1 unit = 1 CSS px)
| Element | Value |
|---|---|
| Section | full width, 900 tall, background **`#004483`** (rgb 0,68,131: new colour, "Dark blue") |
| Title label "Previous works" | existing `.label` (blue box, white Righteous 48), top at 64 from the section top |
| Capsule image | x 160-1200 (**1040 × 596**), 60 below the label |
| Text column | x 1280-1760 (480 wide), 80 px gap from the image: the services grid (480 + 80) |
| Game title | Righteous 48, white, top aligned with the image |
| Text | Encode Sans Condensed 30 (line 37.5), white; first sentence bold (700), rest medium (500); about 50 below the title |
| Button | existing `.button` (orange), "Show me the game -->", bottom aligned with the image bottom |
| Markers | **below the slides**, 24 below the image; 3 pills, **80 × 20**, fully rounded (10 px radius), 40 px apart, left aligned with the image; **white**, current one **orange `#FF5200`**; no text, no icon |
| Bottom padding | 60 below the markers |

Sizes scale with `--u` like the rest of the desktop layout. New custom properties: `--dark-blue`, `--fs-work-title` (48), `--fs-work-text` (30; the body text elsewhere is 24).

## Content
Order as in the mockup. Steam texts are the Steam short descriptions (their length matches the Bouncerback text), grammar fixed. (Revisions 1-3 had the first sentence bold; dropped in revision 4.) The Bouncerback text is the itch.io one (same as the mockup).

| Game | Link | Text |
|---|---|---|
| Chromatic Memories | https://store.steampowered.com/app/2779280/ | **A visual novel about grief, memory and acceptance.** Nayara is a painter of memories: she digs into her clients' minds to change or even erase their memories. One day she realizes she has altered her own memory. What was so painful or unbearable that she wanted to forget it for good? |
| Raven Quest | https://store.steampowered.com/app/1215970/ | **Raven Quest is a little adventure on an island where a terrible curse is turning everyone into crows.** Get lost in this land of strange ruins and creatures and find the solution to all this mess. |
| Bouncerback | https://manfromspacemusic.itch.io/bouncerback | **Bouncerback is a retro-inspired 2D video game that challenges the player on speed, precision and concurrent attention.** It builds on the lessons of old arcade machines and hand-held consoles: rules you get in seconds, fast paced and challenging gameplay. Every level is a challenge and every high score is an opportunity to do better. |

Grammar fixes: Raven Quest "is transforming into crows by a terrible curse" → "a terrible curse is turning everyone into crows", "to find the solution of" → "and find the solution to". Bouncerback: "consoles: Rules" → "consoles: rules". Chromatic Memories needs none.

Button text on all three: "Show me the game -->".

## Carousel behaviour
| | |
|---|---|
| Start | first slide (Chromatic Memories), playing |
| Auto-advance | every **10 s** (`CAROUSEL_INTERVAL_MS = 10000`) |
| Next slide | slides **left** (new slide comes in from the right), **0.3 s**, ease-in-out (`CAROUSEL_SLIDE_MS = 300`) |
| Last → first | the track slides **right**, back past the middle slide to the first, in **0.3 s** too (`CAROUSEL_REWIND_MS = 300`), so it looks twice as fast. Own constant, so it can be tuned apart from the normal slide |
| What slides | the whole slide (image, title, text, button). Title label and markers stay put |

### Markers
- **Another marker**: slides to that game (left if it is further on, right if earlier, `CAROUSEL_SLIDE_MS`) and restarts the 10 s timer. If the carousel was paused, it plays again (the timer restart means playing).
- **The current (orange) marker**: pause/play toggle. Paused: no auto-advance until it is clicked again (or another marker is clicked). Playing again restarts the 10 s timer.
- No icon for now, so paused and playing look the same; an icon may be added later. Screen readers hear the state (see Accessibility).
- With an explicit pause control, the carousel does **not** pause on mouse hover (a hover pause would also stop the timer the marker click just restarted, since the pointer is over the section).

### Automatic pauses (on top of the toggle; they do not change it)
- While the section is off-screen (`IntersectionObserver`) and while the browser tab is hidden. The timer restarts from 10 s when it is back.
- While keyboard focus is inside the current slide (on its button): otherwise the slide would move away and the focus would be lost. Focus on the markers does not pause.

### Touch swipe (mobile, and any touch screen)
- The track follows the finger horizontally while dragging.
- On release it **snaps to the closest slide** (the one that covers more of the viewport), in `CAROUSEL_SLIDE_MS`. No partial positions are ever left.
- One swipe moves **at most one slide**. At the first and last slide the track does not wrap: dragging past the edge is held back and snaps back.
- A swipe restarts the 10 s timer (unless paused by the toggle).
- Vertical scrolling still works (`touch-action: pan-y`); a gesture counts as a swipe only if it starts mostly horizontal. A drag of a few pixels is a tap, so the slide's button still works.
- Touch only (Pointer Events, `pointerType === 'touch'`); no mouse dragging.

### Reduced motion and no JS
- `prefers-reduced-motion: reduce`: starts **paused**, and slides switch at once (no sliding), also on swipe release. The current marker can start auto-advance, which then also switches at once.
- No JS: the three games are shown one below another; markers hidden.

The three constants sit together at the top of the carousel code in `main.js`; the script passes the times to CSS through custom properties, so the times live in one place.

## Approach

### Markup (`src/index.html`)
```html
<section class="works" aria-labelledby="works-title" aria-roledescription="carousel">
  <h2 id="works-title" class="label">Previous works</h2>
  <div class="works__viewport">
    <div class="works__track" aria-live="off">
      <article class="work" role="group" aria-roledescription="slide" aria-label="1 of 3: Chromatic Memories">
        <img class="work__image" src="images/capsules/capsule-chromatic-memories-v1.webp" alt="Chromatic Memories capsule art" width="616" height="353" loading="lazy">
        <div class="work__body">
          <h3 class="work__title">Chromatic Memories</h3>
          <p><strong>A visual novel about grief, memory and acceptance.</strong> ...</p>
          <a class="button" href="https://store.steampowered.com/app/2779280/" target="_blank" rel="noopener">Show me the game <span aria-hidden="true">--&gt;</span><span class="visually-hidden"> (opens in a new tab)</span></a>
        </div>
      </article>
      ...
    </div>
  </div>
  <div class="works__markers" hidden>
    <button type="button" aria-current="true" aria-label="Pause carousel"></button>
    <button type="button" aria-label="Show Raven Quest"></button>
    <button type="button" aria-label="Show Bouncerback"></button>
  </div>
</section>
```

- Slides that are not shown get `inert`, so their links cannot be tabbed to or read.
- `aria-live` is `off` while playing (no announcement every 10 s) and `polite` while paused or after a marker click or swipe.
- The markers are real buttons with a visible `:focus-visible` outline. Marker DOM order follows the slides; the markers come after the slides, as in the mockup.

### Script (`src/js/main.js`, about 100 lines, no library)
- On load: show the markers, turn the stacked slides into a track, set `inert` on slides 2 and 3, start the timer (unless reduced motion).
- `goTo(index, duration)`: set the track's transition time, move it with `transform: translateX(-index × 100%)`, update the markers (`aria-current`, labels) and `inert`.
- Timer: one `setTimeout`, restarted after each move; stopped by the toggle and the automatic pauses.
- Swipe: Pointer Events on the viewport; while dragging, the track's transition is off and its offset follows the finger; on release, `goTo(closest)`.

### CSS (`src/css/style.css`)
- `.works`: dark blue background, white text, `--pad-x` side padding.
- `.works__viewport`: `overflow: hidden`, `touch-action: pan-y`. `.works__track`: flex row, each slide 100% wide; `transition: transform var(--slide-time) ease-in-out`.
- Markers: 80 × 20 pills (scaled with `--u`), white, current one orange.
- Desktop (`min-width: 64em`): `.work` is a 2-column grid (1040 + 480, 80 gap); `.work__body` is a flex column with the button pushed to the bottom (`margin-top: auto`).
- Mobile: a temporary stacked slide (image, title, text, button) until the mobile mockup arrives; then it follows the mockup. The viewport takes the height of the tallest slide, so the markers and the page below do not jump.

### Images
- The capsules in `src/images/capsules/` (616 × 353; PNG for Bouncerback, JPEG for the others) are used as they are for now; better ones may replace them later.
- Convert to WebP (AGENTS.md: WebP only), lowercase names without spaces, versioned: `capsule-chromatic-memories-v1.webp`, `capsule-raven-quest-v1.webp`, `capsule-bouncerback-v1.webp`. The originals move out of `src/` (they must not be deployed).
- They are shown up to 1040 wide (1.7× their size) and will look a bit soft on desktop until they are replaced.
- All three load lazily when the section nears the viewport (small files, so no per-slide loading).

### Other files
- `src/llms.txt`: new "Previous works" section with the three games, their status and links.
- `docs/design-guidelines.md`: the new colour, the marker component, the section layout and the carousel timing.
- `AGENTS.md`: desktop mockup size (now 1920 × 5389); the carousel decisions.
- `docs/status.md`, `docs/backlog.md` (pause/play icon on the current marker; mobile layout).

## Accessibility notes
- Contrast: white text and white markers on `#004483` about 10:1; orange marker on it about 3:1 (just at the 3:1 minimum for interface parts); orange against white markers about 3.2:1.
- **WCAG 2.2.2 (Pause, Stop, Hide)** is met by the current marker's pause/play toggle. Without an icon, sighted users have no visual clue that it pauses; screen readers hear "Pause carousel" / "Play carousel". The icon is in the backlog.
- Keyboard: Tab reaches the current slide's button, then the three markers; Enter/Space activates them.

## Open questions
See "Open questions (revision 4)" above.
