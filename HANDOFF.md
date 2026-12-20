# Handoff Document

## House interiors

Use E or tap Enter at any of the seven porches. The outdoor player stays at the door while the same character rig moves in a furnished cutaway. WASD, arrows and the touch stick move around the room. Return to the doormat or use Exit, E or Escape. The Note button shows the existing resident story and response.

Run `node houses.test.mjs` against the isolated preview on port 8797. The desktop walkthrough visits every room. Touch emulation checks the library and Tide Cottage in the default season. Keep the porch IDs stable and update the collision footprints in app/island/rooms.ts with the furniture.

## Living Island · local review

Build with npm run build:edge. Start the local Wrangler preview on 127.0.0.1:8797 using isolated local state. If a local SQLite reload lock occurs during rebuilding, restart local Wrangler after export completes. Never apply remote migrations for these tests.

- Run node living.test.mjs for visits and wildlife. Add touch summer sky for the normal season with reduced motion, or run node living.test.mjs skip noanimals sky for winter weather and rare events. Run node living.test.mjs skip noanimals pools to compare live WebGL resources across three event cycles. Use node living-performance.mjs separately with other browser runs finished.
- On localhost or 127.0.0.1 only, window.islandLab exposes go(x,z,yaw), look(yaw,pitch), animals, porches, stalls, w and climate. Set climate.forceWeather to clear, fog, wind or snow. Set climate.forceEvent to off, star, shower, aurora, fireflies or visitor. Assign null to resume schedules. Use night and clear skies, wait for fog or snow to dissipate, then go(0,-76) and look(0,-0.48) for the northern sky. Visit (-49,-8) facing west for fireflies and (-6,-68) for the silver fox. Set off between repeats. Reload resets overrides.
- Limitations include simplified local avoidance, approximate line of sight and stationary counter routines. Decorative objects without physical bounds can overlap. No full interiors or general pathfinding. The optional entries do not enlarge the original landmark counter. Cycling remains disabled in this build. Mobile checks use Chrome emulation. Production is unchanged and the earlier developer profile edits are separate.

## Official site · 18 December 2026 · local only

- Baseline 0fd3ec6 already serves the playable island at /. The older Enter Island button notes below are historical. The current poster uses a loading bar and enters after scene readiness. The HUD gamepad opens Menu and Controls.
- No /island page or second world is built. The existing Worker SPA fallback still covers unmatched navigation, including legacy /island. No change to legacy endpoints, data, public legal pages or bindings. Reverting the site checkpoint restores the prior root and HUD.
- Copy app/notes/template.json.example to app/notes/your-slug.json. Use lowercase hyphenated words and the real publication date in YYYY-MM-DD. Set a short summary, category and one or more heading and paragraph pairs. Optional photo keys are village, evening, beach, forest and hills. All JSON files publish on the next authorized deployment. Do not put unpublished drafts there.
- Run npm run build:edge. Check /updates, /updates/your-slug and /sitemap.xml on local Wrangler, then run node field-guide.test.mjs http://127.0.0.1:8797 with the appropriate port. No database or CMS is involved. The static marker in app/(site)/layout.tsx tells edge-build.ts to remove hydration scripts while retaining JSON-LD. Keep the HTML usable without JavaScript.
- The first post records the automatic-entry release shipped on 18 December. The supporting site still requires separate approval for push and deployment.

## Poster, HUD and animation handoff · 18 December 2026

- The only island route remains `/`. The initial static HTML preloads `public/arrival-winter.webp` (208,118 bytes), compressed from the supplied 1672 × 941 poster. If it fails before or after hydration, the browser requests the smaller JPEG of the same artwork. Narrow screens frame the center against coordinated colors.
- `app/page.tsx` mounts the game once, behind an inert entry layer. `FirstIslandFrame` in `Landscape.tsx` signals after the cottages and Rapier boundary resolves, the spawn warp is consumed and the first rendered frame has passed. Entry unlocks audio only if enabled and returns focus to the game. The 520 ms fade respects reduced motion.
- `app/island/Hud.tsx` owns the modal focus loop, Controls, one-time tip, discovery toast and E/F prompt. `Props.tsx` compares the closest stop with the available seat. Counts still use the existing activity endpoint. The only new saved preference is `rogor-controls-tip-v1`. The island still has cycling disabled and does not advertise B.
- `app/island/locomotion.ts` uses travelled distance, filtered speed, slope and vertical velocity to animate the existing rig. `TrailRig.ts` rotates lower limb instances around local joints. The controller retains gravity, jump impulse, spawn and collision geometry. The player cannot jump from a seated pose. Swimming, riding, seating and emotes have priority over the gait.
- After `npm run build:edge`, serve the export in a local Worker with isolated test state. Pass the local URL to `node arrival.test.mjs`, `node movement.test.mjs`, `node island.test.mjs`, `node moments.test.mjs` and `node christmas.test.mjs`. Run `node --import tsx locomotion.test.ts` separately. Screenshots stay in ignored `test-results/`. No Cloudflare release is included in this update.

