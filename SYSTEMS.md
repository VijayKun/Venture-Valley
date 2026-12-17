# ROGOR Island · Technical audit and retirement plan

Audited the existing tree at `c9f5a66`. This is a source inventory, not a description of a shipped island. [ISLAND.md](ISLAND.md) governs future work.

## Systems worth keeping

| System | Implementation and dependencies | Future use |
| --- | --- | --- |
| Rendering and performance | `app/Scene.tsx`, `models.ts`, `Surfaces.ts`, `Grove.ts`. React Three Fiber drives Three.js. Shared geometry, instancing, texture reuse, adaptive pixel ratio and shadow budgets limit work | Keep the renderer and batch helpers. Profile foliage and transparency costs on mobile |
| Controller and camera | `Scene.tsx` uses a Rapier capsule, fixed colliders, an orbit camera with obstruction checks, and keyboard or joystick input from `Game.tsx` | Reuse movement and controls. The current ground collider is flat. Test slope traversal and camera clearance together before adding elevated trails |
| Characters and rest | `TrailRig.ts`, `Emotes.tsx`, `TravelTools.tsx`, `Swimmer.ts`, `Water.ts` | Preserve the rig, emotes, benches, bicycles, swimming and shore transitions. Check the current F seat key alongside E interactions |
| Environment | `Plaza.tsx`, `Coast.tsx`, `Falls.tsx`, `Lighting.tsx`, `StreetLife.tsx`, `ValleyDetails.tsx`, `Game.tsx` | Keep the fountain, trees, water, wildlife, lighting clock and synthesized ambience. The rectangular streets, water masks, map and boundaries must change together |
| Buildings | `build-assets.ts`, `public/buildings/`, `registry.ts`, `Property.tsx`. 54 reusable GLBs, near and far meshes and shared materials | Choose houses, libraries or cafés by visual fit. Separate asset selection from product tiers and branding. Preserve lazy loading |
| Interaction and exploration | `Game.tsx` handles prompts, SVG minimap, travel and visits. `Plaza.tsx`, `Founder.tsx` and `Conversation.tsx` contain proximity, guide and dialogue logic | Reuse the prompt and dialogue presentation for island objects and a local guide. New discovery IDs must distinguish places and secrets from prior product visits |
| Delivery and operations | `edge-build.ts`, `worker.mjs`, `wrangler.jsonc`, `edge-headers` and `migrations/` | Preserve static delivery, routing, rate limiting, headers and D1 safeguards. Review whether anonymous counts are useful. No multiplayer or player-position service is needed |

## Features to retire after separate approval

| Current surface | Dependencies to review before any removal |
| --- | --- |
| Product directory, featured buildings, filters, external visits and product links | `Game.tsx`, `Scene.tsx`, `stream.ts`, `data.ts`, `worker.mjs`. Bootstrap, loading, travel, NPC selection and saved visits currently reference product IDs. Plan how old links will behave |
| Submissions, editing, autofill, ownership, founder profiles and avatar uploads | `Submit.tsx`, `ListingAccess.tsx`, `AvatarEditor.tsx`, `listing.ts`, `founders.ts`, `website.mjs`, Worker handlers and the alternate `app/api/world/` backend. Preserve generic character and dialogue code |
| Plot assignment, upgrades, revenue tiers, leaderboard and rankings | `data.ts`, `models.ts`, `registry.ts`, `build-assets.ts`, worker allocation, migrations and test fixtures. Separate generic geometry, coordinates and caching from economic rules first |
| Listing payments, paid publication, reviews and commercial administration | `payments.mjs`, `pending.mjs`, `worker.mjs`, checkout return handling, `public/admin*` and payment tests. Identify outstanding obligations and any shared operations before changing access |
| Old public identity and legal copy | `layout.tsx`, `page.tsx`, `Skyline.tsx`, `Plaza.tsx`, `Conversation.tsx`, `Game.tsx`, `ValleyLinks.tsx` and public privacy, terms and refund pages. Review the mountain lettering, page title, “Venture Guide”, “List your building”, “Leaderboard”, MRR filters and district names. Update runtime copy only in a future authorized milestone |

## Preservation and review gates

1. Inventory data before proposing a change. Keep D1 users, ownership and recovery hashes, founder information, products, metrics, edits, NPC configurations, building assignments, upgrade history, plots, chunks and revisions. Preserve payment and webhook records, administrative access and traffic counters. This audit did not inspect private row contents.
2. Preserve database migrations, the alternate PostgreSQL schema, existing backups and tests. The old schema summary refers to four migrations, while this checkout has nine numbered migration files. Verify applied versions separately before any future migration.
3. Preserve browser settings, `valley-visits`, `valley-draft` and `vv-activity`. Avoid repurposing stored submissions or image drafts as island progress. Review retention, privacy requests and access boundaries before any changes.
4. Obtain separate cleanup approval specifying the affected files, endpoints, data handling, backup verification, rollback and replacement tests. Keep deployment authorization distinct. The current task makes no such changes.

## Documentation inventory

The previous README is preserved in [VENTURE_VALLEY_HISTORY.md](VENTURE_VALLEY_HISTORY.md). Admin, checkout, schema, API, migration, deployment, infrastructure, cost and test documents carry historical scope notices. Screenshots in `docs/` depict previous builds. Keep the original reports as evidence of earlier behavior.

No tracked agent guide, standalone roadmap, task list or product specification was found before this update. The code scan found no TODO or FIXME markers in tracked TypeScript, TSX or MJS files. The connected GitHub issue search returned no issues for this repository. No external issue was edited.
