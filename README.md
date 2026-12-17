# ROGOR Island

*A little world away from the world.*

ROGOR Island is a small, single-player 3D island for quiet exploration in a browser. A visitor might follow a path from a village café to a woodland pond, find a hidden note, then sit on a pier and listen to the waves. Enjoying the place is enough. No account, score or purchase is required by the design.

**Project status** — The island is the approved product direction. The existing application still reflects Venture Valley. This documentation milestone changes no code, data or deployed experience.

## Start here

- [Product vision and roadmap](ISLAND.md) defines what belongs on the island, what is out of scope and how to assess future milestones.
- [Technical audit and retirement plan](SYSTEMS.md) maps the current implementation to reusable systems, dependencies and data that need separate review.
- [Contributor guidance](AGENTS.md) sets the direction for future changes.

## Existing foundation

The repository contains a Next.js and React client, Three.js rendering through React Three Fiber, Rapier collision handling, a reusable character rig and 54 building assets. The current hosting stack uses Cloudflare Workers, static assets and D1. The repository name and Cloudflare resource names remain unchanged.

For local work on the existing client, use Node 24, run `npm ci` then `npm run dev`, and open the local address in a WebGL 2 browser. The Next.js development environment and the production Worker have different backend paths. Use isolated local data for testing.

## Historical material

The [previous README](VENTURE_VALLEY_HISTORY.md) preserves the former directory specification and links to its operational notes. Those documents explain the existing system. They do not set current product goals. The new direction supersedes the proposed hybrid island with a Creator Town directory as well.
