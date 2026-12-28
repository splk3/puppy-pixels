# Puppy Pixels

A mobile-first 2D color-matching pixel-eating puzzle game built with TypeScript, HTML5 Canvas, Tailwind CSS v4, and Vite — ready to wrap for Android with Capacitor.

Tap queued puppies to send them into the 4 active slots. Each active puppy extends a stretchy cartoon tongue to lick, pull, and eat exposed outer-perimeter pixels matching its color from all four sides of the `48×48` board until its capacity counter hits zero.

## Features

- **48×48 Pixel Board & 360° Perimeter Peeling**: Pixels are targetable whenever at least one cardinal neighbor (up, down, left, right) is empty/eaten or outside the grid boundary. Exposure updates dynamically as blocks are eaten so inner layers peel away naturally from all sides.
- **3 Procedural Starter Portraits**: Built-in runtime vector art drawn onto offscreen HTML5 Canvases — **Sunny Corgi**, **Berry Frenchie**, and **Minty Pup** — with expressive eyes, floppy/pointy ears, rosy cheeks, tongue-out smiles, collars, and patterned backgrounds.
- **Custom Photo Upload & Drag-and-Drop**: Supports PNG, JPG, and WebP images via file picker or drag-and-drop. Images are contain-fitted onto an offscreen `48×48` canvas (`imageSmoothingEnabled = false`). Uploads with transparency are composited over white; otherwise transparent padding is ignored (`alpha < 128`).
- **Color Thief v3+ Palette Pipeline**: Extracts up to 6 dominant colors using `colorthief`, maps every opaque pixel by Euclidean RGB distance, deduplicates near-identical hues, and merges tiny clusters (`< 15 px`) into their nearest remaining neighbor (with a histogram fallback for degenerate 1-color images).
- **100% Solvable Balanced Puppy Deck**: Splits each color's exact pixel count into randomized capacities strictly between `15` and `25` (for counts `≥ 30`; even split for `26–29`) so total capacity equals total pixels, then Fisher-Yates shuffles with smart opening seeding (`≥ 2` of the first 4 queued puppies match exposed perimeter colors).
- **4 Active + 4 Queue Slots & Stalemate Grace**: Simultaneous multi-puppy auto-targeting with cell reservation, snappy ~115 ms lick cadence, celebrating slot exits, and a `0.8s` pulsing "stuck" reaction (amber/red slot outline, worried brows, sweatdrop) before the Game Over modal.
- **Unified DPR-Scaled Canvas & Cartoon Animations**: Single `requestAnimationFrame` canvas renders the beveled `48×48` board, glowing exposed perimeter rims, tinted cartoon puppies (`pointy`, `floppy`, `curly` breeds), outward-bowing quadratic Bézier tongues carrying detached blocks, and crumb/star/heart particle bursts.
- **Mobile-First HUD, Native Modals & Offline Audio**: `100dvh` overflow-locked viewport (canvas-only touch gesture suppression, pinch zoom outside the canvas), safe-area insets, high-contrast SVG HUD controls, single-line toasts, native `<dialog>` modals, keyboard shortcuts (`1–4`), and synthesized Web Audio API SFX + optional `navigator.vibrate` haptics with a mute toggle.
- **Capacitor Android Ready**: Vite outputs relative `./assets/` paths to `dist/`, configured via `capacitor.config.ts` (`webDir: 'dist'`).

## Tech Stack

- **Language & Build**: TypeScript (strict), Vite 7
- **Rendering & UI**: HTML5 Canvas 2D, Tailwind CSS v4 (`@tailwindcss/vite`), native `<dialog>`
- **Color Extraction**: Color Thief v3+ (`colorthief`)
- **Testing**: Vitest 3
- **Mobile Packaging**: Capacitor 7 (`@capacitor/core`, `@capacitor/cli`)

## Repository Structure

