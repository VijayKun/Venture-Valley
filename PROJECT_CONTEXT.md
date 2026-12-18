# Project Context

## Living Island architecture

The active map is the root ROGOR Island. Historical directory functionality remains separate. Clock.tsx owns minutes and the HUD retains manual time skips. Residents.tsx advances living.ts from useFrame. Decisions run at roughly 10 Hz or on clock jumps and motion interpolates between decisions. No new network loop, physics bodies, point lights or persistent timers. Two vendors and seven porch fronts share instanced parts, with displays refreshed at 12 Hz on Low or 24 Hz otherwise. Existing smoke, windows and seasonal stalls remain in use.

- Pip serves cocoa or gelato from 07:00 to 23:00. Mira offers seasonal cards from 08:00 to 20:00. Displays rotate every 90 minutes. Each house shifts its local routine by 39 minutes per index. Residents answer between 06:00 and 22:40 except a midday outing from 10:35 to 13:35 in their shifted schedule. Otherwise only written notices appear.
- wildlife.ts runs deterministic state machines with seeded destinations, bounded territory, shoreline and nearby oriented solid checks. Miso sleeps, stretches, wanders, approaches and accepts pets. Pipkin hops, observes, freezes, flees and hides. Rowan watches, walks up, follows briefly then rests or retreats from a sprint. Three sandpipers perch, hop, take off, fly and land. The silver fox visits the hills. Fauna.tsx animates the shared parts without adding colliders. The active radius is 38 world units. There are at most seven simulated animals plus the existing decorative sky flock.
- sky.ts controls weather and one event per slot using the existing clock. rhythm sets weatherMinutes (180), eventMinutes (120) and seed (731). Weather blends over several seconds. Snow becomes clear outside winter. Lighting, foliage, ambient wind, existing snow and chimney effects use the blended values. Upper flake budgets are 280 / 540 / 1150 for low, coarse and desktop settings. Reduced motion quiets the new effects.
- Wonders.tsx renders a northern aurora and shooting stars or a shower. The forest uses the original firefly pool. Screen projection, proximity, coarse obstruction tests, a short viewing interval and modal visibility gate recording. The silver fox requires direct interaction. Wildlife Encounters, Village Discoveries, Rare Sky Events and Natural Wonders appear as dated extras in the regional journal. Sky entries live under Moonlight Hills. The v1 ID-to-date format is unchanged, so no migration is required.

## 1. Product Vision & Strategic Shift

The project is transitioning from **Venture Valley** (a single-player 3D SaaS product directory hosted at `rogor.fun`) to **ROGOR Island** (*"A little world away from the world."*), a peaceful single-player 3D exploration island in the browser.

- **Authoritative vision**: [ISLAND.md](ISLAND.md) and [README.md](README.md).
- **System inventory & retirement gates**: [SYSTEMS.md](SYSTEMS.md).
- **Historical specification**: [VENTURE_VALLEY_HISTORY.md](VENTURE_VALLEY_HISTORY.md) and the Venture Valley operational docs (`ADMIN.md`, `PAYMENTS.md`, `DATABASE_*.md`, `DEPLOYMENT*.md`, `INFRASTRUCTURE.md`, `COST_ESTIMATION.md`), all marked with superseded-direction notices.
- **Scope boundary**: ROGOR Island has **no** accounts, **no** scores/rankings, **no** paid listings/monetization, and **no** startup/creator directory district (explicitly superseding the earlier hybrid draft in `../work/pre-clarification-iqRwPn/IslandPlan.ts.txt`).
- **Four target island regions** (planned in `ISLAND.md` and partially scaffolded in `app/island/land.ts`):
  1. **Welcome Village** — central fountain plaza, flowering trees, café/library/bakery/post office/cottages.
  2. **Sunset Beach** — sandy shore, palms, calm ocean water, wooden pier, lighthouse.
  3. **Whispering Forest** — winding trails, woodland pond with deck, fireflies/flowers, hidden cabin.
  4. **Moonlight Hills** — elevated northern terrain, lookout building, telescope, campsite/campfire, open horizon.

## 2. Technology Stack

Verified from `package.json`, `tsconfig.json`, `next.config.mjs`, `edge-build.ts`, `wrangler.jsonc`, and `eslint.config.mjs`:

