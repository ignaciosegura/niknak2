# AGENTS.md

Project: website for **Nik Nak Studio**, a creative sound design studio for videogames.

This file is the source of truth for project rules and decisions. Update it whenever a decision is made or changed.

## Status

- Design mockups: **delivered** for mobile (360) and desktop (1920), in `mockups/`. Do not invent visual design that the mockups do not show; ask instead.
- Tech stack: **under discussion**. No code is written until it is agreed (see "Tech stack" below).

## Core requirements

1. **Responsive, mobile first.** Base styles target small screens; larger breakpoints enhance them (`min-width` queries). Test on mobile viewports first.
2. **Hero background video, no audio.** The header (hero) has a background video that is always silent: no audio track in the file (strip it at encode time), and the element is `muted`, `autoplay`, `loop`, `playsinline`. Provide a poster image fallback, respect `prefers-reduced-motion`, and keep file size mobile-friendly (compressed, ideally multiple formats/resolutions).
3. **Playable audio reels.** The site includes audio reels that visitors can play. Audio must never autoplay. Only one reel plays at a time. Controls must be accessible (keyboard, labels), and files should be web-optimized with lazy loading/preload kept minimal.
4. **Cavalry animations, fully vector.** The site includes animations created in Cavalry, exported as vector graphics (no raster fallbacks baked into the animation). Export format and playback method (e.g. Lottie/SVG/other) are to be decided, and must preserve vector fidelity at any size.

5. **LLM-friendly info file.** The site ships a file for LLM agents (e.g. `/llms.txt`, Markdown) with a clear, accurate summary of the studio, services, reels and contact info. Keep it in sync with the site content.

### Hero video delivery

- **One video file**, 16:9 master (e.g. 1280×720 or 1920×1080). No separate mobile version.
- Cropping is done purely in **CSS**: the hero container has responsive rules (360 × 400 in the mobile mockup; 1920 × 1080 in the desktop mockup, which keeps that height). **No `aspect-ratio` on the hero**: it made the hero too tall on slightly wider devices (Galaxy Note, iPad Mini); its height comes from its content and the `<video>` uses `object-fit: cover` with `object-position: center`, so the sides are cropped on small screens. Keep the important action in the center square of the frame.
- The video is **20 seconds** long (loops). Size matters: target roughly 3-5 MB total (about 1.5-2 Mbps at 720p), and check it on throttled mobile connections.
- Markup: `<video muted loop playsinline poster="...">` with the poster image so the hero paints immediately.
- **Accessibility:** users with `prefers-reduced-motion: reduce` get a **static image** instead of the video (image supplied by the user, stored in `src/images/`). The video must not even download for them. A small script (in `src/js/main.js`) checks `matchMedia('(prefers-reduced-motion: reduce)')` before setting the video `src` and calling `play()`; otherwise only the static image is shown. Without JS, the static image is shown.
- The same static image can double as the poster.
- Images are served as **WebP, with no JPEG fallback** (supported by all current browsers; only very old ones like Safari before 14 / iOS before 14 lack it). The video `poster` attribute accepts a single URL anyway.
- Encode with audio stripped (`-an`), H.264 MP4 for compatibility, tuned for small size since mobile downloads the same file. Optional WebM/AV1 can be added later via `<source type>`.
- File in `src/video/` (e.g. `hero.mp4`); static image in `src/images/`.
- **Recommended export format** (DaVinci Resolve, Deliver page): MP4 / H.264 (Main or High profile), 1280×720 (16:9), same frame rate as the source, restricted to about 1,800 Kb/s (about 1.5-2 Mbps), key frame every ~2 s (48-60 frames), **Export Audio off** (no audio track), **Network Optimization on** (moov atom first, so playback starts before the download ends). Expect about 3.5-4.5 MB for ~17 s. File name: `nik-nak-hero-720.mp4` (changed media gets a new name). Length is whatever the source is (currently 16.7 s; ~20 s was only an approximation).
- Revisit two files only if the single file proves too heavy on mobile.

## Priorities

- **Fastest possible load times** is the top technical priority.
- **As little framework as possible.** Interactivity is limited to the items above (video, audio reels, Cavalry animations). Anything else needs justification.

## Scope

- One-page site, English only. No i18n. At most a few sub-pages.

## Tech stack

Decided:

- **Plain static HTML + CSS + minimal vanilla JS. No framework, no build step, no runtime dependencies.** Hand-written `index.html` (and the few sub-pages, if any).
- `llms.txt` is a hand-written Markdown file at the site root.

