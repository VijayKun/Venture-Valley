> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Venture Valley launch checks • 13 December 2026

Cloudflare version e6565d34-09d4-4ffc-b12e-5103be7689a6 passed Chrome smoke checks on both custom domains. Both returned zero public products, private submissions enabled, checkout off and no captured browser errors. We checked terms, privacy, visitor count, search, travel, mobile controls and the submission UI. No synthetic submissions were made on production.

The MRR-only update supersedes the original dual-metric tier guide. User counts no longer qualify a listing. Unverified MRR is capped at Cottage. A private entry could be reopened after reload and stayed out of search. See the [tier guide](docs/tiers.jpg) and [database tests](DATABASE_TEST_REPORT.md). TypeScript, the edge build and 100,000 synthetic plot coordinates passed. Lint reported 47 warnings and zero errors.

## Rendering measurements

Chrome 159 on Windows, Ryzen 7 7735U, integrated Radeon graphics via ANGLE D3D11, 16 GB RAM. The comparison uses 30 synthetic products on the old hosted build and a populated local preview before final launch changes. No fixtures ship in the public directory. Desktop samples were 1056 × 660 and phone emulation was 390 × 844. Each sample lasted about 3.4 seconds. WebGL counters estimate rendered geometry. Pairs show before → after.

| Scene | FPS | 1% low | Worst frame ms | Draws | Triangles | JS heap MB |
|---|---|---|---|---|---|---|
| spawn | 60 → 60 | 57 → 57 | 18 → 18 | 374 → 280 | 437811 → 289892 | 60 → 48 |
| district0 | 60 → 60 | 57 → 58 | 18 → 17 | 462 → 381 | 378212 → 271646 | 90 → 48 |
| night0 | 60 → 60 | 58 → 58 | 17 → 17 | 525 → 381 | 378334 → 271650 | 72 → 51 |
| district1 | 60 → 60 | 58 → 57 | 17 → 18 | 434 → 346 | 398134 → 276203 | 98 → 45 |
| night1 | 60 → 60 | 58 → 58 | 17 → 17 | 495 → 346 | 398219 → 276234 | 91 → 42 |
| district2 | 60 → 60 | 57 → 58 | 18 → 17 | 328 → 283 | 345680 → 234314 | 66 → 61 |
| night2 | 60 → 60 | 58 → 58 | 17 → 17 | 351 → 283 | 345532 → 234314 | 61 → 47 |
| district3 | 60 → 60 | 58 → 57 | 18 → 18 | 266 → 250 | 337811 → 245095 | 66 → 56 |
| night3 | 60 → 60 | 58 → 57 | 17 → 18 | 287 → 249 | 337700 → 245084 | 81 → 64 |
| district4 | 60 → 60 | 57 → 58 | 18 → 18 | 165 → 146 | 83124 → 60572 | 98 → 55 |
| night4 | 60 → 60 | 58 → 58 | 17 → 17 | 178 → 146 | 82860 → 60572 | 49 → 74 |
| rotation | 60 → 60 | 58 → 58 | 17 → 17 | 240 → 188 | 214640 → 157674 | 51 → 74 |
| High | 60 → 60 | 57 → 57 | 18 → 18 | 258 → 201 | 234436 → 172760 | 73 → 66 |
| Low | 60 → 60 | 59 → 58 | 17 → 17 | 178 → 180 | 181888 → 164884 | 73 → 82 |
| mobile | 59 → 60 | 35 → 44 | 50 → 33 | 101 → 119 | 140592 → 134098 | 71 → 37 |

Resource transfer excluding navigation fell from 5.87 to 3.04 MB. Load times of 1,256 and 166 ms are not comparable across hosted and local servers. Mobile draw calls increased despite improved frame timing. A separate 15-minute local soak with simulated world data ran 115 cycles of walking, rotation, travel and lighting changes. Walking samples averaged 59.4 FPS, with a worst spike of 150 ms. Heap ranged from 38 to 96 MB and ended at 42 MB. These results do not predict real phone performance or a fully populated deployment.

## Visual checks

The original 380-unit central terrain overlapped the northern 68-unit patch. The revised 136-unit square meets it at z = −68. Checked WebGL geometry, movement, zoom, rotation, travel, presets and day/night switches. A complete natural day cycle and all devices remain untested. Three.Clock and Rapier initialization warnings remain. Architecture uses 54 reusable GLBs across nine tiers, with six silhouettes per district, distance culling, dusk window lighting and camera damping.

