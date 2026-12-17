> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Database validation

Remote venture-valley-db in APAC accepted the first four migrations during initial testing and 0005_checkout.sql at launch. A read-only count query returned 0 products, 100 plots, 54 compatible building templates and 5 chunks. D1 reported 0.2745 ms SQL time for that single count query. All synthetic submissions, payment rows and webhook events were isolated from production.

In a local Wrangler D1 preview, Chrome submitted a synthetic product, reloaded, reopened the saved entry with the owner cookie and verified it was absent from public search. A second clean local D1 instance tested the empty launch experience. Public HTTPS tests checked the bootstrap, each chunk and missing demo IDs. No production payment was made.

The database.test.mjs suite uses the same migrations and Worker handlers with a Node SQLite adapter and transactional batch shim. It reapplied the test seed, closed and reopened the file, rejected unauthorized reads and edits, duplicates and unpaid publication, checked unique webhook IDs, published using a simulated verified payment, edited the founder and tier, exercised simultaneous allocation, filled a district and verified the next chunk and foreign keys.

## Query measurements

Local SQLite on Ryzen 7 7735U with Node 24.20.0. Each cell shows median / 95th percentile milliseconds over 75 prepared-query calls including row conversion. Synthetic rows were added to a disk-backed test database. This measures SQL execution on this machine, excluding production network and Worker latency.

| Rows | ID lookup | 20-plot chunk | Prefix search |
|---:|---:|---:|---:|
|100|0.248 / 0.379|0.428 / 0.637|0.438 / 0.658|
|1,000|0.299 / 0.507|0.412 / 0.558|0.521 / 0.859|
|10,000|0.284 / 0.484|0.469 / 0.681|3.474 / 3.958|

The initial 10,000-row chunk query took 11.642 ms median. Its plan started with a broad status scan. The replacement selects the chunk's product IDs using the plot and building indexes first. Broad prefix searches and high pagination offsets can still scan many rows. Signed simulated events passed signature, amount, duplicate, publication and refund checks. Remote concurrency, live webhook verification, real payments, load at 100,000 products and database disaster recovery remain untested.

The 0007 access migration was tested with isolated D1 and SQLite. Tests checked owner-only dashboard reads, disabled backup for anonymous callers, code replacement, expiration, replay denial, old-session revocation, and continued access after a move. Chrome exercised an edit and moved an isolated listing between two separate browser contexts, including a 390px viewport. No real payments, email delivery or provider refunds were attempted.
