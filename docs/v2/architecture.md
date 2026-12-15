# System architecture and migration

This is a proposed target, based on inspection of the current repository at `bba949e4c28e27fe7dc25d4df93e736f50ab9a5f`. It is not a claim that the target services are running.

## 1. What the existing project gets right

The prototype has real WebGL rendering, movement and pathfinding tests, browser checks, a working static deployment, configured-source collection, source URLs, failure fallback, optional server-side model calls, and a useful separation between public content and browser-local progress. Those are foundations to preserve during migration.

Plain JavaScript and direct Three.js were reasonable for producing and validating the first playable slice without replacing the dashboard. At the proposed product scope, stronger contracts and smaller modules become worthwhile.

## 2. Findings from actual code

| Current location | Finding | Proposed response |
|---|---|---|
| `world/main.js` | Rendering loop, input, DOM dialogs, storage, content loading and book lifecycle are in one dense module | Split world runtime, UI, content adapters, persistence and interaction commands |
| `world/main.js:openBook` | Lessons reuse objective strings and repeated generic paragraphs | Introduce structured lesson blocks, assessments, examples and evidence requirements |
| `world/main.js:frame` | DOM labels/styles are updated in the render loop, and the world still renders behind reading dialogs | Update UI on relevant changes; reduce or pause rendering while reading; profile before setting budgets |
| `world/scene.js:createScene` | A large imperative scene factory creates repeated objects and all current districts together | Declarative district components, reusable assets, instancing where useful, lazy district loading and disposal |
| `world/model.js:pathTo` | Fixed grid, repeated open-list sorting, hard-coded geometry | Preserve tested small-world behavior; replace with a priority queue first, and consider a navmesh when terrain/scale requires it |
| `site/app.js` | Full HTML regeneration and rebinding for many interactions, with duplicate view/storage logic | Component UI with one shared content and progress layer |
| `site/app.js` and world book completion | Progress identifies some lessons by track plus numeric index | Stable lesson/version IDs with an explicit legacy mapping |
| Browser storage | Read-modify-write JSON is local to one browser and can lose concurrent changes across tabs | Versioned storage adapter now; idempotent event sync and optimistic concurrency when accounts arrive |
| `scripts/refresh.py` | Curated resources, releases and candidates converge into generic cards | Typed entities with source revisions, release-specific fields, and linked developer explanations |
| `scripts/refresh.py` | Excerpts/optional summaries have URLs but not a full claim-to-span/code explanation model | Preserve raw source snapshots, hashes, supporting spans, evidence level and review state |
| `scripts/refresh.py` | Collection and optional model enrichment share one run | Separate deterministic collection, enrichment, validation and publication stages |
| Docs and About dialog | Some prose still describes the 3D world as a future feature | Keep capabilities and known limitations in a maintained manifest used by docs and UI |

These are observations and engineering judgments, not security or performance benchmark results. The current code has no demonstrated need for microservices or Kubernetes.

## 3. Language and framework choices

React is a UI library. TypeScript adds static checking and tooling to JavaScript and compiles to JavaScript. They address different concerns. A language switch alone will not fix scene performance, weak content, unclear state ownership, or missing tests.

### Recommended target

| Layer | Choice | Why this fits | Important limit |
|---|---|---|---|
| Web app | React + TypeScript + Vite | Components, typed props/events, a straightforward static build and incremental migration | No automatic server rendering or API hosting |
| Navigation | A React router with URL-backed content state | Shareable lessons, preserved filters, back/forward behavior, mode switching | Use hash routing or generated entry pages while on GitHub Pages; arbitrary deep links need hosting support |
| 3D view | React Three Fiber + selected Drei helpers | Reusable scene components integrated with the UI | Keep frame updates outside React component state; optimization is still required |
| Local interaction state | Zustand where state crosses world/UI boundaries | Small explicit store for current interaction, selected destination, preferences | Do not duplicate server content or write every frame to it |
| Server data cache | TanStack Query when an API exists | Loading/error/cache/revalidation behavior for API data | A cache does not replace authorization, persistence or a job system |
| Contracts | TypeScript types plus Zod validation | Shared developer contracts and runtime validation at external boundaries | TypeScript types alone do not validate JSON or model outputs |
| API | Hono on Node.js, TypeScript | A small API with the same main web language and testable modules | Must be deployed separately from static GitHub Pages |
| Database | PostgreSQL + Drizzle migrations/queries | Relational content/progress/evidence, transactions, indexed search, readable SQL concepts | A schema/ORM does not enforce every product invariant or permission automatically |
| Background work | Existing Actions collector first; Postgres-backed jobs such as pg-boss when needed | Incremental path to retries, concurrency, job history and idempotent stages | External side effects still need their own idempotency controls |
| Research compute | Python jobs for ML/RL/quant tasks that need that ecosystem | Uses appropriate numerical and research libraries | Do not add a Python web service until a real compute boundary requires it |
| Testing | Existing regression/browser tests, then Vitest, React Testing Library, Playwright and axe | Behavior, contracts, UI and accessibility checks | Automated checks do not replace actual task-based usability testing |