```text
puppy-pixels/
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Unit tests, build & browser tests on non-main pushes
│       ├── pages.yml               # Build & publish GitHub Pages on main pushes
│       └── super-linter.yml        # Repository lint checks on pushes and PRs
├── index.html                      # Mobile-first shell, HUD & native <dialog> modals
├── capacitor.config.ts             # Capacitor Android configuration (webDir: 'dist')
├── vite.config.ts                  # Vite config with base: './' and Tailwind v4 plugin
├── tsconfig.json                   # Strict TypeScript configuration
├── package.json
└── src/
    ├── main.ts                     # App bootstrap wiring engine, renderer, audio & HUD
    ├── style.css                   # Tailwind v4 imports, viewport lock & dialog styles
    ├── types.ts                    # Shared contracts (PaletteColor, GridCell, PuppyUnit, etc.)
    ├── pipeline/
    │   ├── colorUtils.ts           # Hex/shading helpers, WCAG contrast & RGB distance
    │   ├── starterArt.ts           # Procedural 384×384 starter puppy portrait generator
    │   ├── quantizePixels.ts       # Pure RGBA quantization & tiny-cluster merging
    │   ├── deckGenerator.ts        # Balanced 15–25 deck partitioner & smart opening seed
    │   └── imagePipeline.ts        # Color Thief v3+ extraction, 48×48 contain fit & uploads
    ├── engine/
    │   ├── perimeter.ts            # 360° cardinal-neighbor exposure & target reservation
    │   └── gameEngine.ts           # MENU/PLAYING/WIN/GAME_OVER state machine & loop logic
    ├── renderer/
    │   ├── layout.ts               # Responsive layout, cell mapping & Bézier tongue curves
    │   ├── puppySprite.ts          # Procedural cartoon puppy rendering & status expressions
    │   ├── canvasRenderer.ts       # DPR-scaled 60fps canvas loop & particle rendering
    │   └── soundEngine.ts          # Web Audio API synthesized SFX & vibration haptics
    ├── ui/
    │   ├── accessibilityController.ts # Accessible queue actions and live board status
    │   └── hudController.ts          # HUD buttons, file uploads, drag-and-drop & modals
    └── __tests__/
        ├── deckGenerator.test.ts   # Capacity bounds, solvability, seeding & cluster merging
        ├── layout.test.ts          # Coordinate & tongue curve accuracy across 5 viewports
        └── perimeter.test.ts       # Outer-border exposure, peeling & reservation checks
```

## Getting Started

### Prerequisites

- Node.js 24+ (matches CI) and npm

### Install & Run Locally

```bash
npm install
npm run dev
```

### Available Scripts

| Command            | Description                                                                                |
| :----------------- | :----------------------------------------------------------------------------------------- |
| `npm run dev`      | Start the Vite development server                                                          |
| `npm test`         | Run all Vitest unit tests (`vitest run`)                                                   |
| `npm run test:e2e` | Type-check browser test tooling and test an existing production build with Chromium/WebKit |
| `npm run build`    | Type-check (`tsc --noEmit`) and build production bundle to `dist/`                         |
| `npm run preview`  | Serve the built `dist/` bundle locally                                                     |
| `npm run cap:sync` | Build `dist/` and sync assets into native Capacitor projects                               |

### Controls

- **Mobile / Touch / Mouse**: Tap any puppy in the bottom Queue tray to deploy it into an open Active slot.
- **Keyboard / Assistive Technology**: Press `1`–`6` or focus a queue button and press Enter/Space to deploy a queued puppy. Accessible controls describe each slot's color and remaining capacity; the board description lists exposed target colors.
- **Counters and announcements**: The HUD's pixel and deck/queue counts remain available to screen readers without announcing every change. Board updates and toast messages have separate live status regions.
- **Custom Photo**: Click the camera button in the HUD or menu, or drag and drop a PNG/JPG/WebP image onto the window.
- **Mute**: Silences playing and scheduled sound effects immediately and suppresses new sounds and haptics. Unmuting restores audio, including any previously scheduled tones still playing.

## CI Workflow

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs automatically on every `push` to non-`main` branches (and via manual `workflow_dispatch`):

1. Checks out the repository and sets up Node.js 24 with npm caching.
2. Runs `npm ci`.
3. Runs `npm test` (Vitest unit test suite).
4. Runs `npm run build` (`tsc --noEmit && vite build`).
5. Installs Chromium/WebKit and runs `npm run test:e2e` against the production bundle at `/puppy-pixels/`.

