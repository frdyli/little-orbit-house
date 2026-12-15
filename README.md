# Little Orbit — discover, understand, build

[Open the live learning desk](https://frdyli.github.io/little-orbit-house/) · [Enter the 3D world](https://frdyli.github.io/little-orbit-house/play/)

A React + TypeScript discovery and learning app paired with a Three.js exploration world. Browse new releases, new repositories, GitHub star popularity and measured star growth; learn with worked examples and simulations; keep private practice and portfolio drafts on your browser.

The public feed is scheduled every 3 hours through GitHub Actions. Actual runs can be delayed. The UI shows collection timestamps and per-source health. Star growth needs a real baseline, so it starts pending. Private progress is local and does not sync between devices.

## Run locally

```sh
npm install
npm run build
python -m http.server 8080 --directory site
```

`npm run dev` starts Vite for UI development. Use the built site server above for the complete data and 3D experience.

## Architecture and implementation

- `app/src`: typed React interface, runtime snapshot validation, pure ranking/simulation functions and local state.
- `world`: Three.js scene, movement/pathfinding and page-flip interactions. Shared progress uses `orbit-house-private-v1`.
- `scripts/refresh.py`: public ingestion, bounded repository inspection and measured star history. No repository code is executed.
- `site/data`: public content and generated snapshots. Never put personal notes or API secrets here.
- `.github/workflows`: checks, scheduled refresh and GitHub Pages publication.
- [Shipped scope and limitations](docs/v2/IMPLEMENTED.md), [larger product proposal](docs/v2/README.md), [architecture](docs/v2/architecture.md).

## Checks

```sh
npm run typecheck
npm run test:app
npm run test:world
python -m unittest discover -s tests -v
# after building, with Playwright + Chromium installed:
python tests/browser_smoke.py
node scripts/standalone-world.mjs
python tests/world_browser.py
```

The source lists are in `scripts/sources.json`. The basic feed needs only the automatic Actions GitHub token. Optional server-side OpenAI summaries use `OPENAI_API_KEY` and `OPENAI_MODEL`; browsing needs neither. Source coverage is bounded, and stars indicate interest rather than verified quality or safety.