| Scene | Before | After |
|---|---|---|
| Plaza | ![before Plaza](docs/comparison/before/spawn.jpg) | ![after Plaza](docs/comparison/after/spawn.jpg) | 
| Founder’s Village | ![before Founder’s Village](docs/comparison/before/district0.jpg) | ![after Founder’s Village](docs/comparison/after/district0.jpg) | 
| Founder’s Village at night | ![before Founder’s Village](docs/comparison/before/night0.jpg) | ![after Founder’s Village](docs/comparison/after/night0.jpg) | 
| Indie Outskirts | ![before Indie Outskirts](docs/comparison/before/district1.jpg) | ![after Indie Outskirts](docs/comparison/after/district1.jpg) | 
| Indie Outskirts at night | ![before Indie Outskirts](docs/comparison/before/night1.jpg) | ![after Indie Outskirts](docs/comparison/after/night1.jpg) | 
| Startup Town | ![before Startup Town](docs/comparison/before/district2.jpg) | ![after Startup Town](docs/comparison/after/district2.jpg) | 
| Startup Town at night | ![before Startup Town](docs/comparison/before/night2.jpg) | ![after Startup Town](docs/comparison/after/night2.jpg) | 
| SaaS City | ![before SaaS City](docs/comparison/before/district3.jpg) | ![after SaaS City](docs/comparison/after/district3.jpg) | 
| SaaS City at night | ![before SaaS City](docs/comparison/before/night3.jpg) | ![after SaaS City](docs/comparison/after/night3.jpg) | 
| Unicorn District | ![before Unicorn District](docs/comparison/before/district4.jpg) | ![after Unicorn District](docs/comparison/after/district4.jpg) | 
| Unicorn District at night | ![before Unicorn District](docs/comparison/before/night4.jpg) | ![after Unicorn District](docs/comparison/after/night4.jpg) | 

## Scenery and form update • a58a3c29-f4ce-4e93-8e80-de9af453340e

[Startup Town](docs/startup-town.jpg) and [mobile listing](docs/listing-mobile.jpg). Two decorative buildings and a vacant plot marker share the existing instance batches in each starting district. No extra server requests, texture files or product records. The scenery clearance test covered all 100 initial slots. The local listing test saved and reopened a private draft. Layout checks covered 320, 390 and 1024 pixel widths.

Local Chrome averaged 60 FPS at spawn and all five travel destinations after the change. Measured draw counts at spawn went from 184 to 185 and across the five districts from 154/153/105/94/70 to 156/155/106/94/70. A resize to 390 × 844 caused transient spikes of 133–167 ms. The following five-second settled sample averaged 60 FPS with a worst frame of 18 ms. These are desktop viewport tests. Run node town-test.mjs sample http://127.0.0.1:8793 against an isolated local preview to repeat.

## Spawn leaderboard and revenue tiers

[Spawn](docs/spawn.jpg) • [Leaderboard](docs/leaderboard.jpg) • [Listing links](docs/listing-mobile.jpg)

The local board test walked up to the board, opened it with E and checked that only one on-demand request was issued. The listing shortcut opened the form. The responsive checks verified all three links inside the panel at widths 320, 390 and 1024. Chrome showed Wooden hut for 6,300 users without MRR and Cottage for $100,000 self-reported MRR. D1 adapter tests submitted forged status and assigned tier data, checked publication and updates against the cap, excluded manual figures from rankings and checked a simulated verified record. No external verification provider is connected. The launch Worker treats form data as manual at every publication.

## Welcome Plaza • 14 December 2026

[Arrival](docs/spawn.jpg) · [Mobile](docs/spawn-mobile.jpg) · [World map](docs/featured.jpg) · [Search](docs/search.jpg)

The plaza opens onto the fountain with a map stand, side kiosks and Venture Guide. Chrome verified the guide’s name and search prompt, leaderboard approach, travel from a distant district and three unique search results. The search menu and category and appearance controls use native selects with enhanced styling in browsers supporting base-select. Other browsers keep native option menus. The travel fallback test blocks neighborhood downloads and checks that each search result still brings the visitor to the correct door with a guide and a loaded logo. The editorial picks each have a fictional guide. The local browser tests checked all three icons, conversations and outbound URL targets. No founder participation, payment, endorsement or business statistics are implied.

Brand icons were obtained from the official websites for [Excalidraw](https://excalidraw.com/apple-touch-icon.png), [Squoosh](https://squoosh.app/c/icon-large-maskable-c2078ced.png) and [Photopea](https://www.photopea.com/promo/icon512.png).

## Automatic time and map stability

The browser supplies local time without a location request. Tests simulate 08:30 UTC in Kolkata and Los Angeles, check the clock and rendered sky, and advance the time on focus. The map stress test introduces six long frames with the map open. Canvas width and height mutations fell from 48 to zero on the local Chrome test. The test measures resize behavior and cannot certify every GPU.

## Website import, scenery and counters

The optional website importer reads public HTTPS metadata only. Chrome tests use Excalidraw and Photopea, preserve a manual product name, simulate an unavailable page, and check that founders can continue manually with no user count filled. The icon previews are temporary. No browser test publishes a real listing.

In local Chrome at 1200 × 760 with a stationary player, median daytime WebGL draw calls went from 195 to 85, and night from 196 to 86. Chrome touch emulation at 390 × 844 measured 80 and 81 calls. These short samples include throttled idle shadows and do not measure moving frame rates or physical phone performance. The map stress test recorded zero canvas size changes.

The simulated browser clock test checks a heartbeat each minute, hidden tab pause, refocus, and reuse of the visitor identifier. A continuously visible visit now generates about 60 counter requests per hour, up from 24. The activity window remains five minutes.

## Textures and restricted websites

Stone paving, grass, wood and shingles use one 256 × 256 texture generated on the client, with a pattern per channel. The stationary plaza test measured the same 85 daytime and 86 nighttime median draw calls after the change. Sampling the texture still uses some GPU time and memory. No additional texture downloads are required.

The public outbid.lol request returned a 429 checkpoint during testing. The form offers Outbid as a domain suggestion and leaves the description blank. The parser also rejects checkpoint titles. Public metadata for Excalidraw and Photopea imported successfully.
