# Development Progress

## Walkable house interiors

Added hinged doors to all seven homes, with winter wreaths attached. Each visit loads one furnished room with a seasonal window, local movement, furniture collisions and a return to the same porch. Existing journal discoveries and resident schedules are preserved. Verified all seven desktop entries and two touch layouts using the local production build.

## Living Island · three local checkpoints

- A (14ed78e) reused seven homes and two market kiosks. Added resident routines, timed porch responses and seasonal displays.
- B (87fc9e3) added Miso, Rowan, Pipkin, the beach flock and dated local encounters. Browser sprint tests showed retreat, freeze/flee and takeoff without invalid positions in the samples.
- C added scheduled weather, a visiting silver fox, northern sky events, forest fireflies and sight-based journal records. A screenshot caught an invisible aurora during development. The final test verifies visible color and checks for no discovery while facing away.
- Local Next edge export, TypeScript and Chrome gameplay suites passed. Lint has zero errors and 73 existing warnings. Checked both seasons, reduced motion, touch, journal reload, mute, day skips, jumps, slopes, bench, emotes, collisions, swimming, mailbox, snowman, wishes, telescope, campfires and swing. Cycling was already disabled.
- Five-second WebGL samples after warmup at Welcome Village, same camera and default automatic quality, device scale 1. Chrome desktop 1366×768 before/after FPS 60.2/60.1, draws 106/109, triangles 444994/447758, JS heap 35/35 MB, requests 22/22. Emulated touch 390×844 FPS 60.0/60.2, draws 80/84, triangles 428195/431772, JS heap 34/36 MB, requests 22/22. These short samples are not physical phone measurements. Pool test after one and three cycles showed 325 buffers and 17 textures in both samples. No long soak performed.
- See test-results/living-*.jpg for local screenshots. Local changes only. No production database, payment, push or deployment operations.

## Official site · 18 December 2026 · local checkpoint

- Kept the Christmas poster, loading bar and automatic start on /. Added the menu inside the gamepad dialog with Resume and four public links.
- Added About, How to Play, Developer, Updates and a dated automatic-entry article. Captured the four regions and a night view directly from the local game. Confirmed the two creator profile URLs resolve.
- Added canonical URLs, sharing metadata, structured data, sitemap and robots output. The exported guide uses no executable JavaScript. The release notes are read from local JSON at build time.
- Tested static pages at 320, 390 and 1440 CSS pixels, image decoding, keyboard and touch navigation, game return, poster fallback and automatic entry. Production edge build and typecheck passed. Lint has 73 warnings and no errors. No remote changes.

## Arrival, interface and player animation · 18 December 2026

- Replaced the module-loading message with the supplied Christmas artwork and a readiness-gated entry button. The poster is preloaded, uses a same-artwork fallback and leaves room for the characters on narrow screens. The island still uses a single canvas.
- Reworked location, activity counts, icon controls, volume, emotes, Controls help, prompts, discovery notifications, interaction panels, map and journal. The first movement hint disappears automatically. Modals cycle keyboard focus and restore it after closing.
- Improved the procedural player stride, joints, acceleration, jump phases, landing and uphill camera clearance. The existing player, clothing, spawn, island geography and physics settings remain in place.
- Local checks passed for the production export and TypeScript. Lint reported 0 errors and 74 warnings, including unused parameters in type declarations.
- Chrome coverage included 1920 × 1080, 1366 × 768, 960 × 540, 768 × 1024, 390 × 844, 844 × 390 and 320 × 660. Tested delayed GLB responses, blocked WebP, warm reload, reduced motion, keyboard and touch entry, joystick, focus containment, map and journal. Phone and tablet runs used emulation.
- Desktop local samples before and after were approximately 59.5 and 59.7 FPS. Transfer increased from about 1.78 MB to 2.00 MB including the poster. The latest run measured 105.8 draws per frame and 2.05 s to the first WebGL frame. These are indicative samples with different viewport sizes. The first frame is distinct from the later entry-ready signal.
- Offline rig checks passed at 24, 30, 60 and 120 Hz in both outfits. The existing cycling switch remains off, so the bike handoff was tested directly on the rig. Browser screenshots are under `test-results/`, including `entry-desktop.jpg`, `entry-phone.jpg`, `hud-390.jpg`, `jump.jpg`, `run.jpg` and `slope-jump.jpg`.

## Local Christmas edition · 17 December 2026

This checkpoint is on the canonical island at `/`. The deployed site is unchanged. Open `/?season=default` to visit the green island, or reload `/` for winter. The client reads the season once per navigation.

- Welcome Village now has a signed wooden arch, directions, stone approach, flower beds and cottage porches. The fountain and spawn coordinates are unchanged. The festive tree, gifts, winter clothes, snow, lanterns and bell melody are seasonal. Sound still needs a user gesture.
- The previous summit flame was one cone. Both fires now use a shared animated flame shader, batched logs, charred ends, ash, coals and stone rings. One flickering light follows the closer hearth. The original summit sparks remain.
- The hill and forest detail pass uses the existing elevation field, seeded variation, trail clearance, embedded rocks, root flares, evergreens, logs, mushrooms, chimney smoke, fog, birds and temporary snow tracks. The terrain grid, shore, docks, pond, lake and existing routes are unchanged.
- The journal has 19 stops in winter and 17 in the green season. Three constellations appear separately under Moonlight Hills. Switching seasons retains seasonal entries.

### Visual audit and priorities

1. Replace the conspicuous fire cone, move an obstructing lantern and frame the snow-building area. Preserve E/tap and the existing camera transitions.
2. Break up repeated tree silhouettes, ground tree bases and add stone clusters on slopes. Fit chimney height to each of the three existing cottage models. Add door panels, trim, mullions, porch light and steps.
3. Keep the wind-animated leaf cards, signs, distant glows and GPU snow. Reuse batched surfaces, shadow throttling and building LOD. Avoid new model downloads, shadow-casting point lights or a full-screen bloom pass.

### Verification on the local static production export

- Typecheck and edge build passed. ESLint reported 0 errors and 71 warnings. The existing scenery and ring checks also passed.
- Chrome passed all three browser suites. Tests covered day and night, green season, travel, swimming, snowman customization, saving a letter with an opening date and deleting it, swing, roasting, constellations, opt-in lantern persistence, local journal, audio activation and 390 × 844 touch emulation. Physical mobile performance remains untested. The existing island keeps cycling disabled so the ride path was not exercised.
- Cold local Chrome at 1152 × 768 with a stubbed activity response. The earlier Christmas build measured 1,771,444 bytes, 2.19 s to first WebGL scene, 59.9 FPS and 86.8 draws/frame. After the detail, interaction and fire passes the two samples were 1,779,706 and 1,779,708 bytes, 4.25 and 4.12 s, 59.9 FPS and 101.2 draws/frame. These are local samples, not production benchmarks. Startup needs profiling before release. The regular island suite recorded 59.7 FPS.
- Local evidence is under `test-results/` including `christmas-plaza.jpg`, `christmas-tree.jpg`, `snowy-forest.jpg`, `hills.jpg`, `mobile-village.jpg`, `mobile-hills.jpg` and the interaction screenshots.

## Earlier progress notes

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