Choose a modular monolith with a worker process. Separate code modules and deployable roles without distributing every feature into its own service. Go or Rust may be useful for a future measured CPU bottleneck; they are not necessary to make this portfolio credible.

Next.js becomes a reasonable alternative if public content publishing needs substantial server rendering, authenticated server routes, or integrated full-stack deployment. The immediate React migration can use Vite and keep the static hosting model. Avoid changing rendering framework, backend, database, world physics, authentication, and curriculum all at once.

## 4. Repository organization

These paths are proposed module boundaries, not directories already implemented.

| Path | Responsibility |
|---|---|
| `apps/web` | React shell, organized workspace, world route, lesson reader, search, project pages |
| `apps/api` | Authentication integration, authorized application endpoints, quotas, publication commands |
| `apps/worker` | Collection, source parsing, repo analysis, enrichment, indexing, export jobs |
| `packages/contracts` | Shared schemas, identifiers, API DTOs, event envelopes |
| `packages/learning` | Lesson progression, prerequisite logic, review scheduling, evidence rules |
| `packages/world` | District manifests, movement interfaces, interactions, scene/asset adapters |
| `packages/content` | Authored content, source adapters, normalization, publication validation |
| `packages/workflows` | Workflow definitions, simulated runner, trace schema, later real-runtime adapters |
| `packages/ui` | Accessible dialogs, search controls, typography, navigation, design tokens |
| `content` | Versioned authored lessons, developer anatomies, projects and decision records |
| `tests` | End-to-end fixtures, failure cases, sample repos, accessibility and migration checks |
| `docs/adr` | Short architecture decision records: context, decision, alternatives, consequences |

Use a workspace and one lockfile once multiple packages are useful. Start by extracting two or three actual shared packages; do not create empty package scaffolding for every box in a diagram.

## 5. Data and state ownership

| State | Owner | Persistence | Update pattern |
|---|---|---|---|
| Character transform, velocity, animation | World runtime/ref | Occasional position checkpoint only | Frame loop with bounded timesteps |
| Open book, selected node, active panel | React/local store | Usually URL/session | UI events |
| Public lessons/resources/releases | Content repository or API | Versioned files/DB | Validated publication and cache revalidation |
| User learning history | Learning service | Local adapter first, private DB later | Stable IDs and versioned evidence events |
| Decor layout | World preference service | Local first, private DB later | Explicit edit transaction and autosave |
| Ingestion/analysis jobs | Worker | Job records and artifact storage | Bounded retries and idempotency keys |
| Agent runs and traces | Workflow runtime | Private run store | Append step events and checkpoints |
| Executable learner code | Isolated sandbox | Explicit user save/export | No application credentials or privileged session access |

Switching world/dashboard must not create a second copy of the lesson or progress. Store an activity reference such as lesson ID, version, block, and selected tab; change the presentation around it.

## 6. Core records

Use stable IDs and explicit relations for sources, source snapshots, releases, repositories, repo snapshots, analysis revisions, concepts, lessons, assessments, labs, projects, roadmaps, prerequisite edges, progress events, artifacts, workflow templates, workflow runs and publication revisions.

A release can link to a repository or model, which can link to a developer anatomy and several lessons. A lesson can teach several concepts. A roadmap orders selected lessons toward a goal. A user's progress is attached to a specific lesson version and evidence rather than the position of a string in an array.

Keep these differences explicit:

- A source snapshot is evidence, not a generated explanation.
- A repository commit is code identity; an analysis revision is an interpretation of that code.
- A run trace is an observation under stated conditions, not universal behavior.
- A user submission can be attempted without being accepted as correct.
- A published case study is separate from the private draft and raw run artifacts.
- A workflow diagram is separate from a running workflow and its permissions.

