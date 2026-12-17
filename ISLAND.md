# ROGOR Island · Product vision and roadmap

**A little world away from the world.**

This is the active product brief. It supersedes Venture Valley and any intermediate plan that kept software discovery on the island. The milestones below describe future work. Only the documentation and repository audit are in scope now.

## The visitor experience

Open a link and arrive in a miniature world. A fountain, a few welcoming buildings and visible paths give the visitor their bearings. The player can wander, sit still, or investigate a sound without a registration screen, checklist or sales prompt. The island should be worth revisiting even when every secret has been found.

| Place | What draws someone there | An optional moment to enjoy |
| --- | --- | --- |
| Welcome Village | A fountain, flowering trees and small public buildings | Read a sign, talk to a local guide or choose a seat outside the café |
| Sunset Beach | Sand, palms, calm water and a lighthouse | Walk to the end of the pier, listen to the sea or spot a shell |
| Whispering Forest | Winding trails, a pond and a wooden bridge | Notice a flower, follow fireflies or find the cabin |
| Moonlight Hills | A gentle climb, a campsite and an open horizon | Look through a telescope or rest by the fire |

Connect these places with a short, legible loop and a few side paths. Turn the existing city into part of the village. Buildings should feel right for their purpose and surroundings. A library can hold a short story, a shop a curious object, and an arcade a small game. No building represents a submitted business. There is no separate creator or startup district.

## Design rules

- Exploration is voluntary. Interactions begin with a key or tap, can be exited easily and never require a purchase.
- Keep the world in view. Use environmental landmarks, a small map, concise prompts, touch-friendly controls and an optional local journal. Discoveries are personal memories, with no competitive ranking.
- Let sound follow the surroundings. Offer gentle environmental sound and optional music after a visitor gesture, with an obvious mute control. Use audio cleared for the project.
- Keep play independent. Movement, camera, animation and scenery stay local. General-purpose backend functions must have a clear need. Anonymous traffic counts do not imply shared gameplay.
- Keep the island small and quick to enter. Reuse meshes, materials, animation and loading strategies. Measure transfer, time to the first rendered view, FPS and draw calls on comparable runs. Aim for less than 3 MB on a cold visit when practical. Check a real mainstream Android device before making device performance claims.

## Proposed milestones

| Order | Focus | Evidence for a future review |
| --- | --- | --- |
| 0 · Current | Direction, technical audit and dependency inventory | Current guidance is unambiguous, history is labeled and runtime files are unchanged |
| 1 | Island foundation | A walkable village, curved shore, ocean, forest and elevated viewpoint share a coherent map. Walking, cycling, swimming, camera and collision checks pass |
| 2 | Places and interactions | One interaction system supports benches, signs, flowers, a telescope and a campfire on desktop and touch. A visitor can leave any activity and resume walking |
| 3 | Atmosphere and discovery | Day and night lighting, local ambience, a few secrets and a small activity give each place character. Journal entries survive a reload and repeated visits do not duplicate them |
| 4 | Performance and accessibility | Compare cold loads, frame timing, draw calls and asset requests. Check touch targets, reduced visual clutter, mute behavior and travel between regions on real devices |

**Separate cleanup milestone** — Removing or archiving legacy functionality requires explicit approval. First review the [system inventory](SYSTEMS.md), retained data, dependencies and rollback plan. A future public island release should present only island experiences. This brief does not authorize implementation, cleanup, data changes or deployment.

## Outside the roadmap

Startup submission, marketplace search, founder profiles, project buildings, business metrics, rankings, paid placement and listing monetization are discontinued. Multiplayer, chat, character editors, currencies, complex inventories, large quest systems and massive world expansion are outside current priorities. Use a simple test for new work. Would the visitor enjoy this place or activity with no external product to promote?
