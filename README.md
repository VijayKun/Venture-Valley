# Venture Valley

[Enter Welcome Plaza](https://venture-valley.vijaykun-venture.workers.dev) and explore 30 fictional SaaS products across five districts. Each visitor plays independently. The Cloudflare edition supports local drafts. Shared listing edits are available in the PostgreSQL edition.

## Explore

Walk with WASD or the arrows, sprint with Shift and jump with Space. Drag to look up or around and scroll to zoom. On a narrow screen use the joystick. Press E near the guide or a founder to start a conversation. Click the text to skip typing. Choose Goodbye or press Escape to leave. The website option opens a new tab. Demo sites are placeholders.

Press M or click the minimap for fast travel, return to spawn, graphics and day or night settings. Search by name, founder or category. Your discoveries and save data stay in this browser.

## Create a listing

Choose List your building. Set the website, product details, optional metrics and founder story. Customize the reusable avatar and its outfit, then drag to rotate. For a photo, choose a front-facing image, position the crop and confirm permission and public visibility. Only the processed texture goes into the listing. Use Edit product in the same browser to replace or remove a published photo in the database edition. Local drafts are unencrypted. Avoid entering sensitive information.

## Development

Use Node.js 22.14+ or 24, npm and a WebGL 2 browser. Run these commands from the project root.

~~~sh
npm ci
npm run build:edge
npm run preview
~~~

Open [the local Worker](http://127.0.0.1:8787). Use npm.cmd in PowerShell if script execution is restricted. For PostgreSQL setup, tests and production releases see [Deployment](DEPLOYMENT.md). See also [Infrastructure](INFRASTRUCTURE.md), [cost estimates](COST_ESTIMATION.md) and [test results](DEPLOYMENT_TEST_REPORT.md).

The source includes the original models. Regenerate the explorer with node character.mjs and the building library with npm run models. The scene, movement and plaza live in app/Scene.tsx and app/Plaza.tsx. See app/stream.ts for chunk loading, app/registry.ts for classification, app/api/world for allocation and app/founders.ts for scripted dialogue.