Browser coverage includes starter gameplay, PNG/JPEG/WebP uploads, invalid files, drag-and-drop, real win/stalemate transitions, replay/retry, and mobile touch/dialog behavior at portrait and landscape sizes. Resume is available only for paused in-progress gameplay; Escape from a terminal dialog returns to the menu without offering Resume, and starter navigation scrolls only when a different starter becomes active. Tests use generated images and deterministic randomness without production debug hooks.

To run the same checks locally:

```bash
npm ci
npx playwright install --with-deps chromium webkit
npm test
npm run build
npm run test:e2e
```

Playwright starts and stops a local static server automatically. Rebuild before browser testing after changing the game. The server deliberately serves only `/puppy-pixels/` and returns 404 for missing assets.

In PR review, inspect the **CI / Test and Build** check for the pushed head commit. Download the **browser-test-report** artifact from its Actions run and open `playwright-report/index.html` for results; failing tests include screenshots and traces. Reports are retained for 14 days. Unit/browser tests are push-triggered, not PR-triggered, so branches pushed only to a fork do not run this repository's CI. Super-Linter separately continues to run on pushes and PRs.

## GitHub Pages

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) automatically publishes on pushes/merges to `main`. It installs dependencies, type-checks/builds, uploads `dist/` as a Pages artifact, and deploys through the `github-pages` environment. Unit/browser tests run on non-main pushes only and are not rerun during publishing.

Enable **Settings > Pages > Build and deployment > Source > GitHub Actions** once. The expected site URL is **<https://splk3.github.io/puppy-pixels/>**; the deployment job also reports the published URL. If desired, configure a branch ruleset/protection rule to require the **Test and Build** check before merging into `main`. These settings are separate from workflow files.

Vite's relative asset paths support the repository subpath without changing Capacitor packaging. No generated bundle or `gh-pages` branch is committed.

## Android Packaging (Capacitor)

The project is pre-configured with `base: './'` in `vite.config.ts` and `webDir: 'dist'` in `capacitor.config.ts`. To create and open the Android project:

```bash
npx cap add android
npm run cap:sync
npx cap open android
```

## Remaining Items & Next Steps

### Testing & QA Coverage

- [x] Add Chromium/WebKit browser tests covering PNG/JPG/WebP upload selection, drag-and-drop, and deterministic gameplay.
- [x] Exercise **Win** (100% cleared) and **Game Over** (stalemate timeout + Retry Same Puzzle) modal flows through real gameplay.
- [x] Verify touch gameplay and dialogs at `320×568`, `360×640`, `412×915`, and landscape viewports.

### Capacitor Android & Native Polish

- [ ] Generate and commit the Android platform scaffold (`npx cap add android`) when ready for native builds.
- [ ] Add `@capacitor/app` to handle the Android hardware back button cleanly (closing modals or returning to the Menu instead of exiting mid-game).
- [ ] Add `@capacitor/haptics` for consistent tactile feedback on Android devices (falling back to `navigator.vibrate` on web).
- [ ] Create adaptive launcher icons, splash screen assets, and status bar theming.
- [ ] Test the packaged APK on physical Android hardware (WebView DPR scaling, file picker permissions for gallery/camera uploads, audio unlock on touch).

### Gameplay & UX Enhancements

- [ ] Persist mute preference, best completion times, and cleared starter badges in `localStorage`.
- [ ] Add optional accessibility aids (color blind patterns/symbols on pixels and puppy collars, reduced-motion mode).
- [ ] Add optional photo import options (contain vs. center-crop toggle, palette count selector `2–6`, preview before starting).
- [ ] Explore optional casual mode features (e.g., "shoo" a stuck active puppy back to the deck or a limited undo).

### CI / CD & Distribution

- [x] Add non-main push checks for PR review and automatic `main` branch GitHub Pages publishing.
- [ ] Configure signed Android release builds (Gradle keystore via GitHub Secrets) for Play Store or sideload distribution.
