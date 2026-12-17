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

### Milestone 2 — Interactive World (`rogor-island`, commit `9ddc1e5`, 2026-12-17)
- [x] Unified proximity-based interaction system (`Props.tsx`, `Island.tsx`, `Scene.tsx` `control.view`) targeting nearest eligible stop with `E` / tap prompt, smooth camera/UI transitions, and conflict prevention against cycling, swimming, sitting, and movement.
- [x] 15 interactive locations across all 4 regions (`stops.ts`, `Props.tsx`, `Landscape.tsx`): Welcome Village sign, local guide Isla, local Cabin Guestbook (`rogor-island-guestbook-v1`); Sunset Beach pier/lighthouse signs, pier telescope vista, tidepool shell; Whispering Forest Starlight Lily, Honey Bloom, Dewdrop Bell, pond lantern, hideaway note; Moonlight Hills interactive campfire, hilltop lookout scope, and summit cairn.
- [x] Discovery Journal (`J` key + Journal button, `rogor-island-journal-v1`) with overall discovery percentage, per-region progress tabs, and mysterious `"Unexplored"` placeholders with hints.

### Milestone 3 — Immersive Atmosphere (`rogor-island`, 2026-12-17)
- [x] Procedural Web Audio ambience engine (`app/island/ambience.ts`) with smooth spatial crossfading across Welcome Village, Sunset Beach, Whispering Forest, Moonlight Hills, campfire crackle, and night crickets; gesture-gated initialization and hidden-tab suspension.
- [x] Minimal mute/unmute button + volume slider + local audio/Day-Night preference persistence (`rogor-island-prefs-v1`), keeping manual Day/Night toggle without real-world clock sync.
- [x] Grounded steep-slope hillside bushes/trees (`Landscape.tsx`) and updated stale `Startup Town` selector in `launch.mjs`.

### Milestone 4 — Performance & Accessibility (`rogor-island`, 2026-12-17)
- [x] Enforced minimum `44×44` px touch targets on island action buttons and coarse-pointer dialogue/guestbook controls, added `:focus-visible` outlines, `@media (prefers-reduced-motion: reduce)` rules, `<main>` landmark, `aria-live="polite"` region announcement, and `role="tabpanel"` on the journal list.
- [x] Added reproducible automated verification suite `island.test.mjs` covering cold transfer `< 3 MB`, FPS, WebGL draw calls, `?v=6` GLB cache consistency, touch target bounds (`>= 42` px), interactions, journal persistence, and audio behavior.
- [ ] **Real Android device check (manual)**: Automated Chrome desktop & `390x844` touch emulation passed; physical Android phone verification remains a manual check per `ISLAND.md`.

### Root `/` Cutover (`main`, 2026-12-17)
- [x] Promoted ROGOR Island (`app/island/Island.tsx`) directly to `/` (`app/page.tsx`, `app/layout.tsx`) and removed the separate `/island` page entrypoints so the app serves a single unified 3D island map.
- [x] Preserved legacy Venture Valley backend/migrations/static legal & admin assets intact without touching D1 data.
- [x] Improved island movement speed (`5.4` normal walk, `10.8` sprint) and mountain slope walking gait (`app/Scene.tsx`): 3D surface displacement stride cadence, gentle directional climb normalization, slope-proportional limb swing & hiker pitch, uphill boot clearance, and terrain-normal shadow alignment.
- [x] Restored live visitor/online card on `/` via shared [Activity.tsx](app/Activity.tsx) (`Online now` + `Total visitors`, positioned under `.isleName` on mobile), removed the bike `.cycle` button and `B` shortcut on Island (`app/TravelTools.tsx`, `app/island/Island.tsx`), added an Eastern Meadow Lake (`app/island/land.ts`, `app/island/Landscape.tsx`, map SVG, lakeside pier, bench seat, cattails, shoreline rocks, and lily pads), applied procedural `surfaceTile()` terrain grain/bump roughness shader (`terrainMaterial`), and added wind-animated 3D grass clumps (`meadowGrass`, single draw call).

## Pending (Per `ISLAND.md` Roadmap)

- [ ] **Separate Approved Cleanup Milestone**:
  - Retire/archive unused legacy Venture Valley client components and endpoints only after explicit review of `SYSTEMS.md` gates.