- **Hosting: SiteGround.** Deployed by plain SFTP.
- **Node.js is used only for deployment tooling** (a small script that uploads the site over SFTP). It is never part of the site, never shipped, and adds no runtime or build step to the site itself. Keep it in a separate folder (e.g. `scripts/`), with minimal dev dependencies.
- Deploy behavior: **upload only changed files** and **delete orphan remote files** (files on the server that no longer exist locally). No dry-run mode. Because deletion is automatic, the script must only ever touch the configured remote site directory, never above it, and must never delete anything outside it.
- Implemented in `scripts/deploy.js` (run `npm run deploy`; config in `.env`, see `.env.example`). Uses `ssh2-sftp-client`. Safeguards: refuses a shallow/relative `SFTP_REMOTE_DIR`, refuses to run if `src/` has no files, never deletes `.well-known` or `cgi-bin` at the remote root (host/SSL-managed), ignores `.DS_Store` and `.gitkeep`. Optional host key check via `SFTP_HOST_FINGERPRINT`.
- Change detection is deliberately simple: compare file size and modification time against the remote, with no manifest or hashing. Occasional unnecessary re-uploads (e.g. after a fresh checkout) are acceptable.
- **SVG optimization: the user's `svgoptimizer/`** (repo root, git-ignored, a Node wrapper around SVGO 1.2.2 with its `svg-optimize-default.json` settings) is run by hand on SVGs before they go into `src/images/`. It is local tooling only, like the deploy script: never committed, never deployed, no build step. Optimized files are checked visually against the originals. Run it with **`npm run svg -- [inputDir] [outputDir] [--watch]`** (`scripts/optimize-svg.js`; defaults to `svgoptimizer/input` → `svgoptimizer/output`; prints per-file size savings).
- **SiteGround SFTP setup (niknak.es):** host `ssh.niknak.es`, **port 18765** (not 22; port 21 is plain FTP and is not used). Login is the site's **SSH user** (`u173-...`) with an **SSH key** (created in Site Tools → Devops → SSH Keys Manager, stored at `~/.ssh/siteground`, passphrase in `.env`). The FTP accounts (e.g. `niknakstudio@niknak.es`) do not work over SFTP. Remote site dir: `/home/customer/www/niknak.es/public_html`. The host key is pinned via `SFTP_HOST_FINGERPRINT` (hex SHA256 of the ed25519 key). First deploy done on 2026-12-22; the old site was deleted by it.
- **Domains:** the site's public address is `niknakstudio.com`; `niknak.es` redirects to it permanently (301). Both are the same site, deployed to the `niknak.es` folder above. The secondary site "Test your speakers" will live at `niknakstudio.com/test-your-speakers/`, with `testyourspeakers.niknak.es` redirecting to it (set up in SiteGround).
- **"Test your speakers"** (`src/test-your-speakers/index.html`, with its own `test-your-speakers.css` and `.js`): one page, no scrolling. Each screen is a `<section class="screen">`; a link with class `go` pointing to a screen's id slides to it. Plan: `docs/plans/test-your-speakers.md`. **Do not deploy while it has the placeholder screen**: the deploy uploads all of `src/`. **Completion test:** `docs/test-your-speakers-checklist.md`, taken from the subsite's `llms.txt`; the project is done when every item passes, and both files are kept in sync.
- **Second screen** (plan: `docs/plans/test-speaker-audio-sync.md`, on hold until the user supplies the audio; no code before that): instructions and a **Play** button; the `mouth speaker solid` animation never plays by itself, its frame follows the audio's time. No loop; frame 0 when the audio ends. Same size and position as the first speaker, with the outline thinned to match. Reduced motion: audio plays, static image, no player.
- Never commit SFTP credentials. Read them from environment variables or an ignored local file (e.g. `.env`, listed in `.gitignore`).
- **Animations: Cavalry exports as Lottie JSON** in `src/animations/`, played with **lottie-web light build, SVG renderer** (self-hosted file, e.g. `src/js/lottie_light.min.js`; never the canvas renderer, which rasterizes). Player script and JSON are loaded lazily via `IntersectionObserver` when the animation nears the viewport, and playback pauses when off-screen. With `prefers-reduced-motion: reduce` (or no JS) a static frame is shown and the player is not downloaded. Enable gzip/brotli for `.json` and `.js` in `.htaccess`.
- **Lottie export rules (learned on the intro speaker):** Lottie ignores colour alpha, so make a fill invisible with **Fill Alpha = 0** (colour alpha 0 renders black). A parent shape renders **in front of** its children, so a parent must have no visible fill (or parent to a null). Crop the composition to the artwork and set the background alpha to 0. Use the exact site colours. A changed export gets a new file name once deployed. Player: lottie-web **5.13.0** light, `src/js/lottie_light.min.js`.
- **Lottie export limits (learned on the talking speaker):** Cavalry drops **attribute expressions** (the raw connected value is exported) and freezes **animated masks**. Keyframe or bake these in Cavalry, or edit the JSON after export, and always render the export with the site's player before using it.
- **More export limits (learned on the TV):** a mask moves with its layer, so scrolling a masked layer drags the mask along (move the shapes inside a still layer instead); shape strokes may export thinner than Cavalry draws them; fills and strokes with colour alpha 0 export black. Layers can end before the composition does and vanish at the loop. Check every frame across the loop point, not just a few. The TV's `tv-v1.json` was fixed by editing the JSON; a new export needs the same edits (see `docs/plans/tv-animation.md`).
- **More export limits (learned on the synth):** dashed strokes export solid (add the dash to the JSON), and animated paths and scales are baked at every frame (94 KB gzipped for the synth; 9.6 KB after reducing them to the original poses and merging the static layers). See `docs/plans/synth-animation.md`.
- **More export limits (learned on the raging speaker):** noise-driven motion loses keyframes in the export, so compare every frame with Cavalry's values and restore them. A JavaScript Shape stops drawing when its composition is duplicated; use plain keyframed shapes. See `docs/plans/test-speaker-animation.md`.
- **Flashing: no more than 3 colour flashes per second** in any animation (WCAG 2.3.1). Reduced motion is not enough protection.
- Animation complexity ceiling: the reference animation is `Raging speaker.json` (Lottie 5.12.2, 2400×2400, 60 fps, 1401 frames, 10 shape layers, no assets, no effects, no mattes, no expressions, ~286 KB raw / ~14 KB gzipped). No animation on the site will be more complex than that one.
- **Cavalry MCP (authoring tool, outside the repo).** Cavalry can be driven from Claude Code through Canva's Cavalry MCP bridge, installed **once per user, not per project**: bridge files in `~/.claude/mcp/cavalry/` (downloaded from the Cavalry site; replace that folder to update), registered under `mcpServers` in `~/.claude.json` (stdio, `node ~/.claude/mcp/cavalry/server/index.js`). Nothing about it lives in this repo, and it adds nothing to the site. Requirements: Cavalry must be running with its MCP server enabled (default, port 6768, IPv6 loopback only), and the first connection must be approved in Cavalry's dialog (secret in `~/.cavalry-mcp/fingerprint-claude-code`). Cavalry runs one scene at a time; check what is in it before building, and never touch the user's existing layers without asking.
- **Planned use:** some of the site's static vector graphics will later be replaced by looped Cavalry animations, exported as Lottie. Rules for those animations: loops must be seamless (the last frame is the one before the first); only features Lottie can carry (**no filters, track mattes or SkSL shaders**, which Lottie export drops); vector only, no raster images; stay within the complexity ceiling above.

