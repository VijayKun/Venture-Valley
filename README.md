# Venture Valley

A single-player SaaS discovery world with 24 fictional products and four connected regions. Demo doors use example.com. Submitted websites open in a new tab.

## Run locally

Use Node.js 22 or 24 and a WebGL 2 browser. In this directory run

```sh
npm ci
npm run dev -- -H 127.0.0.1 -p 3101
```

Open [Venture Valley](http://127.0.0.1:3101). On Windows PowerShell use npm.cmd if script execution is restricted. For production use `npm run build` followed by `npm start`.

## Explore

- Walk with WASD or arrows, sprint with Shift, jump with Space. Drag to look and scroll to zoom. Use the lower-left joystick and drag the scenery on touch screens.
- Walk up to a founder and press E or tap Talk to founder. Choose a question, tap the text to reveal it immediately, and use Goodbye or Escape to leave. Visit your product opens the website. Only the first visit increments discovery progress. Allow pop-ups for the local site.
- Click the minimap or press M for travel, aerial view, daylight and graphics controls. Follow the village loop to the bridges. The city is northeast across the lake.
- Search for a product, category, founder or building type. The sorting menu ranks launches, MRR, users or visits. Select a result to travel.
- Submit a product and preview its building. To change metrics, return to the entrance and select Edit product. Revenue and active users are optional. Each region has 12 additional local plots. Logo images are limited to 250 KB and browser storage limits apply.

## Implementation

The original explorer GLB is included in public. Run `node character.mjs` to regenerate it. The landscape and buildings use procedural instanced geometry. Physics uses Rapier. Ambient audio is synthesized locally.

app/data.ts contains demo data, Zustand state, stable plots and separate inclusive lower thresholds for MRR and active users. The higher qualifying tier wins. Undisclosed products use a neutral lodge. There is no verification service. Browser storage keys are valley-products and valley-lake-view. Clearing site data removes submissions and progress. Use the same host and port to keep your save.

app/models.ts generates the landscape and architecture. app/Scene.tsx controls rendering and physics. app/Game.tsx handles the HUD, product forms and map.

## Check

Run `npx tsc --noEmit`. With the local dev server on port 3101 and Chrome installed, run `npm test` for the Playwright smoke test. It uses an isolated browser session and writes screenshots under test-results.


## Founder listings

Choose List your building (+ on mobile), then Customize your founder. Adjust the avatar, outfit and accessories. Drag the preview to turn it. The Walk option plays in place in the editor. Founders stay at their entrances in the world. Add a pitch, target audience, explanation and up to three pairs of FAQ questions and answers.

Optionally select a clear, front-facing photo. Position the face with the three sliders, confirm permission and public visibility, then apply the crop. The local listing keeps a feathered 256 × 256 face texture. The original file is never uploaded. To replace or delete it, visit the entrance, select Edit product, expand Customize your founder and save the updated listing. Use the same browser profile and origin. Browser storage is local and unencrypted.

The review flow saves locally. No checkout, public listing, identity verification or AI service is enabled. The online indicator counts distinct anonymous browser IDs with a heartbeat in the last 45 seconds on the current server process. A production deployment with multiple instances would need a shared store.

Use app/founders.ts for scripted responses, app/Founder.tsx for the shared rig, head projection and poses, and app/AvatarEditor.tsx for photo preparation. No facial recognition is performed. The map's graphics menu includes a manual Nightfall switch and ambient volume. The speaker icon toggles sound.
