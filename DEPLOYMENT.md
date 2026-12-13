# Deploy Venture Valley

The production [venture-valley Worker](https://venture-valley.vijaykun-venture.workers.dev) runs on workers.dev. The edge build requires no database credentials or public environment variables. It always exports the fictional dataset. A Git push alone does not release it.

## Release and verify

Use Node 22.14+ or 24, npm and a clean checkout. Use npm ci, npm run typecheck and npm run lint. Run npm run build:edge followed by npm run preview for localhost port 8787. With Google Chrome installed, use a second PowerShell window.

~~~powershell
$env:TEST_URL='http://127.0.0.1:8787'
npm run journey
npm test
~~~

Use the authorized Wrangler session for this project. Check npx wrangler whoami before deploying. Run npm run deploy from the root for the production target. This rebuilds, then runs wrangler deploy. Do not select the preview environment for production. Record the new version and repeat both tests with TEST_URL set to the public origin without a trailing slash. Verify the homepage, /api/world, /world/0-0.json and /scout.glb over HTTPS. Check that readOnly is true.

For a [rollback](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/), list versions with npx wrangler versions list and run npx wrangler rollback VERSION_ID using a known good prior version. Verify the assets and API together. If unavailable, rebuild and deploy the previous Git revision from a clean checkout. This does not undo database changes.

No DNS changes were made. Only after separate approval, check for conflicting records, then use Workers & Pages → venture-valley → Settings → Domains & Routes → Add → [Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) for world.rogor.fun and verify HTTPS.

## PostgreSQL development edition

Copy .env.example to .env.local. Set VALLEY_LOCAL_URL to an isolated development PostgreSQL database. This overrides both DATABASE_URL (pooled application connection) and DATABASE_URL_UNPOOLED (direct migration connection). Use distinct server-only values with TLS for a remote target and leave the local override empty. Keep ADMIN_TOKEN private. UPGRADE_HOURS and DOWNGRADE_HOURS default to 0 and 168. Never commit local settings.

Run npm run migrate on the isolated database to initialize schema.sql and seed an empty directory. Run npm run test:postgres for allocation checks. Start npm run dev -- -H 127.0.0.1 -p 3101. In a fresh shell without TEST_URL use npm test only on this disposable instance. It writes fictional data. The server build uses npm run build and npm start.

The separate Venture Valley Neon project exists in Singapore. DNS lookup failed on this host for both Neon connection endpoints. Remote migrations and writes remain unverified. Before public publishing, validate DNS and TLS from the intended backend, review migrations and backups, deploy a compatible authenticated API, configure secrets there and test abuse controls, ownership recovery and cache invalidation in staging. Setting database variables on the current Worker alone cannot enable writes.
