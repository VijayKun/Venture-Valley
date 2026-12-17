> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Venture Valley administration

Open the assigned admin URL directly on the production domain. Only the sign-in page is public. Sign in using the Worker secret VV_ADMIN_KEY. Keep it outside Git, screenshots and logs. The key stays in page memory until refresh, sign-out or 15 minutes without keyboard or pointer input. Rotate it via Wrangler secret put if disclosed. Anyone with the key can view private submissions and manage publication.

Overview shows active browsers in five minutes, distinct browser hashes since counter activation, sessions grouped by India date, listings and payment activity. The seven-day chart shows a dash before measurement began. Visits from different browsers, hostnames and cleared browser storage can count separately. Traffic includes tests and automated browsers. Paid volume sums USD orders in paid state before fees and excludes refunded orders. It is not payout accounting.

Listings supports searching by name, founder, website or reference and filtering by state. Open a record to inspect details and payment references. Applying or declining proposed changes requires a fresh review. Hiding a paid listing takes it off the map without refunding the payment. Restore requires a valid paid order. Retry publication only for a paid order still pending. Refunds must go through the processor.

Three editorial examples use spare plots, step aside for published products and are excluded from sales, verified rankings and admin listing counts. Their characters are fictional guides.

For local testing use a separate random test key in ignored .dev.vars and Wrangler on port 8795 with migrated isolated D1 and a synthetic listing. Run node admin.test.mjs. Never use production credentials in local tests.
