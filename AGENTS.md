# Copilot Instructions

## Commands

- Install exactly as CI does: `npm ci`
- Development server: `npm run dev`
- Full unit test suite: `npm test`
- Single test file: `npm test -- src/__tests__/perimeter.test.ts`
- Single test by name: `npm test -- -t "exposes only the outer border"`
- Type-check and production build: `npm run build`
- Build then serve the production bundle: `npm run build && npm run preview`
- Capacitor sync: `npm run cap:sync`
- CI uses Node.js 24 and runs `npm ci`, `npm test`, then `npm run build`.
- There is no configured lint script or linter in `package.json`.

## Architecture

Puppy Pixels is a mobile-first Vite/TypeScript canvas game. The browser entry point is `src/main.ts`, which constructs the engine, renderer, sound engine, and HUD controller and starts the animation loop.

- `src/types.ts` owns shared constants and domain types. Important invariants include `GRID_SIZE = 48`, four active and four queue slots, 15–25-pixel puppy capacities, 115 ms lick duration, and 800 ms stalemate grace.
- `src/engine/gameEngine.ts` owns gameplay state (`MENU`, `PLAYING`, `WIN`, `GAME_OVER`), queue deployment, active puppy targeting, tongue lifecycle, particles, win/game-over transitions, and the 60 fps-style `update()` loop.
- `src/engine/perimeter.ts` implements the 360-degree exposed-cell model and target reservation. A cell is exposed only through a cardinal empty/out-of-grid neighbor; eating an active cell updates neighboring exposure immediately.
- `src/pipeline/` converts images and starter art into levels. `imagePipeline.ts` handles contain-fit downsampling and uploads; `quantizePixels.ts` maps RGBA pixels to a palette and merges tiny clusters; `deckGenerator.ts` creates a solvable deck and seeds the opening queue.
- `src/renderer/` owns responsive canvas layout, DPR rendering, puppy sprites, tongue curves, particles, and Web Audio/haptics.
- `src/ui/hudController.ts` wires the HTML shell, native dialogs, starter/upload controls, queue pointer and keyboard input, and drag-and-drop.
- `index.html` is the fixed DOM shell for the HUD and `<dialog>` modals. `src/main.ts` and the HUD/renderer operate against these IDs, so related DOM changes must update both files.
- `vite.config.ts` serves a relative asset base (`./`) and builds to `dist/`; `capacitor.config.ts` packages that directory for Android.

## Repository Conventions

- Keep core browser entry orchestration in `src/main.ts`; keep game rules in `GameEngine`, exposure logic in `perimeter.ts`, and rendering in `CanvasRenderer`/renderer helpers.
- Shared gameplay values and interfaces belong in `src/types.ts`. Preserve `GridCell.reservedBy` reservation semantics when changing targeting or eating logic.
- The balanced deck must account for every pixel exactly: `PuppyUnit.remainingCapacity` and `maxCapacity` are color-specific capacities, and total capacities must match `LevelData.totalActivePixels`.
- Treat active grid state as the source for exposed pixels. When a pixel is eaten, update the grid and exposure in `perimeter.ts` rather than maintaining a separate perimeter cache.
- Image imports are limited to PNG, JPG/JPEG, and WebP. The quantization pipeline uses alpha `< 128` as transparent; palette entries must remain contiguous and sorted by descending pixel count.
- Keep canvas coordinates and responsive sizing centralized in `src/renderer/layout.ts`. DPR handling belongs in `CanvasRenderer.handleResize`; tests cover 320–768 px viewports and exact grid/tongue/queue coordinates.
- The renderer is DPR-scaled and uses a single canvas for the board, trays, tongues, sprites, and particles. Update draw and hit-test behavior together when tray or grid geometry changes.
- The UI uses native `<dialog>` elements and Tailwind CSS v4 utility classes. Dialog state is synchronized through `HudController.syncDialogs()`; Escape/back behavior should remain menu-aware.
- Unit tests use Vitest and seeded RNG helpers for deterministic deck behavior. Place tests in `src/__tests__/` and keep pure geometry/pipeline logic testable without starting the browser animation loop.
- TypeScript is strict and `tsconfig.json` enables `noUnusedLocals`, `noUnusedParameters`, and `noFallthroughCasesInSwitch`; do not leave unused imports or parameters.