## Local handoff · Christmas and small activities

The local checkpoint supersedes the feature counts below. No deployment or production data changes are part of this work.

- `app/island/season.ts` controls the edition at page load. The existing root route remains the only game page. The terrain math is still in `land.ts`. Scenery uses `details.ts`, `decorations.ts`, `Campfires.tsx`, `Life.tsx` and `WinterEffects.tsx`.
- Approach a prompt and press E or tap it. Escape or Close returns to play. In winter, build the snowman on the east side of the fountain, or release a lantern at the tree on the west side. Try the red mailbox on the beach road in either season.
- At the forest pond walk east to the swing. Hold Space or press and hold the on-screen control. At the summit use the same controls to roast over the fire. Turn on night mode and use the lookout scope to trace three constellations.
- All interactions share the stop registry and player panel lock. The swing uses the existing seat pose, without translating the physics body. Its support is tied to tree 594 of the seeded grove. Check this alignment if changing the random sequence. The original HUD disables the cycle button and B shortcut. The bicycle rig is retained.
- Private browser data uses `rogor-letter-v1`, `rogor-snowfriend-v1`, `rogor-island-wish-v1` and the existing journal. The mailbox stores one letter locally. Its opening date is a UI reminder, not encryption. Clearing site data removes these items. Lantern text is only persisted on opt-in. No new network requests or credentials are required.
- Run `npm run typecheck`, `npm run lint` and `npm run build:edge`. Use local Wrangler with isolated test state. Pass its URL to `node island.test.mjs`, `node moments.test.mjs` and `node christmas.test.mjs`. Captures go to ignored `test-results/`. Check on a physical phone before making mobile performance claims.

## Earlier deployment notes

