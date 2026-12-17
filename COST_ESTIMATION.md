> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Cost and limits

Expected incremental cost is ₹0/month while usage remains within Free quotas. Billing and competing account usage were not independently inspected. No payment method, paid subscription, R2 bucket or plan upgrade was enabled.

[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) allows 100,000 dynamic requests/day on Free and free static asset requests. [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) lists 5 million rows read/day, 100,000 rows written/day and 5 GB of storage on Free. Index updates count toward write usage. The empty remote layout used 323,584 bytes immediately after migration.

Assume one six-minute visit, one bootstrap, five chunk requests, one search and three visitor heartbeats. At ten Worker calls per session, 10,000 sessions/day reaches the request quota before additional actions. Budgeting 12 row writes per session for activity and index maintenance gives roughly 8,300 sessions/day before other writes. These are planning estimates. Longer visits, focus changes, edits and additional chunks reduce headroom. At 1,000 concurrent active browsers, each uncached activity count can read about 1,000 index entries. This can exhaust the read quota first. Review real D1 metrics before high-volume marketing.

| Monthly visits | Average dynamic requests/day | Estimated activity writes/day |
|---:|---:|---:|
|1,000|333|400|
|10,000|3,333|4,000|
|100,000|33,333|40,000|
|1,000,000|333,333|400,000|

Above-quota requests can fail. The million-visit scenario exceeds the modeled free limits. [R2 activation](https://developers.cloudflare.com/r2/get-started/) requires a separate checkout. [R2 pricing](https://developers.cloudflare.com/r2/pricing/) includes limited free storage and operations, with charges possible beyond them.
