> **Superseded product direction.** This Venture Valley document describes the previous system. See [ROGOR Island](ISLAND.md) for current goals and [the audit](SYSTEMS.md) for dependencies. Historical instructions do not authorize changes or deployment.

# Venture Valley

[Enter Welcome Plaza](https://rogor.fun) in a single-player 3D SaaS directory. Move with WASD or arrows, sprint with Shift and jump with Space. Drag to look around, scroll to zoom and press M for the map and fast travel. The clock follows the browser’s local time with dawn from 5 to 7 AM and dusk from 5 to 7 PM. Graphics adapt automatically while exploring. On mobile use the joystick. Press E near the guide or a founder to talk.

The directory features three clearly identified editorial picks on spare plots. Choose List your building to preview an architecture and customize your founder. Text submissions are stored privately in D1 until payment is confirmed. See [checkout setup](PAYMENTS.md) and the [tier guide](docs/tiers.jpg). Return to List your building → Your listings to edit. See [admin setup](ADMIN.md). Logos and photo avatars currently use local drafts. No checkout is live. The visitor card estimates active browsers in the last five minutes without sharing player positions.

## Development

Use Node 24, npm ci and a WebGL 2 browser. Follow [Deployment](DEPLOYMENT.md) to run the empty launch environment. The primary backend is worker.mjs and Cloudflare D1. The older Node/PostgreSQL edition is an isolated development tool. To regenerate buildings run npm run models. The explorer and NPCs share the procedural character rig in app/TrailRig.ts.

See [Infrastructure](INFRASTRUCTURE.md), [cost estimates](COST_ESTIMATION.md), [schema](DATABASE_SCHEMA.md), [migration and recovery](DATABASE_MIGRATION.md), [API](DATABASE_API.md), [database tests](DATABASE_TEST_REPORT.md) and [rendering measurements and screenshots](DEPLOYMENT_TEST_REPORT.md).

## Website auto-fill

Select List your building, enter a public HTTPS page and choose Auto-fill details. The Worker checks the domain and reads up to 128 KiB of HTML. It uses public page metadata for the suggested name, descriptions, theme color, favicon and social preview links. Categories are keyword suggestions. Sites that restrict imports or provide no usable tags get an explicitly labeled name suggestion based on the domain only. No AI or paid lookup service is used. The icon preview is temporary. The favicon and preview URLs can be saved with the listing. Website data never determines revenue, traffic, ownership or verified status.

The Worker limits metadata requests to six per minute per IP in addition to the general write limit. Run node website.test.mjs for offline parser and network guard tests. Run node autofill.test.mjs with a local Worker URL for the Chrome test. It checks outbid.lol and two public demo websites without submitting a listing.

## District layout

The first five chunks follow winding streets around Welcome Plaza, with 20 plots each. The central avenues, eastern and western riverbanks, foothills and coastal village correspond respectively to Unicorn District ($1M+), SaaS City ($50K+), Startup Town ($5K+), Indie Outskirts ($500+) and Founder's Village. Eligibility uses assigned building tiers. Unverified submissions stay in the village. Editorial picks illustrate different districts without claiming revenue.

Plot IDs remain stable. The Worker and client use site() in app/data.ts to derive positions from district, chunk sequence and slot. Old D1 coordinates are retained for compatibility. Use the projected location for travel. When a district fills, additional 20-plot neighborhoods extend beyond the central town. Buildings are not reordered by daily MRR.

Run node --import tsx rings.test.ts to check full occupancy and node districts.test.mjs <preview-url> to test travel. Add --touch for phone emulation.