- **Runtime**: Node.js `v24.20.0`, TypeScript `^5.9.3` (`strict: false`, `noEmit: true`).
- **Frontend Framework**: Next.js `^15.5.29` (App Router; static export via `edge-build.ts`), React `^19.3.1`, React DOM `^19.3.1`.
- **3D & Physics**: `three` `^0.187.0`, `@react-three/fiber` `^9.8.2`, `@react-three/drei` `^10.7.9`, `@react-three/rapier` `^2.2.0`.
- **State & UI**: `zustand` `^5.1.0`, `lucide-react` `^1.91.0`, Tailwind CSS `^4.3.5` (`@tailwindcss/postcss`), `@fontsource-variable/nunito`.
- **Backend & Validation (Legacy / Active Production Worker)**:
  - Primary production backend: Cloudflare Worker (`worker.mjs`, `payments.mjs`, `website.mjs`) + Cloudflare D1 (`venture-valley-db`) + `ASSETS` binding + rate-limit bindings (`METADATA_LIMIT`, `WRITE_LIMIT`, `READ_LIMIT`).
  - Dependencies: `zod` `^4.6.7`, `htmlparser2` `^12.0.0`, `ipaddr.js` `^2.5.0`, `standardwebhooks` `^1.4.2`.
  - Secondary/legacy local dev backend (excluded from `edge-build.ts` export): Next.js API route `app/api/world/*` using PostgreSQL (`pg`, `@neondatabase/serverless`, `@electric-sql/pglite`, `schema.sql`).
- **Tooling & Testing**: `wrangler` `^4.173.1`, `tsx` `^4.23.16`, `playwright` `^1.66.0`, `eslint` `^9.39.5` + `typescript-eslint` `^8.75.0`.

## 3. Repository & Directory Structure

- **Canonical primary workspace & Git repository**: `C:\Users\HP\Desktop\Codex\2026-12-13\hi\work\publish` (branch `rogor-island`, branched from `main` at `c9f5a66`, reconciled with `../outputs` on 2026-12-17).
- `../outputs` was the earlier Codex working copy; its `/island` implementation, shared 3D updates, and updated docs have been reconciled into `work/publish`, and `npm ci` + `.wrangler/clean-test` are configured directly in `work/publish`.

Key paths inside `work/publish/`:
- `app/page.tsx`, `app/layout.tsx` — Root `/` entry point serving **ROGOR Island** (`./island/Island`) as the single 3D map.
- `app/Game.tsx`, `app/style.css` — Legacy Venture Valley UI (preserved in repo pending separate retirement cleanup; `style.css` global rules still imported by `app/layout.tsx`).
- `app/island/` — ROGOR Island modules rendered at `/`:
  - `island.css` — Island HUD, mobile touch stick, map & journal dialogs, audio controls, interaction overlays, reduced-motion & focus-visible styles.
  - `land.ts` — Shared coastline math (`radius`, `outline`, `shore`), `pond`, `rise`, `ground`, `deck`, `elevation`, `immersion`, `trails`, `pathDistance`, `regionAt`, `destinations`, and `homes` (7 cottages/buildings).
  - `stops.ts` — Typed catalog of `15` interactive stops across the 4 regions (`sign`, `guide`, `guestbook`, `view`, `flower`, `detail`, `campfire`, `spot`), plus versioned localStorage persistence for the Discovery Journal (`rogor-island-journal-v1`) and Cabin Guestbook (`rogor-island-guestbook-v1`).
  - `Props.tsx` — Instanced 3D props for signs, guestbook lectern, pier telescope, tidepool shell, 3 forest wildflowers, pond lantern, hideaway note, hill cairn, campfire embers, forest fireflies, `GuideCharacter` (reusing `TrailRig.ts`), and `IslandProps` proximity sensor.
  - `ambience.ts` — Procedural Web Audio engine (`IslandAmbience`) with continuous spatial region weights (`regionWeights`), smooth crossfading across Village/Beach/Forest/Hills/Campfire/Night crickets, autoplay unlock-on-gesture, hidden-tab `AudioContext` suspension, and `rogor-island-prefs-v1` persistence.
  - `Landscape.tsx` — Procedural vertex-colored island terrain, custom GLSL `Sea`, `Plaza`, `Cottage` LOD GLB loader (`?v=6`), wooden piers, lighthouse, palms, lookout/campfire, terrain-grounded groves/bushes, shoreline/prop colliders, and Rapier `<Physics>` + `<Player island .../>`.
  - `Island.tsx` — HUD, `E`/tap unified interaction handler, `J` Discovery Journal dialog, `M` SVG trail map & fast-travel dialog, Day/Night toggle (persisted locally), mute/volume controls, touch joystick, `TravelTools`, and `Emotes`.