## Project structure

**`src/` is the site root.** Its contents are exactly what gets deployed to SiteGround (the deploy script uploads `src/` and nothing else). Put `index.html`, `llms.txt`, CSS, JS, `.htaccess` and any sub-pages directly in `src/`. Nothing that must not be public (credentials, notes, tooling) may live inside `src/`.

Content is organized by type:

- `src/animations/` Lottie animations (Cavalry exports)
- `src/images/` images
- `src/audio/` audio reels
- `src/video/` hero video
- `src/fonts/` WOFF2 fonts

Deployment tooling lives outside the site, in `scripts/`.

`mockups/` (repo root, outside `src/`, never deployed) holds the design mockups as **SVG** (not PDF): one for mobile (`Mobile 360CSSpx.svg`, delivered; 360 × 2232, 1 unit = 1 CSS px; objects named by function via Affinity IDs) and one for desktop (`Desktop FullHD.svg`, delivered; 1920 × 4463, 1 unit = 1 CSS px; content column max 1600 px wide). Use them as the visual reference once they arrive. The hero photo is left out of the mockups to keep them small; the site keeps its own hero image. The mockups contain no embedded rasters except where noted. Mockup preparation rules (layer/group naming, live text, structure notes) are in `docs/design-guidelines.md`.

Note: git does not track empty folders. Add a `.gitkeep` to any folder that must exist before it has files.

