# ROGOR Island contributor guidance

## Living Island maintenance

- Check PROJECT_CONTEXT.md for schedules and HANDOFF.md for local test controls. Extend the existing R3F frame loop, island minute store, nearest-stop selection and v1 journal. Never expose the local simulation controls through a public query parameter.
- Keep optional encounters out of landmark totals. Use stable discovery IDs and preserve stored IDs across seasons. Require proximity and interaction for animal sightings and visible effects for sky discoveries.
- Run node --import tsx wildlife.test.ts plus living.test.mjs and living-performance.mjs against the local production preview. Compare the same viewport and spawn before changing budgets. No remote services are required.

## Official site and release notes

- Keep the playable root in app/page.tsx and app/Arrival.tsx. Preserve automatic entry after scene readiness and audio unlock on the first gesture.
- Keep app/(site) server-rendered with ordinary links. The edge exporter strips executable scripts from data-static-guide pages. Do not add client dependencies or import game code there. Keep the island stylesheet scoped to the game route.
- Use app/notes/template.json.example to add a dated JSON file for a verified change. No drafts in the JSON directory. Check the static export with node field-guide.test.mjs followed by the local Worker origin.
- The island does not currently mount the bicycle controls. Verify shortcuts against the active game before changing the guide.

Read [ISLAND.md](ISLAND.md) for the current product direction and [SYSTEMS.md](SYSTEMS.md) for technical boundaries. These take precedence over historical Venture Valley materials and old UI copy.

- Build toward a peaceful single-player browser island. Favor low-friction exploration, mobile controls and local simulation.
- Do not treat startup discovery, founder submissions, metric-based buildings, business rankings, paid placements or an optional directory district as requirements.
- Preserve reusable systems. Keep legacy functionality and data intact until a separately approved cleanup milestone. Check shared dependencies before proposing retirement.
- Keep planned features distinct from tested behavior. Documentation work does not authorize code changes, database operations or deployment.

## Permanent development instructions

### Workspace and Git hygiene
- **Canonical primary workspace & Git repository**: `C:\Users\HP\Desktop\Codex\2026-12-13\hi\work\publish` (primary branch: `main`, `origin` = `https://github.com/VijayKun/Venture-Valley.git`).
- **Single-map product rule**: `/` (`app/page.tsx` → `app/island/Island.tsx`) is the sole 3D map experience (ROGOR Island). Develop all new island features directly on `/`; do not create separate pages for alternate 3D maps.
- Historical pre-reconciliation workspace (`../outputs`) should no longer be treated as primary; develop, build, test, and commit inside `work/publish`.
- Never commit `node_modules`, `.next*`, `.world-next`, `.wrangler`, `test-results`, `.env*`, `.dev.vars*`, or temporary screenshots/archives.
- Never read, print, or commit `.env.local`, `.dev.vars`, or Wrangler secrets.

### Engineering & architecture rules
- **Tech stack**: Keep Next.js 15 (`output: "export"` via `edge-build.ts`), React 19, Three.js / `@react-three/fiber` / `@react-three/drei`, `@react-three/rapier`, Zustand, Tailwind CSS 4, TypeScript, and Cloudflare Workers + D1 (`worker.mjs`, `wrangler.jsonc`). Do not replace the stack or rebuild from scratch.
- **No unnecessary UI redesigns**: Preserve existing UI styling, HUD conventions, controls (`WASD`, `Shift`, `Space`, `M`, `E`, `B`, `F`, `G`/`1-5`, touch joystick), and responsive mobile support.
- **Reusable 3D systems**: Share `Scene.tsx` (`Player`, `StableResolution`, shadow throttling), `TrailRig.ts`, `TravelTools.tsx`, `Emotes.tsx`, `Swimmer.ts`, `Lighting.tsx`, `Grove.ts`, `Surfaces.ts`, `models.ts` (`batch()`), `Property.tsx` (`shared()`), and `public/buildings/*.glb`.
- **Legacy retirement gate**: Do not delete Venture Valley routes, `worker.mjs` endpoints, D1 tables/migrations (`migrations/0001_valley.sql`–`0009_visitors.sql`), or `localStorage` keys (`valley-visits`, `valley-draft`, `valley-settings`, `vv-activity`, `rogor-island-journal-v1`, `rogor-island-guestbook-v1`, `rogor-island-prefs-v1`) without a separately approved cleanup plan per `SYSTEMS.md`.
- **Deployment gate**: Never run `npm run deploy`, `wrangler deploy`, or remote D1 commands (`--remote`) without explicit user approval.

### Verification commands (run in `work/publish/`)
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Unit / offline tests:
  - `npm run test:allocations`
  - `npm run test:d1`
  - `node website.test.mjs`
  - `node --import tsx rings.test.ts`
  - `node --import tsx scenery.test.ts`
  - `node island.test.mjs http://127.0.0.1:8792` (against local Wrangler preview)
- Static edge build (writes `.world-next/`): `npm run build:edge`
- Local Worker preview (isolated state): `npx wrangler d1 migrations apply venture-valley-db --local --persist-to .wrangler/clean-test` then `npx wrangler dev --local --persist-to .wrangler/clean-test --port 8791`
