# Venture Valley infrastructure

## Public runtime

The production Worker venture-valley uses the vijaykun-venture.workers.dev namespace. Cloudflare Static Assets serves the Next.js export, 27 reusable building GLBs, one explorer GLB and five JSON manifests. The ASSETS binding lets worker.mjs read the manifests for product searches and deep links. /api/world provides public bootstrap and lookup only. Writes receive 403. There is no external database dependency in this edition. Wrangler publishes from a local build. No paid service, custom DNS, R2 bucket, D1 database or Pages project was activated. The login could not inspect account billing or inventory for those other services.

The browser runs Rapier physics, camera, NPC animation and scripted conversations, audio, environment and discovery state. There is no presence service, multiplayer transport or position upload. Local storage holds the save, preferences, visits and optional draft. Requests for nearby chunks identify neighborhoods, never precise player coordinates.

## Streaming and publishing

Chunks use persistent district and sequence identifiers with 20 plots each. The client checks neighboring keys locally every 350 ms and preloads within 79 world units on each axis. A changed neighborhood evicts distant manifest entries. Shared geometry, instancing, distance checks and adaptive detail reduce rendering work. The browser rechecks the world revision on focus. Hashed Next assets cache for one year, GLBs for one day, static manifests for 60 seconds and public Worker API responses for 30 seconds. Change the model URL when replacing a cached GLB.

The PostgreSQL edition allocates plots under a transaction with locks and uniqueness constraints. Edits regenerate affected manifest records, including both districts on a move. The server caches chunk responses in memory for 60 seconds and permits 30 seconds of shared HTTP caching. Ownership responses are private and uncached. A browser ownership cookie protects edits. Its hash is stored server-side. Clearing the cookie loses ownership access. Processed image data is stored with database records. Remove or replace images through the editor. Previously delivered copies may remain in caches.

The public snapshot is fixed at 30 products. Search there scans five files. For 100,000 products, at least 5,000 full chunks and an indexed search service are needed. Before that scale, move versioned manifests and processed images to approved CDN-backed object storage, publish revisions after successful uploads, add bounded server caches and measure GPU memory across long journeys. No R2 synchronization or large-scale performance guarantee exists. The database edition uses Node APIs including pg, sharp and DNS lookups. The static Worker excludes those handlers.

## Monitoring

Under Workers & Pages → venture-valley → Metrics check requests, CPU time, duration and errors. Inspect [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) under Observability for sampled exceptions. Sampling is 1% and invocation logs are disabled. Do not log photos, cookies or request bodies. Check browser Network timings, status, transferred sizes, ETag and cache headers on cold and repeat loads. Static delivery is separate from Worker invocations. Compare exported directory size and file count at release time. Check the Neon console for database storage, transfer and compute before shared publishing. No automated spend alerts or continuous external probes are configured. See [cost estimates](COST_ESTIMATION.md).
