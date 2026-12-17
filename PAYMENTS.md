> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# One-time listing checkout

Checkout defaults to off. The current release saves private text drafts, tied to the original browser and hostname. No payment credentials are included. The listing fee buys publication. USD MRR sets the building tier. Manual figures can earn at most a Cottage. User counts are display-only. Higher tiers require independent revenue verification, which is currently unavailable.

## Test before enabling

1. Confirm directory eligibility with Dodo, complete merchant verification and create a one-time fixed USD 19 product. Use tax-inclusive pricing and disable discounts, regional pricing and currency selection. The Worker requires an exact USD 1900 minor-unit total.
2. Use an isolated local D1 database with migrations through 0009. In ignored .dev.vars configure DODO_MODE=test, DODO_API_KEY, DODO_PRODUCT_ID and DODO_WEBHOOK_SECRET using test values. Test mode only accepts localhost or 127.0.0.1. Forward signed events to the local /api/dodo/webhook preserving the body and signature headers.
3. Test payment.succeeded, payment.failed and refund.succeeded. Verify automatic publication, duplicate event handling and removal after refund. Check checkout cancellation and delayed events. Only mock payments have been tested here.
4. After test sign-off configure live credentials as Worker secrets, register https://rogor.fun/api/dodo/webhook for the three events and set DODO_MODE=live last. Only rogor.fun and www.rogor.fun accept live checkout. Do not mix environments.

The checkout action requires the owner session. The browser redirect cannot release a listing. The Worker verifies Standard Webhooks signatures, looks up the provider payment, matches the order, checkout, product, amount and currency and invokes allocation. D1 guards publication and deduplicates events. An open checkout can lock edits for 24 hours. Reconcile delayed or failed orders with the provider. Chargebacks and payouts need separate handling. Disabling the mode also disables webhook processing, so reconcile any missed events.