- Shared 3D / Gameplay Engine (`app/`):
  - `Scene.tsx` — `<Canvas>` wrapper, `StableResolution` adaptive DPR, `Player` (Rapier `CapsuleCollider`, walking/running/jumping/cycling/swimming/seating, camera orbit & box-occlusion raycast, `island` elevation lift), `House`, `Sign`, `World`, `Life`, `Petals`.
  - `models.ts` — `batch()` instanced geometry batcher (`Box`, `Dodecahedron`, `Cylinder`, `Cone`, `Icosahedron`, `Plane`, foliage variants), `town()`, `neighborhood()`, `townScenery()`.
  - `Plaza.tsx` — `plazaGround(night, island)` and `Plaza({island})` (fountain jets, benches, arch, kiosks, boards, `guide` NPC).
  - `Property.tsx` — `shared(color, slot)` quantized material cache and `Property` LOD GLB renderer (`/buildings/property-{t}-{v}.glb?v=6`).
  - `TrailRig.ts` — Procedural explorer/founder skeletal rig (`scout` + blink).
  - `TravelTools.tsx` — Bike riding (`B` key, procedural bike + ik-like leg animation, brake) & bench seating (`F` key).
  - `Emotes.tsx` — 5 local gestures (`Wave`, `Cheer`, `Dance`, `Bow`, `Spin` via `G` or `1`–`5`).
  - `Swimmer.ts` & `Water.ts` — Swimming animation/wake/spray and Venture Valley water depth mask.
  - `Lighting.tsx` — `Atmosphere` sky/fog/sun/hemisphere clock and `windows` emissive shader (`dusk` uniform).
  - `Grove.ts`, `Canopy.ts`, `Surfaces.ts` — Procedural branching trees, 512×512 canvas leaf/blossom/bark textures with wind shader, and procedural surface grain textures.
  - `Coast.tsx`, `Falls.tsx`, `Skyline.tsx`, `StreetLife.tsx`, `ValleyDetails.tsx` — Venture Valley environment scenery, animated boats, waterfall, mountain lettering, street life, stars/fireflies/birds.
- Venture Valley Directory / Submission / Admin Surface:
  - `app/data.ts`, `app/registry.ts`, `app/stream.ts`, `app/listing.ts`, `app/founders.ts`, `app/Founder.tsx`, `app/Conversation.tsx`, `app/Submit.tsx`, `app/AvatarEditor.tsx`, `app/ListingAccess.tsx`, `app/ValleyLinks.tsx`.
  - `public/buildings/*.glb` (54 assets), `public/scout.glb`, `public/brands/*.png`, `public/admin881904317.html`, `public/admin.js`, `public/admin.css`, `public/privacy.html`, `public/terms.html`, `public/refunds.html`.
- Backend, Migrations & Edge Build:
  - `worker.mjs`, `payments.mjs`, `website.mjs`, `pending.mjs`, `character.mjs`
  - `migrations/0001_valley.sql` through `0009_visitors.sql` (D1 SQLite schema)
  - `schema.sql` (alternate PostgreSQL schema for `app/api/world/*`)
  - `edge-build.ts`, `edge-headers`, `wrangler.jsonc`

## 4. Database Schemas & Integrations (Verified, No Secrets Exposed)

### Cloudflare D1 (`migrations/0001_valley.sql`–`0009_visitors.sql`)
- Core tables: `users` (browser session/recovery hashes), `founders`, `products` (`pending`/`published`/`hidden`/`demo`), `product_metrics`, `proposals`, `districts`, `building_tiers`, `building_templates`, `world_chunks`, `world_plots`, `product_buildings`, `founder_npcs`, `building_upgrade_history`, `world_state`, `submission_limits`, `search_terms`, `publication_guard`.
- Payments & analytics tables: `payments`, `payment_webhook_events`, `browser_activity` (`0004`), `daily_sessions` (`0008`), `counted_browsers` & `visitor_totals` (`0009`).
- Views & triggers: `listing`, `visible`, `enforce_payment`, `no_direct_publish`, `compatible_plot`, `lock_checkout`, `validate_checkout`, `listing_fee`, `session_first`/`session_return`, `visitor_once`/`count_browser`/`count_return`.
- Note: `DATABASE_SCHEMA.md` historically states "four migrations are authoritative"; actual repository contains 9 numbered migrations (`0001`–`0009`).

### External Integrations & Config (`wrangler.jsonc`, `.env.example`, `worker.mjs`, `payments.mjs`, `website.mjs`)
- **Cloudflare Workers**: `venture-valley` Worker, routes `rogor.fun` & `www.rogor.fun`, static asset directory `.world-next/out`, `run_worker_first` on `/api/*`, `/admin`, `/admin/`, `/admin.html`.
- **Dodo Payments (`payments.mjs`)**: Standard Webhooks verification (`DODO_WEBHOOK_SECRET`), `DODO_MODE` (`off` default; `test` only on `localhost`/`127.0.0.1`; `live` only on `rogor.fun`/`www.rogor.fun`), fixed USD 19 (`1900` minor units) checkout flow.
- **Website Metadata Importer (`website.mjs`)**: Anonymous HTTPS GET with Cloudflare DoH (`cloudflare-dns.com/dns-query`) SSRF/unicast IP validation via `ipaddr.js`, HTML parsing via `htmlparser2`, rate-limited (`METADATA_LIMIT` 6/min).
- **Admin (`worker.mjs`, `public/admin881904317.html`)**: Bearer token checked against `VV_ADMIN_KEY` (>= 32 chars) via SHA-256 comparison.
- **Local-only files (gitignored)**: `.env.local`, `.dev.vars`. Contents intentionally not inspected/exposed.
