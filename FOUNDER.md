# Founder dashboard

Open the four-square Dashboard button in the world or choose Founder dashboard after a private save. This feature is for the Cloudflare D1 release. No account is needed for exploration.

- New listing opens the five-step submission form. Private listings can be edited without a payment. The dashboard shows the payment record and publication state separately. The fee is $19 once per listing when checkout opens.
- Open Listing details for the listing reference and any payment reference. Get help prepares an email to support with your listing ID. Read the [refund policy](https://rogor.fun/refunds) before purchasing.
- A live listing has a Visit building link. Edits to a live listing are saved as a private proposal. Contact support to request a change. Payment does not recur.
- Device drafts, logos, face images and player progress stay in the original browser.

## Recovering access

After saving, open Protect your listings and create a code. Store it in a password manager. A code grants control of every listing connected to this browser session. Never email it or send it to support. Generating a replacement invalidates the prior code. The code expires after 90 days.

In a browser without an existing founder account, open Restore dashboard access and enter that code. The previous session is revoked. Create a fresh code after moving. This is a transfer, not simultaneous multi-device login. The root and www domains have separate cookies. If both the browser session and the code are lost there is no automatic recovery. Contact support for help.

## Deployment checks

Apply 0007_founder_access.sql before deploying the Worker. Existing founder cookies continue working without conversion. Run the database tests and node pending.mjs against isolated local Wrangler on port 8793. The latter creates temporary synthetic listings. Never point it at production.

[Desktop dashboard](docs/dashboard.jpg) · [Mobile dashboard](docs/founder-mobile.jpg) · [Submission form](docs/listing-mobile.jpg)