**Date**: 2026-12-17  
**Canonical Workspace**: `C:\Users\HP\Desktop\Codex\2026-12-13\hi\work\publish`  
**Git Branch**: `main` (merged from `rogor-island` and deployed to `rogor.fun`)  
**Pre-Reconciliation Backup**: `C:\Users\HP\.gemini\antigravity\brain\b8d8a55c-0bba-4e82-b462-da18194b2e97\scratch\backup-pre-reconcile\`

## 1. Current Development State

- **ROGOR Island is live on `/` (`rogor.fun`)**: Milestones 1–4 are promoted directly to `/` (`app/page.tsx` → `app/island/Island.tsx`), with the separate `/island` route entrypoints removed so the app has a single 3D island map.
- **Island movement & slope gait tuning (`app/Scene.tsx`)**: Increased island walk speed (`2.4` → `5.4`) and sprint speed (`5.6` → `10.8`), and fixed mountain walking animation with 3D surface stride cadence, slope-aware stride/pitch/clearance, and terrain-normal shadow alignment.
- **Island HUD, Lake, Surface Relief & 3D Grass**: Restored the D1-backed `.activity` visitor/online card via `app/Activity.tsx`, removed the cycle button (`TravelTools allowCycle={false}`), carved the Eastern Meadow Lake with cedar pier, cattails, lily pads, rocks, and lakeside bench (`land.ts`, `Landscape.tsx`, `Island.tsx`), added procedural `surfaceTile()` terrain roughness & normal bump relief, and added single-draw wind-swaying 3D grass clumps (`meadowGrass`).
- **Legacy Venture Valley files & D1 data**: Preserved intact in the repository and database (`migrations/`, `worker.mjs`, `app/Game.tsx`, etc.) pending any separate cleanup milestone.

## 2. Changes Applied in Milestones 2 & 3

### Milestone 2 (Commit `9ddc1e5`)
- `app/island/stops.ts`: Added `15` interactive stops across Welcome Village, Sunset Beach, Whispering Forest, and Moonlight Hills, plus versioned `localStorage` persistence (`rogor-island-journal-v1`, `rogor-island-guestbook-v1`).
- `app/island/Props.tsx`: Built instanced 3D props (wooden signs, guestbook stand, pier telescope, shell, 3 flowers, pond lantern, porch note, stone cairn, campfire embers, night fireflies, `GuideCharacter` reusing `TrailRig.ts`) and nearest-eligible `IslandProps` proximity sensor.
- `app/data.ts`, `app/Scene.tsx`: Added `control.view` smooth camera interpolation for scenic views (`beach-telescope`, `hills-lookout`, `hills-campfire`, `village-guide`) and guarded pointer drag while a panel is open.
- `app/island/Landscape.tsx`, `app/island/Island.tsx`, `app/island/island.css`: Wired prop colliders, floating `E`/tap prompt, interaction cards/scenic bottom cards, local guide dialogue topics, cabin guestbook form, and `J` / button Discovery Journal modal with overall & per-region progress and mysterious `Unexplored` placeholders.

### Milestone 3 (Current Checkpoint)
- `app/island/ambience.ts`: Implemented procedural Web Audio `IslandAmbience` with smooth continuous spatial blending (`regionWeights`) across Welcome Village, Sunset Beach, Whispering Forest, Moonlight Hills, campfire crackle, and night crickets; gesture-gated initialization; `document.hidden` suspension; and `rogor-island-prefs-v1` persistence.
- `app/island/Island.tsx`, `app/island/island.css`: Added minimal mute/unmute button, volume slider (`.isleVol`), persisted manual Day/Night toggle (`930` / `1320` min), and ensured range slider focus does not block keyboard navigation (`M`, `J`, `E`, `WASD`).
- `app/island/Landscape.tsx`: Grounded hillside bushes (`baseY + 0.08` from footprint min elevation) and tree bases on slopes.
- `launch.mjs`: Updated stale `Startup Town` map button selector to regex `/Startup Town/` inside `.mapPanel`.

### Milestone 4 (Current Checkpoint)
- `app/island/Island.tsx`, `app/island/island.css`: Added `<main className="isle">`, `aria-live="polite"` region label, `role="tabpanel"` on journal entries, `>= 44×44` px touch target sizing, `:focus-visible` keyboard outlines, and `@media (prefers-reduced-motion: reduce)`.
- `island.test.mjs`: Added reproducible `/island` Chrome E2E, cold-transfer, FPS/draw-call, and mobile touch-target verification script.

## 3. Verified Checks (2026-12-17 in `work/publish/`)

| Check | Result | Details |
|---|---|---|
| `npm run typecheck` | **PASS** | `tsc --noEmit` exited `0` |
| `npm run lint` | **PASS** | `eslint app *.mjs *.ts` exited `0` (`0` errors, `71` pre-existing/type-param `no-unused-vars` warnings) |
| `npm run build:edge` | **PASS** | Exported `/`, `/_not-found`, `/icon.svg`, `/island` to `.world-next/out` with full CSP `_headers` |
| `npm run test:allocations` | **PASS** | `100,000` plot coordinates verified |
| `npm run test:d1` | **PASS** | `database.test.mjs` passed against isolated `node:sqlite` |
| `node website.test.mjs`, `rings.test.ts`, `scenery.test.ts` | **PASS** | All passed |
| Milestone 2 Chrome E2E (`verify-m2.mjs`) | **PASS** | Verified proximity targeting, cycling suppression, `E` / tap interactions, guide topics, guestbook persistence, telescope/campfire scenic views, journal `J` + region tabs + `Unexplored` hints, `6/15` reload persistence, `390x844` mobile touch, `0` errors |
| Milestone 3 Chrome E2E (`verify-m3.mjs`) | **PASS** | Verified autoplay compliance (`uninitialized` pre-gesture), mute/unmute, volume slider, smooth regional weight crossfades (`village: 1`, `beach: 0.74`, `forest: 0.81`, `hills: 0.78`, `campfire: 0.76`), Day/Night persistence, `document.hidden` suspend/resume, `59.9` FPS, `73.4` avg draws, `81` MB heap, `390x844` mobile layout, `0` errors |
| `island.test.mjs` | **PASS** | Automated cold transfer `< 3 MB`, FPS/draws, touch target sizing (`>= 42` px), interactions, journal, and audio |
| `launch.mjs`, `grove.test.mjs`, `emotes.test.mjs` on `/` | **PASS** | All passed with `0` errors |

## 4. Remaining / Next Steps

1. **Physical Android device check** (`ISLAND.md`): Automated Chrome desktop + `390x844` touch emulation passed; physical phone testing remains manual.
2. **Approved Cutover Milestone (requires separate approval)**: Decide when to promote `/island` to `/` and review `SYSTEMS.md` retirement gates before removing Venture Valley surfaces or deploying.
