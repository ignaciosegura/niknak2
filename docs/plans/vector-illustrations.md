# Plan: replace temporary raster illustrations with vectors

**Status: DONE (2026-12-22).** Optimized sizes: gear-and-cables 41.6 KB, icon-synthesizer 15.3 KB, illustration-mic 6.3 KB raw; pixel-compared against the originals (only anti-aliasing differences, largest 0.13% on icon-tv).

## Goal
The updated mockups (2026-12-22) contain no embedded rasters at all. Replace the temporary raster stand-ins on the site with clean vector SVGs extracted from the mockups, take the new synthesizer export (dotted line now a native SVG dash), and optimize all the SVG icons.

## Current state
| Site file | Problem | Source in the mockup |
|---|---|---|
| `src/images/mic-temp.webp` | Temporary raster (83 × 156) of the microphone next to the synth (desktop only) | `Desktop FullHD.svg`, group `Microphone` (vector: 133 paths, 4 circles, ~21 KB raw) |
| `src/images/gear-and-cables.svg` | Contains an embedded PNG (the mic and synth inside the illustration) | `image:-gear-and-cables` (vector: 239 paths, 9 circles, ~68-75 KB raw) |
| `src/images/icon-synthesizer.svg` | Old export (60 KB raw, dotted line as many small shapes) | `Desktop FullHD.svg`, `icon:-synthesizer` (36 paths, dotted line as one native dashed stroke, ~29 KB raw) |

Notes on the mockups (export of 2026-12-22, 10:27):
- The **hero photo was removed from the mockups only** to keep them small. The site keeps `src/images/maschine+aloy.webp` (poster, reduced-motion and no-JS image) unchanged.
- **Dotted lines are now native SVG strokes** in both mockups (synth icon and gear-and-cables): `stroke-dasharray` with dash = stroke width, gap = 2 × stroke width, round caps (on the path in desktop, inherited from the root in mobile). Same pattern in both files, no raster. The optimizer must keep `stroke-dasharray` and `stroke-linecap` intact (checked in the visual comparison).
- **Scale:** an intermediate export came out ×4.1667 (300 ÷ 72 DPI, an Affinity export problem). Fixed in the export of 2026-12-22 10:27: desktop `viewBox` 1920 × 4463, mobile 360 × 2232, so **1 unit = 1 CSS px** again. Extraction uses that export.
- Objects are named with `id="..."` (e.g. `id="image:-gear-and-cables"`), not `serif:id`, and each file is a single line. Extraction works from `id`.

## Approach

### 1. Extract
- Extract each group with its parent transforms applied into a standalone SVG with a tight `viewBox` (bounding box measured with the Inkscape CLI, `inkscape --query-all`, already installed).
- Source: the **desktop** mockup for all three (the mic only exists there; desktop is the larger and newer drawing). If the desktop and mobile versions of gear-and-cables differ in drawing (not just size), ask before choosing.
- Names: `illustration-mic.svg` (new), `gear-and-cables.svg` and `icon-synthesizer.svg` keep their names. The site has never been deployed, so no visitor has a cached copy. **After the first deploy, any changed image gets a new name** (one-year `immutable` cache, AGENTS.md).

### 2. Optimize with the user's `svgoptimizer` (`svgoptimizer/` in the repo root)
- The user's own tool: a Node script around **SVGO 1.2.2** that optimizes a whole folder (`npm run process -- --input <dir> --output <dir> [--settings <file>]`, run from `svgoptimizer/`). It sits at the repo root, outside `src/`, and is ignored by git (`svgoptimizer/*` in `.gitignore`), so it is never committed or deployed. It adds no build step and nothing to the site.
- Workflow: extracted/raw SVGs go into `svgoptimizer/input/nik-nak/`, the tool writes to `svgoptimizer/output/nik-nak/`, the results are checked and then copied to `src/images/`. Existing files in its `input/` and `output/` are not touched.
- Settings: its default `svg-optimize-default.json` (keeps `viewBox` and dimensions, `collapseGroups`, `convertPathData`, `convertTransform`, `mergePaths`, no colour conversion, no raster removal).
- Trial run on the current icons (2026-12-22, copies only; output not yet checked visually):

  | File | Raw before | Raw after | gzip after |
  |---|---|---|---|
  | `icon-synthesizer.svg` (old drawing) | 60.5 KB | 28.7 KB | 2.9 KB |
  | `gear-and-cables.svg` (old, with PNG) | 33.4 KB | 22.5 KB | 7.3 KB |
  | `icon-tv.svg` | 11.0 KB | 6.6 KB | 1.4 KB |
  | `logo.svg` | 10.6 KB | 5.3 KB | 2.0 KB |
  | other icons (5) | 2-6.6 KB | 1.4-3.7 KB | 0.5-1.0 KB |

- **Visual check, file by file:** render each original and optimized file side by side in a browser at 1× and at the largest size the site uses. If a file changes visibly, rerun it with a custom settings file (passed with `--settings`, kept in the scratchpad) that turns off the plugin at fault (most likely `mergePaths` or `convertPathData` precision).

### 3. Wire up
- `src/index.html`: mic `<img>` points to `images/illustration-mic.svg` (same `width`/`height` 83 × 156, `alt=""`, `loading="lazy"`). Update `width`/`height` of the mic, synth and gear images if the new `viewBox` ratios differ.
- CSS: no change expected (`.service__mic` stays hidden on mobile, so mobile still does not download it).
- Delete `src/images/mic-temp.webp`.

## Files affected
- `src/images/`: new `illustration-mic.svg`; replaced `gear-and-cables.svg`, `icon-synthesizer.svg`; optimized `icon-*.svg`, `logo.svg`; removed `mic-temp.webp`. `maschine+aloy.webp` unchanged.
- `src/index.html`: mic `src`, plus `width`/`height` where needed.
- `docs/backlog.md`: remove "Gear and cables illustration", "Microphone illustration", "SVG optimization", and the "embedded rasters" part of "Mockup fixes".
- `docs/status.md`: mark this plan done when finished.
- `docs/plans/mobile-layout.md`, `docs/plans/desktop-layout.md`: note that the temporary rasters were replaced.
- `AGENTS.md`: record that SVGs are optimized by hand with `svgoptimizer/` (git-ignored, not a build step; a second, local-only use of Node besides deployment) before they go into `src/images/`; the hero photo is not part of the mockups.
- `docs/design-guidelines.md`: export at 72 DPI so 1 unit = 1 CSS px; dashed lines must be plain centered strokes with a constant width so they export as `stroke-dasharray`, not raster.

## Decided with the user
- **Gear and cables size** (vector, ~68-75 KB raw before optimization, lazy-loaded below the fold): acceptable.
- **Mockup scale ×4.1667**: not intended, an Affinity export problem; fixed by the user in the 10:27 export. "1 unit = 1 CSS px" remains the rule.

## Open questions
- None.
