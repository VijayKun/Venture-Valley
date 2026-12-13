# Production verification • 13 December 2026

The [public application](https://venture-valley.vijaykun-venture.workers.dev) is playable on the production venture-valley Worker. Version aa8c9c1c-75e1-4721-a481-4d72bc373b8b supersedes 70c119ca-af55-4734-8215-abf49d0d3dab. The initial TLS handshake failed during provisioning. Subsequent HTTPS requests succeeded with normal certificate verification.

## Production evidence

- GET /, /?product=demo-20, /api/world, /world/4-0.json, /scout.glb and /buildings/property-9-2.glb?v=2 returned 200. Both models used model/gltf-binary. An unknown API route returned 404.
- Chrome with software WebGL rendered the plaza and HUD. Keyboard movement triggered the guide prompt. E opened the conversation, the map opened and travel reached Unicorn District. Five manifest URLs appeared across the journey. The Loopdeck deep link restored its product panel. Walking against the entrance left the panel visible. This is a smoke check for collision, not exhaustive geometry validation.
- Return to spawn and joystick input at 390 × 844 worked. The second flow exercised camera drag, day and night, sound toggle, search, Bloomly's panel, dialogue and fictional metrics, a new-tab visit and discovery credit. A narrow-screen submission used a generated image, consent gate, avatar preview, outfit, poses, building review, local draft save and refresh. No public writes were made.
- No uncaught page errors in the completed flows. Browser warnings covered Three.js Clock, soft-shadow fallback and deprecated initialization parameters. The loading screen was not separately timed. Physical phones, audio fidelity, low-end GPUs, other browsers and sustained traffic were not tested.

## Size and speed

The export contains 60 served files plus the header rules, 9,791,642 bytes combined. The largest file is 2,236,759 bytes. JavaScript totals 4,201,308 bytes before transport compression. Next reported 103 kB first-load JS for the shell, excluding the lazy world. The Worker upload was 1.31 KiB or 0.69 KiB gzipped.

The first production journey on this version recorded 43 initial requests and 5,873,762 transferred bytes including navigation. Navigation load ended at 1.002 seconds. The second run recorded 753 ms. The first scene sample occurred at 7.95 seconds including an intentional 4.3 second wait. These are individual measurements. Neither the load event nor the screenshot measures time to interactive.

## Local validation and release limits

Both production builds and TypeScript passed. ESLint reported 50 warnings and zero errors. The local Worker preview and PostgreSQL application were exercised separately. Isolated database checks covered 22 concurrent submissions, expansion, duplicate prevention, ownership, relocation and unique plot coordinates for 100,000 placements. This was not a 100,000-listing load test. Local Chrome exercised publishing, editing, photo replacement and reload.

The public build uses a fixed snapshot and local drafts. Shared writes, live payments, verified metrics, background provider sync, scheduled downgrade processing, construction animation and external object storage remain unavailable. Remote Neon DNS resolution failed. No remote schema migration or public write test was performed. See [deployment steps](DEPLOYMENT.md), [architecture](INFRASTRUCTURE.md) and [forecast](COST_ESTIMATION.md).
