> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# D1 schema

Venture Valley uses the DB binding to venture-valley-db (APAC). The four migrations are authoritative. The launch migration contains five districts, 100 authored plots, nine tiers, 54 tier-compatible models from 30 architectural designs and no product records.

| Tables | Responsibility |
|---|---|
| users, founders | Browser ownership by digested secret, optional future identity fields and public founder profiles |
| products, product_metrics, proposals | Canonical URL uniqueness, launch details, pending and published states, USD MRR, active users, independent visitor metrics and proposed edits |
| districts, building_tiers, building_templates | Authored district bounds, tier thresholds, GLB asset references and geometry metadata |
| world_chunks, world_plots, world_state | Persistent addresses, revision, district sequence and manifest versions. Only predefined buildable plots enter allocation |
| product_buildings, founder_npcs, building_upgrade_history | Unique assignment, seed, styling, dialogue and relocation history |
| payments, payment_webhook_events | Unique checkout, payment and event identifiers, integer minor units and payment state. No live provider |
| submission_limits, browser_activity | Short-lived abuse control and anonymous five-minute activity window |
| search_terms, publication_guard | Prefix search and atomic precondition checks |

The listing view is private. The visible view requires published or isolated demo state with a building. Public serialization uses a field allowlist and validated appearance and dialogue fields. The client cannot set a publication or verification state. Declared metrics are opt-in and intended to become public. Blank values remain undisclosed.

Only MRR sets building tiers. Manual MRR is capped at Cottage and user counts are informational. The lower bounds are 0, 100, 500, 2,000, 5,000, 10,000, 50,000, 100,000 and 1,000,000. Website visits and payment amounts have no effect. The Worker derives tiers from app/data.ts, also used to generate the SQL catalog. Changes must update both. Native D1 batch transactions enforce the payment trigger, revision checks, exclusive plots, NPC and building creation, history and chunk revision updates together. Conflicts on plot or chunk creation retry up to three times.

A payment row alone cannot publish. The authorization gate checks owner, product and verified event linkage. The Worker verifies the signature and payment via Dodo before allocation. See [checkout](PAYMENTS.md).