The draft contracts in `design/v2/contracts.ts` describe these boundaries. Runtime schemas and migrations still need implementation.

## 7. Public content and ingestion

```mermaid
flowchart TD
  Sources["Official sources and pinned repos"] --> Fetch["Collect and snapshot"]
  Fetch --> Parse["Parse and normalize"]
  Parse --> Draft["Draft explanation and links"]
  Draft --> Validate["Validate evidence and schema"]
  Validate --> Review["Review uncertain claims"]
  Validate --> Publish["Publish eligible content"]
  Review --> Publish
  Review --> Reject["Return or reject draft"]
  Publish --> Index["Update search index"]
  Publish --> Cache["Invalidate content cache"]
```

Collection is deterministic code. Store URL, fetched time, source time where available, content hash and relevant response metadata. Normalize dates into actual timestamp values. Preserve whether a field came from an announcement, code, an observation, or an inference.

Repository analysis starts with a selected allowlisted repository and immutable commit. Fetch bounded files, detect manifests/entry points/tests, parse supported languages, and build a navigable file/symbol index. Use syntax parsing such as Tree-sitter where it improves accuracy. Distinguish imports, syntactic calls, and actual runtime execution. Skip generated/vendor/binary files and enforce file/byte/time limits. Treat README and code comments as untrusted content for the summarizer.

Generate summaries and suggested explanations as drafts with citations to source locations. Validate the output shape and cited identifiers. A review stage approves claims and exercises. Invalidate dependent explanations when their source snapshot changes. Mark older explanations as tied to their original revision rather than silently presenting them as current.

Use per-stage idempotency keys, for example `(sourceId, sourceHash, stageVersion)`, and record retries, errors, queue lag and publication state. A queue's atomic job claim does not make an external model request or tool action exactly-once. Avoid duplicate publication with DB constraints and transactions; use external request idempotency where supported.

Do not make runtime visits depend on a live model. Cache reviewed explanations and serve them like ordinary content. An optional “ask about this snapshot” feature should retrieve relevant source spans, cite them, state uncertainty, and run within a server-side budget.

## 8. API and storage boundaries

Example logical endpoints, not an implemented API:

| Endpoint | Purpose | Visibility |
|---|---|---|
| `GET /api/catalog` | Filtered published content | Public, cacheable |
| `GET /api/resources/:id` | Resource and latest published explanation | Public |
| `GET /api/repos/:id/analyses/:revision` | Immutable source-backed walkthrough | Public if source and publication are public |
| `GET /api/lessons/:id?version=...` | Versioned lesson blocks | Public or explicitly entitled |
| `GET /api/search` | Typed ranked results with filters | Public catalog; private results authorized separately |
| `POST /api/me/progress-events` | Idempotent private event batch | Signed-in user |
| `GET /api/me/roadmap` | Personal plan and review queue | Signed-in user |
| `POST /api/lab-runs` | Create a bounded sandbox run | Signed-in user, quotas |
| `GET /api/lab-runs/:id` | Run state and trace | Run owner or authorized scope |
| `POST /api/workflow-runs` | Start a scoped simulated/approved real workflow | Signed-in user, server-validated permissions |
| `POST /api/projects/:id/publish` | Publish a reviewed public projection | Project owner, explicit publication |

Use cursor pagination for large feeds. Cache immutable public revisions. Validate all external data and enforce ownership on the server; do not rely on hiding private UI. Postgres row policies can add defense in depth, but service-role or privileged access can bypass policies, so application authorization and cross-user tests remain essential.

Keep public source snapshots and private artifacts in separate namespaces and access paths. Protect credentials in server-side secret storage. The first organization-learning features should use synthetic data. Actual enterprise integrations require explicit tenant identity, scoped connections, audit records and revocation before touching real organizational sources.

## 9. Playground execution

There are three increasing execution levels:

1. Deterministic browser simulations: manipulate parameters and inspect a controlled state machine. This should ship first.
2. Bounded client runtimes: selected JS/TS examples in an isolated preview origin, or supported Python exercises in a Pyodide worker. A worker protects responsiveness, not by itself every security boundary. No application secrets should be available to learner code.
3. Remote ephemeral sandboxes: only when exercises need backend processes or unsupported packages. Authenticate requests, restrict resources and egress, set wall-clock limits, support cancellation, and destroy the environment afterward.

