> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Release procedure

[Production](https://rogor.fun) runs on the venture-valley Worker with [www](https://www.rogor.fun) and [workers.dev](https://venture-valley.vijaykun-venture.workers.dev) aliases. The 17 December release is ccd47bc4-3410-4013-a824-c1a18e615dec. GitHub pushes alone do not deploy.

Use Node 24, npm ci and Chrome. The root wrangler.jsonc config targets production. Use a local Worker with isolated D1 for staging. Do not deploy a duplicate preview Worker or run a demo seed remotely.

~~~sh
npm run typecheck
npm run lint
npm run test:allocations
npm run test:d1
npm audit
npm run build:edge
npx wrangler d1 migrations apply venture-valley-db --local --persist-to .wrangler/clean-test
npx wrangler dev --local --persist-to .wrangler/clean-test --port 8791
~~~

In another terminal run node launch.mjs. It verifies the launch UI, CSP, missing demo IDs, API, districts, preference restoration and mobile listing form. For populated tests use [database instructions](DATABASE_MIGRATION.md). Set TEST_URL to the populated local Worker origin before npm test and npm run journey. The unconfigured npm test command targets the separate PostgreSQL development edition and writes fictional data there.

Check npx wrangler whoami. Apply reviewed migrations per the [recovery plan](DATABASE_MIGRATION.md). Run npm run deploy and repeat node launch.mjs https://rogor.fun and node launch.mjs https://www.rogor.fun. The static export contains no database credentials. The API requires DB, READ_LIMIT and WRITE_LIMIT bindings. VV_ADMIN_KEY is optional and server-only. Until securely configured, privileged actions are disabled. Never place credentials in client code. No Neon or payment secret is required by this build.

The release replaced only the two approved DNS-only Vercel aliases. The previous targets were saved privately. Both custom domains are managed through Wrangler. For frontend rollback, review npx wrangler versions list and use npx wrangler rollback 24411866-5803-454d-8228-009a1eb54fce to return to the first D1 version. That version blocks the preexisting Cloudflare beacon on custom domains. Older static deployments contain demo data. Keep D1 intact. For a separately authorized domain rollback detach both Worker domains and restore the saved DNS-only records. See [Cloudflare rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) and [custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).
