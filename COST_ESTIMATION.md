# Venture Valley cost model

The deployed design uses Workers Static Assets, a small read-only Worker, and local builds. No R2 subscription, paid storage, paid Worker upgrade, paid builds, or usage-based database calls are required by this release. The incremental forecast on free allowances is **₹0**. Account billing data was outside the approved OAuth scopes. This forecast assumes no competing workloads or paid account charges.

## Assumptions

One session per visitor, even distribution over 30 days. Budget 45 static requests and two Worker requests per visit (one world bootstrap plus one average search, share-link lookup or refocus). Allow 5 ms CPU per invocation for modeling. This is a planning assumption, not a measured CPU figure. Repeated searches, opening tabs and spikes increase usage. All game frames and movement are local.

| Monthly visitors | Static requests | Worker requests | Average Worker requests/day | Modeled CPU seconds/month | Incremental forecast on Free |
|---:|---:|---:|---:|---:|---:|
|1,000|45,000|2,000|67|10|₹0|
|10,000|450,000|20,000|667|100|₹0|
|100,000|4,500,000|200,000|6,667|1,000|₹0|
|1,000,000|45,000,000|2,000,000|66,667|10,000|₹0 if evenly spread|

[Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [limits](https://developers.cloudflare.com/workers/platform/limits/) list free unlimited static requests, 100,000 dynamic requests/day and 10 ms CPU per Free invocation. At two calls per session the nominal ceiling is 50,000 sessions/day. Three calls per visitor at one million visitors per month leave no headroom. Free quota exhaustion can cause requests to fail. No automatic paid upgrade was configured. Static hosting permits 20,000 files and 25 MiB per asset. [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) includes 3,000 Free minutes/month. Local builds consume none.

[R2 pricing](https://developers.cloudflare.com/r2/pricing/) includes 10 GB-month, 1 million Class A operations and 10 million Class B operations monthly on Standard. Actual R2 use is zero. The [subscription checkout](https://developers.cloudflare.com/r2/get-started/) was deliberately skipped. Egress is distinct from storage and operations. For example, 30 uncached reads per million visitors would mean 30 million reads, 20 million above the allowance and $7.20 in Class B charges before any storage or writes. Do not enable R2 without approval.

[Neon pricing](https://neon.com/pricing) lists 100 CU-hours, 1 GB database storage and 5 GB egress per Free project. The Worker currently makes zero Neon requests. For a future shared deployment, an average 0.25 CU for eight hours/day consumes 60 CU-hours/month. At 100 KB per uncached manifest miss, 50,000 misses consume roughly 5 GB. Cache misses, writes, images and compute idle time need measuring before switching on public writes.