Sandpack can help present supported editable examples, but review its bundler/network dependencies and isolation behavior for the chosen integration. Pyodide is suitable for compatible browser Python exercises, not a promise of arbitrary native packages or GPU model training. Do not run user code in the application API process.

For agent learning, a React Flow graph is a frontend representation. A separate validator checks node schemas, scopes, bounded loops, maximum steps, budgets and permitted tools. A simulated runner comes first. A real runtime such as LangGraph can later provide graph execution and persistence, but requires deliberate state, checkpoint, side-effect and failure design.

## 10. Search design

Start with a build-time index for public content and evaluate it against a small labeled query set. Weight titles, outcomes, concepts, symbols and useful synonyms. Use explicit filters before semantic reranking. Cache results; avoid model calls while typing.

When a backend is present, Postgres full-text search and suitable indexes are a sensible baseline. Add vector retrieval/reranking only if measured relevance improves enough to justify latency, cost and operational complexity. Never mingle private notes into a public index. Search result snippets should name the matching concept and content type.

## 11. World scalability

Define districts and interactions as data, with reusable rendering components. Render repeated trees, stones and props using instancing or shared resources when measurement supports it. Optimize authored GLB assets with glTF Transform and appropriate compression after checking visual quality and decoder support. Limit texture sizes and dynamic shadows. Use adaptive quality, suspend or reduce rendering while reading, and explicitly release district resources.

Separate walkable geometry from decorative meshes. Keep the existing movement tests during migration. Add Rapier/ecctrl when introducing slopes, moving platforms and richer physical interaction; add Recast navigation when grid paths no longer fit the terrain or scale. Decor edits must validate footprints and preserve access to exits and interactions before committing a layout.

Measure startup, long tasks, frame-time percentiles, memory, renderer draw calls and asset bytes on named devices and graphics settings. R3F is an integration layer, not an automatic performance upgrade. A smooth camera on a development laptop does not establish acceptable mobile performance.

## 12. Deployment stages

| Stage | Hosting | New operational responsibility |
|---|---|---|
| Current | GitHub Pages + Actions + browser-local data | Feed freshness, build/deploy status, source quality |
| React migration | Same static host with correct Vite base and compatible routing | Bundle budgets, route compatibility, local data migration |
| Accounts and API | A web host supporting the app/API origin plus API/worker runtime, Postgres and artifact storage | Auth, authorization, secrets, backups, migrations, quotas and costs |
| Heavy experiments | Separate ephemeral compute only as needed | Sandbox limits, scheduling, cancellation, artifact cleanup |

GitHub Pages cannot run the proposed Node API or database. A new backend is a real hosting/deployment decision; no service has been provisioned by this proposal. Prefer a same-origin app/API setup for authenticated features once a suitable host is chosen, rather than depending on cross-site cookies or permissive CORS.

## 13. A portfolio-quality engineering narrative

Keep short decision records for React migration, state ownership, search baseline, source provenance, local-to-cloud migration, content versioning, runtime isolation, navigation/physics, and hosting.

Show a small number of measured results with the workload and environment. Include one failure story and its regression test, one migration that preserved user data, one content-quality evaluation, and one accessibility task. Publish reproducible fixtures and clearly label incomplete capabilities. Do not claim this project runs at enterprise scale because its diagram contains an organization box.

## Primary documentation

- [React with TypeScript](https://react.dev/learn/typescript)
- [TypeScript basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)
- [Vite static deployment](https://vite.dev/guide/static-deploy.html#github-pages)
- [R3F performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)
- [Zod](https://zod.dev/)
- [Hono on Node](https://hono.dev/docs/getting-started/nodejs)
- [Drizzle](https://orm.drizzle.team/docs/overview)
- [Postgres full-text search](https://www.postgresql.org/docs/current/textsearch.html)
- [Postgres row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [pg-boss](https://github.com/timgit/pg-boss)
- [Tree-sitter](https://tree-sitter.github.io/tree-sitter/using-parsers/)
- [Pyodide workers](https://pyodide.org/en/stable/usage/webworker.html)
- [Sandpack](https://sandpack.codesandbox.io/docs)
- [LangGraph persistence](https://docs.langchain.com/oss/javascript/langgraph/persistence)
