# Venture Valley

[Enter Welcome Plaza](https://rogor.fun) in a single-player 3D SaaS directory. Move with WASD or arrows, sprint with Shift and jump with Space. Drag to look around, scroll to zoom and press M for the map, quality and time controls. On mobile use the joystick. Press E near the guide or a founder to talk.

The live directory starts empty. Choose List your building to preview an architecture and customize your founder. Text submissions are stored privately in D1 until payment is confirmed. See [checkout setup](PAYMENTS.md) and the [tier guide](docs/tiers.jpg). Open Founder dashboard on the same browser and hostname to edit or create a private one-use recovery code. Save the code before clearing browser data. See [dashboard instructions](FOUNDER.md). Logos and photo avatars currently use local drafts. No checkout is live. The visitor card estimates active browsers in the last five minutes without sharing player positions.

## Development

Use Node 24, npm ci and a WebGL 2 browser. Follow [Deployment](DEPLOYMENT.md) to run the empty launch environment. The primary backend is worker.mjs and Cloudflare D1. The older Node/PostgreSQL edition is an isolated development tool. To regenerate buildings run npm run models. For the explorer run node character.mjs.

See [Infrastructure](INFRASTRUCTURE.md), [cost estimates](COST_ESTIMATION.md), [schema](DATABASE_SCHEMA.md), [migration and recovery](DATABASE_MIGRATION.md), [API](DATABASE_API.md), [database tests](DATABASE_TEST_REPORT.md) and [rendering measurements and screenshots](DEPLOYMENT_TEST_REPORT.md).
