# Library decisions and primary sources

Checked 15 December 2026. These are capability references and design recommendations, not a plan to install every dependency. Verify compatible versions, licenses and integration requirements when implementing a slice. No version upgrades or new runtime libraries are installed by this proposal.

## Core direction

| Library/tool | Intended use | Introduce when | Boundary to remember |
|---|---|---|---|
| [React + TypeScript](https://react.dev/learn/typescript) | Reusable typed UI and explicit view state | First migration slice | Types compile away; validate external data separately |
| [Vite](https://vite.dev/guide/static-deploy.html#github-pages) | Development/build pipeline | First migration slice | Set the repository base path and compatible routing |
| [Zod](https://zod.dev/) | Runtime content/API/model-output validation | Shared content contracts | A structurally valid explanation can still be factually wrong |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | Component-based 3D scene | After shared shell/content work, or one district at a time | Keep transforms in frame refs; measure GPU work |
| [Drei](https://github.com/pmndrs/drei) | Selected loaders, controls, helpers and adaptive-quality tools | As a specific scene feature needs one | Do not import/use helpers without a concrete purpose |
| [Zustand](https://github.com/pmndrs/zustand) | Shared local interaction/world UI state | When prop boundaries become awkward | Not a second copy of server content or every-frame position |
| [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview) | Server-state loading, caching and revalidation | When an API is introduced | Query keys and user scope must be correct |
| [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction) | Dialog/menu/tab primitives under the custom cozy theme | Reader/search shell | App-level labeling, focus flow and accessibility still need testing |

## More interactive learning

| Library/tool | Intended use | Introduce when | Boundary to remember |
|---|---|---|---|
| [React Flow](https://reactflow.dev/) | Prerequisite maps and workflow editors | Roadmap/workflow slice | It is a diagram/editor layer; execution semantics belong elsewhere |
| [MiniSearch](https://github.com/lucaong/minisearch) | Browser lexical/fuzzy search | Search slice before backend | Measure relevance against actual queries |
| [Shiki](https://github.com/shikijs/shiki) | Read-only source snippets | Developer anatomy slice | Highlighter, not parser or proof of runtime behavior |
| [Tree-sitter](https://tree-sitter.github.io/tree-sitter/using-parsers/) | Structured source parsing and symbol/span extraction | Bounded repository analyzer | Syntax structure is not a complete dynamic call graph |
| [StPageFlip](https://github.com/Nodlik/StPageFlip) | Existing animated book presentation | Retain through a controlled adapter | Lessons also need a normal readable view |
| [Sandpack](https://sandpack.codesandbox.io/docs) | Supported editable JS/TS examples | After deterministic labs and isolation design | Account for bundler/network dependencies and execution origin |
| [Pyodide](https://pyodide.org/en/stable/usage/index.html) | Compatible small Python exercises | A concrete Python lab needs it | Use a worker for responsiveness; package/runtime limits apply |

## World scale and art

| Library/tool | Intended use | Introduce when | Boundary to remember |
|---|---|---|---|
| [React Three Rapier](https://github.com/pmndrs/react-three-rapier) | Physics integration | Slopes, moving platforms, physical props | Not required merely to make the map bigger |
| [ecctrl](https://github.com/pmndrs/ecctrl) | Character controller on R3F/Rapier | The physics slice | Check peer-dependency compatibility and input behavior |
| [Recast Navigation JS](https://github.com/isaac-mason/recast-navigation-js) | Navmesh creation/querying | Terrain/room complexity exceeds the tested grid model | Bake static navmeshes when appropriate; WASM/runtime cost matters |
| [glTF Transform](https://gltf-transform.dev/) | Asset optimization pipeline | Authored GLB assets arrive | Check compressed visual quality and runtime decoder support |
| [Blender](https://www.blender.org/) | Original furniture/character/scene assets | Art direction and asset budget are defined | Track licenses/provenance for any third-party assets |

## Backend and workflows

| Library/tool | Intended use | Introduce when | Boundary to remember |
|---|---|---|---|
| [Hono on Node](https://hono.dev/docs/getting-started/nodejs) | Typed application API | Accounts/cloud progress need a server | Requires a backend host, unlike static Pages |
| [PostgreSQL](https://www.postgresql.org/docs/current/) | Content relations, private progress, artifacts, search | Backend slice | Transactions, indexes, backups and authorization need design |
| [Drizzle](https://orm.drizzle.team/docs/overview) | Queries and migrations | Backend slice | Understand the underlying SQL and schema constraints |
| [pg-boss](https://github.com/timgit/pg-boss) | Postgres-backed background jobs | Actions is insufficient for latency/history/concurrency requirements | Atomic job processing does not make outside effects exactly-once |
| [LangGraph](https://docs.langchain.com/oss/javascript/langgraph/persistence) | Later real agent workflow runtime | The simulated workflow teaches a validated useful pattern | Plan checkpoints, scope, budgets, side effects and recovery |

## Quality and learning references

- [React: Thinking in React](https://react.dev/learn/thinking-in-react) — components, UI states and data flow.
- [TypeScript basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html) — static type checking and strictness.
- [R3F performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) — rendering costs, on-demand rendering and scaling considerations.
- [Postgres full-text search](https://www.postgresql.org/docs/current/textsearch.html) — an initial server-search baseline.
- [Postgres row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — per-row restrictions, with attention to privileged-role behavior.
- [Playwright accessibility testing](https://github.com/microsoft/playwright/blob/main/docs/src/accessibility-testing-js.md) — integration with axe; automated checking is only part of accessibility validation.
- [Roediger and Karpicke 2006](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf) — primary experiment motivating retrieval tasks, not proof that Little Orbit improves engineering skill or user retention.

## Deliberately deferred

Do not add multiplayer infrastructure, Kubernetes, a graph database, a separate vector database, a separate cache cluster, an arbitrary code execution service, or a multi-agent swarm merely to make the stack look advanced. Add a component when a specific requirement and a measurable comparison justify its operational cost.