## Fonts

- **Early local visual test only (not to be released): the original OTF/TTF files are used directly from `src/fonts/` via `@font-face`**, with no WOFF2 conversion or subsetting, and no license check. Before any public release: convert to subset WOFF2, keep only the used weights, move the originals out of `src/`. The rules below apply to the release version.

- **Righteous** (display), **Encode Sans Condensed** (text; replaces Gotham Narrow, which is no longer used) and **Open Sans Italic** (hero tagline only). Font files are supplied by the user.
- Self-hosted only, no third-party font requests. Serve as **WOFF2**, subset to the characters needed (English/Latin), with `font-display: swap` and `<link rel="preload">` for the critical ones.
- All fonts are open source (SIL OFL); no web license issue.
- Only include the weights actually used by the design.

Decided (audio):

- **Audio reels use the native `<audio controls>` element**, no custom UI, no library. The reels are showcase files of the studio's work; nothing plays without an explicit user action (no autoplay). Use `preload="none"` (or `metadata` at most), and a small script (in `src/js/`) pauses any other reel when one starts playing (only one at a time).

Decided (caching and compression):

- `src/.htaccess` enables brotli/gzip for text types only (HTML, CSS, JS, JSON, SVG, TXT). Video, audio, WebP and WOFF2 are already compressed and are left alone.
- Cache lifetimes: HTML and `llms.txt` 1 hour; CSS, JS and Lottie JSON 1 week; fonts, images, video and audio 1 year with `immutable`. **A changed media file must get a new filename**, otherwise returning visitors keep the old one.
- **No CDN for now.** Files rarely change; if a stale file ever needs clearing, purge the cache manually in SiteGround. Revisit if tests from far-away locations are slow.
- After first deploy, verify with `curl -I -H "Accept-Encoding: br,gzip"` that compression and `Cache-Control` headers are actually sent.

Open questions:

- Font conversion/subsetting details (see Fonts)

Record the final decisions here once agreed.

## Implementation workflow

- **Plan first, code later.** Every piece of work starts with a written plan. Do not write code until the user explicitly requests it.
- **Every plan needs explicit user approval before any coding starts.** Approval of one plan does not cover other plans or later changes to the plan; if the plan changes materially, get approval again.
- **Documentation lives in `docs/`** (repo root, outside `src/`, never deployed):
  - One plan document per task or feature (e.g. `docs/plans/hero-video.md`), stating goal, approach, files affected, open questions and approval status (draft / approved).
  - An implementation status document (e.g. `docs/status.md`) tracking what is planned, in progress and done. Update it as work progresses and whenever a plan is approved or completed.
  - A backlog (`docs/backlog.md`) with pending tasks not covered by an active plan. When a plan is finished, its leftover items move there.
- **Dropped sections live in `docs/sections/`**: storage for sections removed from the site that may be reused in a later version. One self-contained HTML file per section (e.g. `docs/sections/intro.html`) holding both its markup and its CSS (in a `<style>` block), with a header comment saying where it sat, how to put it back and which assets and scripts it uses. Their assets stay where they are unless the user says otherwise. Stored: `intro.html` (the two animated speakers and intro text, removed 2026-12-24; its assets and the speaker code in `main.js` are kept, the user has other uses planned for the assets).
- **Design information lives in `docs/design-guidelines.md`** (palette, typography, spacing, components). Record every future design decision there.
- Keep plans and status in sync with `AGENTS.md`: decisions made in a plan are recorded here once agreed.

## Code rules

- **No inline JavaScript in HTML pages**: no `<script>` blocks with code and no `on*` attributes. All JavaScript lives in external files in `src/js/` (site code in `main.js`), loaded from `<head>` with `defer`. Tidiness is preferred over the speed gained by inlining.

## General guidelines

- Accessibility: semantic HTML, keyboard navigation, alt text, sufficient contrast, reduced-motion support.
- Performance: heavy media (video, audio, animations) must not block first render; lazy-load below the fold.
- Keep dependencies minimal and justified.
- Confirm with the user before major architectural decisions.
- **Local server: whenever one is needed, use the npm `http-server`** (installed globally; not a project dependency): run **`npm start`** (runs `http-server src -a 127.0.0.1 -p 8000 -c-1`; `-c-1` disables caching). Don't use Python's or other servers. The page needs a server: opened straight from disk, the Lottie JSON does not load.
