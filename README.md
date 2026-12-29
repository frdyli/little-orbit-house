# Little Orbit — discover, understand, build

[Open the live learning desk](https://frdyli.github.io/little-orbit-house/) · [Enter the 3D world](https://frdyli.github.io/little-orbit-house/play/)

[Foundations and learning quests](https://frdyli.github.io/little-orbit-house/#studio) · [Retained archive and weekly boards](https://frdyli.github.io/little-orbit-house/#archive) · [Private learning log](https://frdyli.github.io/little-orbit-house/#journal)

A React + TypeScript discovery and learning app paired with a Three.js exploration world. Browse new releases, new repositories, GitHub star popularity and measured star growth; learn with worked examples and simulations; keep private practice and portfolio drafts on your browser.

The public feed is scheduled every 3 hours through GitHub Actions. Actual runs can be delayed. The UI shows collection timestamps and per-source health. Star growth needs a real baseline, so it starts pending. Private progress is local and does not sync between devices.

## From discovery to practice

[Tech briefing](https://frdyli.github.io/little-orbit-house/) · [Research papers](https://frdyli.github.io/little-orbit-house/#discover/papers) · [Saved sources and private notes](https://frdyli.github.io/little-orbit-house/#discover/saved) · [Time-series lab](https://frdyli.github.io/little-orbit-house/#studio/time-series)

Pick a field in the briefing. The first three slots favor a dated change, recent measured GitHub growth and a research paper. A guided trial or a young repository can fill an empty slot. The ranking uses source metadata and explicit rules in [briefing.ts](app/src/domain/briefing.ts). It does not estimate user counts. A selected field also suggests a foundation to revisit.

Open a source to find its original link, a suggested experiment and related practice. Type a note with a tag such as `#time-series` to make it searchable in the collection. Each note uses the same source key as a learning quest, so revisions, recall and Markdown export stay together. Bookmarks retain a small local excerpt when a source rotates out of the live feed. Export a private backup before clearing browser storage or changing devices.

[Play Orbit Post](https://frdyli.github.io/little-orbit-house/#home/dispatch-1) · [Open the code](https://frdyli.github.io/little-orbit-house/#labs/dispatch-1)

Follow a delayed address change through a delivery system. The map, isolated JavaScript worker and optional pasted model reply all use the same eight inputs. The reference computes the highest eligible version. The exercise tests a single-pass implementation against that reference. It assumes a source-assigned version per parcel, and does not simulate a particular provider's event format.

Puzzle links carry a deterministic route number. Passing runs, explanations and trade-offs are private. The engineering case export includes code and test results, so review it before sharing. A saved run that matches the supplied reference is labelled accordingly.

## A useful little village

[Play the bakery repair](https://frdyli.github.io/little-orbit-house/play/?quest=bakery) · [Design review and inspirations](docs/playful-learning-design.md)

Help four neighbours with retries, Docker persistence, agent recovery and analytics joins. Predict, repair, run deterministic fixtures and keep your explanation in the existing learning log. Earn usable furniture, place and rotate it, and return for delayed recall. Choose an original capybara, bunny or cat. The market uses local earned seeds, with no payments or multiplayer trading.

Discovery now leads with goal-matched use cases, tradeoffs and a concrete trial. Compare up to three tools and keep a private assess/trial/adopt/hold decision in your journal. Stars remain an interest signal, not verified users or corporate approval.

## The walkable town and your own textbooks

[Enter town](https://frdyli.github.io/little-orbit-house/play/) · [My textbooks](https://frdyli.github.io/little-orbit-house/#library) · [Executable practice](https://frdyli.github.io/little-orbit-house/#labs) · [Town architecture and exact scope](docs/town-and-hands-on-learning.md)

Continuous streets connect a home, shops, library, school, office, cafe and research studio. Clothes are visible on your companion. Buy furniture copies, arrange floor/wall/table items, and expand the home. Import digital PDFs, Markdown or notes privately; organise shelves, annotate page-linked sections, approve source-derived cards and review them with FSRS. CodeMirror workbenches execute JavaScript, Pyodide Python and SQLite with fixture feedback, timeouts and isolated workers. Ten initial missions cover practical SWE, analytics, graph and ML boundaries. Prompt regression cases accept responses you produce in a chosen model, without paid model calls from the app.

Imported text/cards have a separate library backup; original file bytes stay on the importing device. The existing game/journal backup includes code artifacts and home state. All progress is local; the public GitHub refresh never reads it.

## Run locally

```sh
npm install
npm run build
python -m http.server 8080 --directory site
```

`npm run dev` starts Vite for UI development. Use the built site server above for the complete data and 3D experience.

## Architecture and implementation

[Architecture review, audit, tradeoffs and expansion guide](docs/architecture-review.md)

Content packs define 24 prerequisite-linked foundations and 18 world districts. Source-derived practice activities use reusable templates and renderers. The current feed is bounded; retained monthly archive pages and weekly boards preserve discoveries. Learner entries pin activity revisions and keep evidence, recall answers and review dates privately. Backups can be merged into another browser.


- `content`: versioned concept graph, practice templates and world expansion packs.
- `app/src`: typed React interface, runtime snapshot validation, pure ranking/simulation functions and local state.
- `world`: Three.js scene, movement/pathfinding and page-flip interactions. Shared progress uses `orbit-house-private-v1`.
- `scripts/refresh.py`: public ingestion, bounded repository inspection and measured star history. No repository code is executed.
- `site/data`: public content and generated snapshots. Never put personal notes or API secrets here.
- `.github/workflows`: checks, scheduled refresh and GitHub Pages publication.
- [Earlier v2 scope](docs/v2/IMPLEMENTED.md), [larger product proposal](docs/v2/README.md), [architecture](docs/v2/architecture.md).

## Checks

```sh
npm run typecheck
npm run test:app
npm run test:world
python -m unittest discover -s tests -v
# after building, with Playwright + Chromium installed:
python tests/browser_smoke.py
python tests/learning_browser.py
python tests/campus_browser.py
python tests/village_browser.py
node scripts/standalone-world.mjs
python tests/world_browser.py
```

The source lists are in `scripts/sources.json`. The basic feed needs only the automatic Actions GitHub token. Optional server-side OpenAI summaries use `OPENAI_API_KEY` and `OPENAI_MODEL`; browsing needs neither. Source coverage is bounded, and stars indicate interest rather than verified quality or safety.
