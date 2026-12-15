# Little Orbit v2: a learning world for people who build

Design proposal · 15 December 2026 · based on repository snapshot `bba949e4c28e27fe7dc25d4df93e736f50ab9a5f`.

This is a product and engineering exploration. It does **not** claim the proposed backend, React migration, expanded landscape, courses, or playgrounds have been implemented or deployed.

## The recommendation

Develop Little Orbit into a place where people discover what changed, investigate how it works, practice the underlying ideas, and build something they can explain. The 3D world and organized workspace should be two views of the same learning system.

The key differentiator is **a path from a tool to transferable engineering knowledge**. For example: discover a workflow library → understand state machines and checkpoints → inspect a real execution path → build a small durable workflow → inject a failure → explain the tradeoffs → publish evidence.

## Read the proposal

| Document | Decisions it covers |
|---|---|
| [Product, world, learning, and retention](product-and-world.md) | Bigger landscape, taxonomy, search, books, roadmaps, playgrounds, habit loops, metrics |
| [System architecture and migration](architecture.md) | Current-code audit, React/TypeScript choices, frontend/backend boundaries, data, search, ingestion, privacy, observability |
| [Build order and acceptance criteria](delivery-plan.md) | Prioritized releases, vertical slices, measurable completion, experiments, dependency gates |
| [Example: learn how Little Orbit works](examples/learning-from-this-repo.md) | Actual files and functions, architecture reasoning, a reconstructable exercise, review and failure analysis |
| [Library decisions](libraries-and-sources.md) | Selected libraries, what each adds, when to introduce it, primary sources |
| [World atlas data](../../design/v2/world-atlas.json) | Fourteen districts, landmark interactions, intended outputs, connections, rollout phases |
| [Domain contracts](../../design/v2/contracts.ts) | Proposed typed content, evidence, lesson, roadmap, progress, and workflow shapes |

## First release to build

Build a React + TypeScript application shell around a shared content model. Migrate one complete learning journey: **search for a tool → open its developer explanation → complete a small exercise → save evidence → see the same progress in the world and dashboard**.

Use Little Orbit's own repository as the first developer explanation. It has real source, visible behavior, a pathfinding regression, and existing tests. Add three substantive lessons before adding more decorative islands.

The next world expansion should be a small town with distinct buildings and short routes. Use district loading and fast travel. A much larger continuously loaded scene would add waiting and navigation burden before it adds learning value.

For Yongjia, start with API reliability, testing, debugging, database reasoning, and latency; pair that practical lane with one research interest such as temporal coherence, graphs, ML, or RL. Keep a separate curiosity and hobby lane so the product supports more than career preparation. These are independent educational suggestions, not Stripe's internal curriculum.
