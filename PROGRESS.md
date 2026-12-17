# Development Progress

Status derived from canonical repository `work/publish` (branch `rogor-island`) and verified command/browser outputs on 2026-12-17.

## Completed (Verified in Codebase & Git History)

### Venture Valley Foundation & Reusable Engine (`work/publish` up to `c9f5a66`)
- [x] Next.js 15 + React Three Fiber + Rapier 3D world rendering, adaptive DPR (`StableResolution`), shadow throttling, and LOD GLB asset pipeline (`54` building assets + `scout.glb`).
- [x] Procedural character rig (`TrailRig.ts`), 5 local emotes (`Emotes.tsx`), bicycle riding & bench seating (`TravelTools.tsx`), swimming & shore transitions (`Swimmer.ts`, `Water.ts`).
- [x] Procedural branching trees with custom leaf/blossom/bark textures and wind shader (`Grove.ts`), procedural surface grain (`Surfaces.ts`), day/night sky & window emissives (`Lighting.tsx`), instanced batching (`models.ts`).
- [x] Welcome Plaza fountain, benches, kiosks, and guide (`Plaza.tsx`), Web Audio local nature ambience (`Game.tsx`), mobile touch joystick.
- [x] Cloudflare Worker + D1 backend (`worker.mjs`, `payments.mjs`, `website.mjs`, migrations `0001`–`0009`), edge static export + CSP builder (`edge-build.ts`), and local tests (`allocation.test.ts`, `database.test.mjs`, `website.test.mjs`, `rings.test.ts`, `scenery.test.ts`).

### ROGOR Island Documentation Alignment (`outputs/` & `work/publish/` uncommitted docs, 2026-12-17 18:26)
- [x] Added [ISLAND.md](ISLAND.md), [SYSTEMS.md](SYSTEMS.md), [AGENTS.md](AGENTS.md), and [VENTURE_VALLEY_HISTORY.md](VENTURE_VALLEY_HISTORY.md).
- [x] Added superseded-direction notices to `README.md` and all 10 historical Venture Valley docs (`ADMIN.md`, `COST_ESTIMATION.md`, `DATABASE_*.md`, `DEPLOYMENT*.md`, `INFRASTRUCTURE.md`, `PAYMENTS.md`).

### ROGOR Island Reconciliation, Bug Fixes & Verification (`rogor-island`, 2026-12-17)
- [x] Reconciled `outputs/` `/island` prototype (`app/island/*`), shared 3D edits (`Plaza.tsx`, `Property.tsx`, `Scene.tsx`), and documentation into canonical Git repo `work/publish` on branch `rogor-island`.
- [x] Fixed `edge-build.ts` CSP script-hash generation to scan all generated `.html` files recursively (resolving `/island` inline script CSP blocking).
- [x] Resolved all ESLint errors (`0` errors across `app`, `*.mjs`, `*.ts` via `eslint.config.mjs`, `app/Game.tsx`, `website.mjs`, `map-stability.test.mjs`).
- [x] Unified GLB cache-busting (`assetVersion = '?v=6'` exported from `app/registry.ts` and shared by `Property.tsx` and `Landscape.tsx`).
- [x] Fixed `Scene.tsx` `island` terrain camera floor clamping to keep the camera aimed at `focus` on hills.
- [x] Verified `/island` and `/` in local Chrome against isolated `wrangler dev` (`.wrangler/clean-test`): loading/CSP, movement, camera orbit/zoom, hill jump, beach & forest swimming, cycling (`B`), plaza bench sitting (`F`), emotes (`G` / `1-5`), Day/Night toggle, 4-region Map (`M`), `390x844` touch joystick & mobile brake, `~1.76 MB` cold transfer, `59.9 FPS`, `0` console/page errors.

## Pending (Per `ISLAND.md` Roadmap)

- [ ] **Milestone 2 (Places and interactions)**:
  - Implement unified `E` / tap interaction system for signs, benches, flowers, telescope lookout, campfire rest, and a local island guide.
  - Ensure clean enter/exit of every activity back to walking.
- [ ] **Milestone 3 (Atmosphere and discovery)**:
  - Wire local ambience audio + mute toggle into `/island` (reusing/extracting Web Audio logic from `Game.tsx`).
  - Decide local clock vs manual time-of-day behavior on `/island` (currently hardcoded to 930 / 1320 min toggle).
  - Add personal local discovery journal (`localStorage`, persistent across reload, deduplicated).
- [ ] **Milestone 4 (Performance and accessibility)**:
  - Measure cold transfer (< 3 MB target), FPS, draw calls, and asset requests on `/island` (and test on mobile/touch).
  - Verify touch targets, reduced visual clutter, mute behavior, and region travel.
- [ ] **Separate Approved Milestone — Cutover & Legacy Retirement**:
  - Promote `/island` to `/` (or redirect/replace Venture Valley UI) and retire/archive legacy directory/payment/submission surfaces only after explicit approval and review of `SYSTEMS.md` gates.
