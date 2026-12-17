> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Database operations

The legacy public site used a static snapshot. There were no production founder listings to migrate. Development PostgreSQL rows and browser drafts were excluded. The existing Neon project is separate and untouched by this cutover.

## Rehearsal

Run npm ci and npm run build:edge with Node 24. Use a clean local state directory.

~~~sh
npx wrangler d1 migrations apply venture-valley-db --local --persist-to .wrangler/clean-test
npx wrangler dev --local --persist-to .wrangler/clean-test --port 8791
node launch.mjs
~~~

The last command runs in a second terminal with Chrome installed. For the isolated populated test world, apply migrations with a separate local state and load test-demos.sql only with --local. Never use that file on production. Running npx tsx seed.ts regenerates the layout and separate test fixture. After launch, use new versioned migrations for catalog changes.

## Production and recovery

Confirm the account and database ID in wrangler.jsonc. Verify the migration list and back up any nonempty target to private storage outside the repository before changes.

~~~sh
npx wrangler d1 migrations list venture-valley-db --remote
npx wrangler d1 time-travel info venture-valley-db
npx wrangler d1 migrations apply venture-valley-db --remote
npx wrangler d1 execute venture-valley-db --remote --command "SELECT revision,total FROM world_state"
npm run deploy
~~~

[Cloudflare Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) covers seven days on Free. For database recovery stop writes, export the current state to private storage, review the target bookmark and intervening submissions and obtain approval before running npx wrangler d1 time-travel restore venture-valley-db --bookmark BOOKMARK. Reconcile subsequent writes before reopening. Worker rollback does not restore D1. Never restore a database merely to revert frontend changes. See [D1 commands](https://developers.cloudflare.com/d1/wrangler-commands/) and [batch semantics](https://developers.cloudflare.com/d1/worker-api/d1-database/).
