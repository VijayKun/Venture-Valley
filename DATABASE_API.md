> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Worker API

Use /api/world on the same origin. All successful public reads are JSON cached for up to 20 seconds. Request fields and HTTP responses never include database credentials. Browser saves and visitor identity are scoped to the hostname. Use one consistent hostname when returning to edit.

| GET parameters | Result |
|---|---|
| None | Revision, total, district extents and submission mode |
| view=districts | District boundaries and expansion rules |
| view=products&offset=0 | Up to 25 published products |
| q=prefix&offset=0 | Product, founder or category prefix |
| id=UUID | Public product |
| id=UUID&view=founder or view=building | Public profile or building details |
| chunk=0-0&v=1 | Versioned neighborhood with published entries only |

POST requires same-origin application/json, a known request length up to 32,000 bytes and an action. Private responses are never cached. The production cookie __Host-vv_session is HttpOnly, Secure and SameSite Strict. The database stores the digest. Use the same browser profile and hostname. This credential proves control of the submitting browser. It does not verify a company or support account recovery.

| Action | Body and permissions |
|---|---|
| preview | product, validated server tier estimate. The UI previews locally |
| submit, update | product with UUID, name, category, URL, description, date, founder, optional disclosed statistics, color choices and dialogue. Returns 202 pending. Existing listings require ownership. Published changes go to proposals |
| mine | Up to 25 listings for the current browser |
| retrieve, payment | id, owner only. Payment returns status only |
| review, approve, upgrade, hide | id and server-side admin bearer credential. Disabled unless VV_ADMIN_KEY is provisioned. Approval and upgrade require an independently verified payment. See [checkout and signed webhook](PAYMENTS.md) |
| activity | Random local browser token, counted once per five-minute window. No coordinates, movement or game state |

Public endpoints expose only information intended for publication. The Worker validates payloads, uses bound SQL parameters, canonicalizes websites and rejects file data. The Worker does not fetch submitted URLs. Rate limits are 18 write-path requests and 120 reads per minute per IP per Cloudflare location, plus 12 submissions per ten-minute hashed IP window in D1. These controls reduce abuse but cannot guarantee bot-free counts. Session ownership, URL format and payment eligibility are separate checks. Compare [OWASP session guidance](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) and [Cloudflare rate limits](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

GET /api/world?view=leaderboard returns up to ten published listings with a building and positive verified USD MRR from an accepted source. Only id, name and mrr are returned. Cached for 20 seconds. Apply migration 0006_rankings.sql for the partial revenue index. Current form submissions never qualify for this list.

## Private dashboard actions

POST to /api/world using the same-origin session. Responses are private and uncached. The adminList and adminPayments actions require a bearer key and return pages of up to 15 records. Read [admin instructions](ADMIN.md). The backup action issues a single-use 90-day code, replacing the previous one. The restore action accepts a code from a browser without an active account and atomically rotates the session and consumes the recovery digest. Never log request or response bodies for these actions.
