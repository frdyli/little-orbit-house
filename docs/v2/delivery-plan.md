# Build order and acceptance criteria

This roadmap is a proposal. Feature names below are not statements that those features are already available. Sequence work around complete user journeys and measurable exits, not a large list of installed dependencies.

## Recommended first milestone

**One tool, one concept, one working exercise, one saved artifact, visible in both modes.**

Use Little Orbit itself: find the project → inspect guided movement → explain planning versus collision → reproduce the corner-sticking case → fix/test a small version → save the result → view the evidence on a project page.

## Release slices

| Slice | Work | Exit criteria |
|---|---|---|
| 0. Establish the baseline | Document current capabilities, format touched modules, capture key flows and representative performance, define stable content IDs | Old routes still work; migration fixtures exist; current lesson IDs have an explicit mapping; measurements name device/workload |
| 1. Shared React/TS shell | Add React/TypeScript/Vite, typed content adapters, runtime validation, shared state boundary; initially mount the existing Three world through an adapter | A lesson opens from both modes with identical content/progress; no input/progress loss during mode switches; legacy data migrates with a backup/export path |
| 2. A substantive learning journey | Implement the lesson block model, one developer anatomy, examples, recall, one exercise and evidence capture | Three reviewed lessons and one complete repo-to-artifact journey; every important repository claim has a pinned source reference or is labeled inference |
| 3. Search and roadmap | Add lexical search, meaningful facets, outcome/prerequisite graph and checklist, command entry and resume | Labeled query set and relevance baseline; zero-result recovery; every route reachable without controlling the avatar; cycle validation for prerequisites |
| 4. A coherent expanded town | Add Harbor, Repository Quarter and Systems City around Home; convert repeated props/district boundaries as appropriate | District loading and unload work; a known destination can be reached through search/fast travel; no route blocked by decor; named-device performance checked |
| 5. Practical playgrounds | Ship queue/retry simulator, code-review exercise and simulated agent workflow runner | Learner can predict, run, inspect, break, reset and explain; traces reproduce from saved configuration; simulations explicitly labeled |
| 6. Private cloud progress | Provision API/database/auth only when needed; add progress events, artifact storage, account export/delete, migrations | Two-user isolation tests; replayed events do not duplicate progress; conflict handling and offline retry defined; public projections exclude private drafts |
| 7. Broader intelligence and learning | Selected repo analysis jobs, more sources, version-aware explanations, evaluated recommendations and review queue | Stale explanations flagged; benchmark query/claim checks maintained; cost and latency budgets enforced; no unsupported automatic endorsements |
| 8. Team and organization simulations | Role-aware synthetic workflows, audit timeline, review/escalation and failure scenarios | Tenant/role model and adversarial cases tested on synthetic data; no default connection to real workplace data |

Keep ML/RL/quant/graph examples as optional learning branches while the core product gets useful. A larger map can include preview silhouettes of future districts without pretending they contain completed curricula.

## Initial backlog

| Priority | Item | Why it matters | Acceptance example |
|---|---|---|---|
| P0 | Stable lesson and version IDs | Reordering content must not corrupt progress | Insert a lesson before an existing one; prior progress still refers to the same lesson |
| P0 | Structured lesson blocks | Current books contain repeated objective text | Reader renders explanation, example, prediction, exercise, feedback and evidence from one record |
| P0 | Source-backed repo anatomy | Main product differentiator | Every displayed function resolves at the pinned commit; unsupported design intent is labeled |
| P0 | Separate releases/resources/anatomies | Avoid mixing novelty with enduring learning | A release links to its tool and relevant concept without duplicating them |
| P0 | Shared world/workspace activity state | A mode switch should preserve the task | Open lesson block 4 in world, switch mode, resume the same block and draft |
| P1 | Search and command entry | Makes a growing landscape usable | “Retries duplicate webhooks” retrieves the relevant lesson and lab, not only a title match |
| P1 | Resume and next-action card | Reduces return friction | A returning user resumes a saved exercise in one action |
| P1 | Path graph plus checklist | Explain prerequisites without forcing a visualization | Same roadmap works by keyboard and screen reader using a list |
| P1 | Simulated workflow trace | Teaches agent engineering before expensive integrations | A failed node resumes without repeating an already recorded synthetic effect |
| P1 | Public project case study | Converts learning into portfolio evidence | Reviewed artifact, code link, measurement setup, tradeoffs and limitations appear together |
| P1 | District manifests and asset lifecycle | Required before a much larger landscape | Load/unload a district repeatedly without continuously increasing live resource counts |
| P2 | Furniture placement | Supports ownership and return visits | Grid snap, rotation, collision checks, undo and persistence; exits remain reachable |
| P2 | Delayed recall | Tests whether a concept survives | Review response and feedback are recorded independently from confidence |
| P2 | Repository snapshot diff | Connects news with deeper understanding | Changed symbols mark affected explanations for review |
| P2 | Cross-device accounts | Useful once people actually return | User can resume on another device with tested authorization and sync semantics |
| P3 | Team cohorts and multiplayer | Potential social value, substantial operational work | Moderation, privacy, scope and measurable need established first |

## First five playground specifications

### A. Webhook replay station

Choose event order, duplicate count, consumer failure point and idempotency strategy. Predict the final ledger state. Run a deterministic simulation and inspect deliveries, accepted effects, rejected duplicates and retry state. Compare against invariants. Add a small coding exercise only after the simulated model is clear.

Exit: same seed/configuration produces the same trace; duplicate delivery does not imply duplicate business effect in the correct implementation; a deliberately incorrect implementation fails a stated invariant.

### B. Latency greenhouse

Begin with simulated service-time distributions and a clearly labeled queuing model. Vary arrival rate, worker count, cache hit rate or batching. Show p50/p95/p99, errors, throughput and resource assumptions. Later add a bounded benchmark against a controlled demo service.

Exit: charts identify units, sample size, measurement window and workload; simulated figures are never presented as real provider results; the learner explains why an average can hide bad tail latency.

### C. Agent checkpoint theater

Use nodes for retrieve, extract, validate, propose, approval and synthetic tool action. Allow a breakpoint or crash. Show persisted versus transient state, re-executed steps, and duplicate-effect prevention.

Exit: the learner can locate the checkpoint and identify what is safe to retry; step and cost budgets stop loops; no synthetic approval is mistaken for a real-world authorization.

### D. Code review room

Present a small diff, requirement, failing or incomplete tests, and optional trace. Ask the learner to identify a behavioral risk before revealing feedback. Include plausible code that passes a shallow test but fails an edge case.

Exit: feedback explains the risk and a discriminating test; a style preference is not automatically graded as a correctness issue; the task can be solved without a model judge.

### E. Retrieval and source-checking bench

Use a small fixed public corpus with labeled relevant passages. Change query, chunk boundaries, keyword/vector strategy and reranking. Show what was retrieved, why it was included, and which answer claims have supporting passages.

Exit: a reproducible retrieval score and a source-check task exist; the learner can distinguish a plausible answer from a supported one; a simple lexical baseline remains visible.

## Learning and product experiments

Treat improvements as hypotheses and compare against a baseline rather than reporting assumed gains.

| Question | Baseline | Candidate | Primary signal | Guardrail |
|---|---|---|---|---|
| Does developer anatomy help transfer? | Setup-and-use tutorial | Same tutorial plus traced design/rebuild exercise | Performance on a new small implementation task | Time burden and frustration |
| Does the 3D world help discovery? | Organized browse view | World with fast travel and identical content | Relevant item/quest reached and understood | Task time, motion discomfort, device performance |
| Does a resume card help return visits? | Generic home | Exact task and draft resumption | Successful return-to-task rate | Dismissals and accidental resumption |
| Does recall help this curriculum? | Read-and-check objective | Explanation plus delayed recall/feedback | Defined delayed recall and transfer task | Dropout and perceived pressure |
| Do cosmetic rewards support useful return? | Progress display only | Optional decor tied to meaningful artifacts | Useful return sessions and artifact quality | Grind behavior and accessibility barriers |

Define cohorts, denominators, observation windows and exclusions in advance. For a small personal project, start with moderated usability sessions and qualitative evidence. Do not present tiny or self-selected samples as causal proof of retention uplift. Product retention and knowledge retention are different outcomes.

## Proposed quality gates

- Content: distinct lesson bodies, working examples, traceable claims, versioned sources, labeled inferences and a review state.
- UI: keyboard-complete primary tasks, readable book/article mode, preserved back navigation, meaningful empty/error states, sensible mobile controls.
- Data: stable IDs, schema checks, explicit legacy mapping, progress replay/merge tests and public/private separation.
- World: valid paths after decor changes, bounded timestep behavior, no input sticking on focus loss, resource cleanup and low-quality fallback.
- Playground: deterministic reset, bounded execution, no application credentials in the learner runtime, inspectable traces and failure handling.
- API: authorization tests using two different users and, later, two tenants; request validation, rate limits and idempotent writes.
- Operations: source freshness, failed stages, queue lag, model spend, job retries, deployment status and rollback path visible to the maintainer.

Suggested performance targets must be baselined before adoption: usable organized content within roughly 2.5 seconds on a named representative connection/device; local search response within roughly 150 ms after input debounce; p95 frame time below roughly 33 ms in the standard-quality scene on a named target device; and minimal CPU/GPU work while a static article is open. These are design targets, not measured results or guarantees.

## Portfolio deliverables

Publish an architecture overview, short decision records, a content/evidence schema, one reproducible playground, a before/after measured optimization, a source-quality evaluation, a regression story, accessibility observations, operating-cost assumptions, and one real user-feedback iteration.

The strongest case study explains a choice in context. For example: why retain a static public site during the first React migration; why use lexical search before embeddings; why keep per-frame transforms outside React state; why a retryable workflow needs idempotent effects; and why a learning checkbox is different from a passed task.
