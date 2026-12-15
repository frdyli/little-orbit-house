# Product, world, learning, and retention

## 1. The product promise

Find something interesting. Understand the idea behind it. Use it. Rebuild a small part. Test a failure. Explain a design choice. Keep evidence of what you learned.

This is broader than an AI news feed or a collection of tutorials. The experience should connect changing technology with stable engineering concepts and personal projects. A useful question for every feature is: **what can the learner do or explain afterward that they could not do or explain before?**

The first target user is an early-career developer who wants useful workplace skills and one or two deeper interests. Support a curious non-specialist with shorter explanations and prerequisite paths, but avoid pretending one curriculum fits everyone.

## 2. Separate content type from subject

Current categories mix subjects, tools, purposes, and formats. Use several independent dimensions instead of adding more unrelated tabs.

### Main content types

| Type | Core question | Required contents |
|---|---|---|
| Release | What changed? | Actual release date, availability, changes, original announcement, claims vs measured evidence |
| Tool or repository | What is it, and how would I use it? | Purpose, setup, inputs/outputs, license/access, limitations, runnable starter or documented setup |
| Developer anatomy | How does this work, and what can I learn from its design? | Pinned source snapshot, entry points, one execution path, design decisions, failure cases, reconstruction exercise |
| Concept lesson | What principle should I understand? | Prerequisites, explanation, worked example, misconception, recall question, exercise and feedback |
| Playground | What happens if I change something? | Controlled parameters, prediction, observable behavior, baseline, explanation, reset, constraints |
| Project | What can I make? | Intended user, scope, milestones, acceptance criteria, tests/evidence, case-study template |
| Pattern or decision | When should I choose this approach? | Context, alternatives, constraints, tradeoffs, failure modes, examples and counterexamples |
| Research reading | What does this paper establish? | Claim, assumptions, method, baseline, evidence, limitations, reproduction scope |

Two primary discovery doors are **Release Desk** and **Developer Workshop**. Concepts, playgrounds, projects, and roadmaps connect both. A newly discovered repository is not automatically a new release; represent its discovered date separately.

### Independent facets

- Subject: APIs, distributed systems, data, agents, ML, RL, graphs, quant, design, general knowledge, hobbies.
- Goal: use at work, understand, debug, optimize, experiment, create, prepare a portfolio artifact.
- Depth: introduction, applied, implementation, research.
- Time: a short explanation, a 15-minute quest, an evening, a multi-session project. Treat times as editorial estimates.
- Constraints: local/API/browser, supported platform, setup effort, cost/access, compute needs.
- Evidence: vendor statement, documentation-supported, code-inspected, tested in a stated environment, or unreviewed candidate.
- Freshness: release date, discovered date, source checked date, code snapshot date, explanation revision.

Keep publication review and evidence strength separate. A reviewed explainer can still contain explicitly labeled inferences. An automated summary with a recent timestamp has not thereby been verified.

## 3. A larger, coherent world

Plan fourteen districts, delivered in stages. Each district contains a small set of meaningful interactions; it is not one island for every library or model.

| District | Physical identity | Main interactions | What the learner produces |
|---|---|---|---|
| Home Commons | Cozy cottage and community green | Resume a task, choose a focus, decorate, reflect | A manageable next step and a private journal |
| Release Harbor | Docks, post office, arrival boards | Compare releases, inspect model cards, follow companies/topics | A tested use case or a concise change explanation |
| Repository Quarter | Workshops with glass-front mechanisms | Open a repo, follow functions, inspect data flow, rebuild a part | A small implementation with source-linked reasoning |
| Foundations Library | Bookshelves, study rooms, prerequisite bridges | Concepts, recall, examples, learning paths | An explanation and a transferable skill |
| Systems City | API gates, queue station, database vault | API contracts, retries, transactions, ordering, concurrency | A reliable service or a failure demonstration |
| Performance Valley | Wind tunnels and monitoring towers | Load tests, traces, caching, batching, model routing | A workload-defined latency/quality/cost comparison |
| Agent Foundry | Assembly benches and control rooms | Wire a workflow, inspect state, pause/resume, evaluate tools | A bounded workflow with a trace and tests |
| ML Conservatory | Experiment greenhouse | Baselines, leakage, calibration, evaluation, drift | A reproducible experiment and error analysis |
| Decision Gardens | Garden simulations and small arenas | Bandits, reward design, heuristic vs learned policies | A policy comparison across several seeds |
| Graph Observatory | Constellation instruments and connected walkways | Traversal, centrality, prerequisites, graph retrieval | An explicit graph model and baseline comparison |
| Quant Coast | Tide observatory and time-series instruments | Forecasting, walk-forward evaluation, costs, sensitivity | An educational analysis with honest assumptions |
| Creative Village | Art studio, music nook, kitchen, camera walk | Creative coding, design, photography, music, languages | An original artifact or a small hobby experiment |
| Project Yard | Construction plots and exhibition hall | Project milestones, collaboration later, case-study assembly | A runnable demo and portfolio case study |
| Architecture Museum | Cutaway exhibits of Little Orbit itself | Trace the website's ingestion, rendering, state, tests, and deployment | A design review or improvement PR |

The atlas JSON describes conceptual district anchors and routes; they are not collision-ready world coordinates. A scene-layout tool should convert them into measured walkways, safe spawn points, terrain and navmesh later.

### Travel and landscape

Begin in Home Commons with three visible doors: discover, investigate, and continue. Connect neighboring districts by short paths. Show an overview map with search and fast travel. A learner must be able to reach a known lesson immediately without walking through the world again.

Each district has a memorable silhouette, palette, ambient motion, and interaction vocabulary. Use a port for arrivals, a transparent mechanism for code, a greenhouse for experiments, and a museum for system design. Keep subject icons and names consistent with the dashboard.

Use a fixed or gently orbiting third-person camera with readable character scale. Add actual rooms and door transitions rather than stretching the existing terrain into one huge mesh. Distant districts can appear as low-detail silhouettes while their detailed assets remain unloaded. Load the destination and a small neighbor set. Preserve position, camera, and current learning activity when switching modes.

Walking should be enjoyable but optional. Also offer click-to-walk, fast travel, an accessible destination list, a low-motion mode, and an immediate organized view. Do not require skill at controlling an avatar to access educational content.

### More interactive does not mean more buttons

- A queue station physically accumulates messages while a consumer is paused; duplicate deliveries appear as repeated envelopes.
- A database vault shows two conflicting transactions and allows the learner to choose an isolation strategy.
- A retrieval greenhouse sorts relevant and distracting passages; changing chunk size changes visible retrieval outcomes.
- A model observatory compares the same task under recorded conditions, displaying quality, response time, and cost together.
- An agent workbench shows state moving between steps and exposes a breakpoint before a tool action.
- A graph instrument highlights how changing an edge changes a shortest path or community boundary.
- A room-design editor snaps furniture to a grid, rejects collisions, and preserves walkable access to doors and interactions.
- A museum exhibit lets the learner inspect the code behind the object they just used.

Use deterministic simulations for the first versions. They are cheap, reproducible, and easier to explain. Label them as simulations rather than live provider measurements.

## 4. A better reading and learning interface

Books are a presentation choice, not the data format. One lesson should render as a flip book, a scrollable article, or an accessible focused view from the same structured content.

### A lesson's default layout

1. **Outcome:** one concrete thing the learner will be able to explain or build.
2. **Before you start:** a few prerequisites, with a short diagnostic and a skip option.
3. **Mental model:** an original diagram or concise explanation.
4. **Worked example:** a complete small example with visible input and output.
5. **Predict:** ask what will happen before showing or running it.
6. **Try:** a bounded editable exercise or simulation.
7. **Break:** introduce one relevant failure or changed assumption.
8. **Explain:** ask the learner to justify a decision in their own words.
9. **Evidence:** save a test result, artifact, explanation, or experiment configuration.
10. **Review later:** offer a short delayed recall task and a related next step.

An objective such as “understand idempotency” should become a lesson with a concrete retry scenario, expected behavior, implementation, counterexample, and verification. The current repeated book paragraphs should be replaced before scaling the number of books.

### Completion and review

Represent several states rather than a single checkbox: encountered, explained, practiced, applied, and due for review. Record whether evidence is self-reported, automatically checked, or manually reviewed. Clicking “I tried this” is useful self-tracking but is not evidence of mastery.

Use stable lesson IDs and versions. Current IDs derived from a track plus step index will point at different content if steps are reordered. Migrate them explicitly; do not silently reinterpret older progress.

Retrieval practice is a reasonable design basis: Roediger and Karpicke's 2006 experiments found better delayed recall after retrieval than after matched restudy of prose passages. That does not prove this app will improve engineering skills or product retention. Assess transfer through practical tasks, and test the app's scheduling and feedback choices with users. Start with a simple editable review schedule rather than assuming a sophisticated scheduler guarantees better learning.

## 5. Repository learning: use it, understand it, build a small version

Every selected repository gets a developer lens with these tabs:

| Tab | Contents |
|---|---|
| Overview | Problem, intended users, constraints, inputs/outputs, access/license, what is and is not established |
| Use it | Minimal setup, example invocation, expected output, common setup failures |
| Inside | Repository map, entry points, one traced request or event, state/data ownership, important functions |
| Decisions | Why this approach, alternatives, costs, performance, consistency, maintainability and security tradeoffs |
| Build a small version | A bounded reconstruction of one concept, with tests and expected behavior |
| Break and debug | A reproducible failure, instrumentation, hypotheses, and regression test |
| Compare | A fixed comparison task and the conditions under which alternatives make sense |
| Apply | A workplace example, project idea, and transferable concepts to revisit |

The key lesson is not “use package X.” It may be state machines, indexing, concurrency control, scene graphs, queue semantics, parser design, or evaluation methodology.

Pin explanations to immutable commits or released versions. Store file paths, symbols, and supporting spans. Show code-inspected facts separately from inferred design intent. A maintainer's reason for a design may be unknown; do not invent it. Static call graphs are incomplete for dynamic imports, callbacks, reflection and generated code, so label edge confidence.

Start with curated repositories and a human-reviewed walkthrough. Automated repository analysis can later extract structure and draft explanations, but it should not download and execute arbitrary repository code. See the worked example using Little Orbit itself.

## 6. Search and roadmaps

### Search

Use one command/search entry available from both modes. Results should be grouped into releases, tools, concepts, lessons, projects, and source symbols, with an “all results” view. Include snippets, prerequisite chips, setup effort, freshness, review status, and “why this matched.”

Support questions such as:

- “I need to make webhooks reliable.”
- “Explain how this repo resumes after a crash.”
- “A 20-minute exercise on p95 latency.”
- “What changed in this model, and can I try it without a GPU?”
- “Something involving graphs that I can turn into a portfolio project.”

Start with lexical search and synonyms over well-structured content. For the current catalog, a browser index such as MiniSearch is a reasonable first step. When the backend arrives, use Postgres full-text search with filters, pagination, and measured query quality. Add semantic retrieval only if a labeled query set demonstrates that it helps. Do not make a model call for every keypress.

### Roadmaps

Separate three graphs: a concept prerequisite graph, a user's selected learning plan, and an executable agent workflow. They may use similar visual components but have different semantics and validation.

A roadmap node has an outcome, prerequisites, estimated effort, assessment/evidence requirement, related resources, and optional branches. Show “why this is next” and allow a learner to test out, skip, or choose an alternative. Provide both a graph and a checklist.

Proposed starter paths:

| Path | A meaningful endpoint |
|---|---|
| New-grad reliable SWE | Ship an API with retries, transactions, tests, traces, and a failure write-up |
| AI application engineer | Build a source-backed assistant with retrieval, evaluations, bounded tools, and cost/latency measurements |
| Personal-agent builder | Build a read-only workflow, add state/recovery, then review an explicit action boundary |
| Team workflow designer | Design ownership, permissions, auditability, evaluation, deployment, and rollback using synthetic organizational data |
| Graph explorer | Build a learning or claim graph and compare it against a simpler baseline |
| ML experimenter | Design leakage-free evaluation, reproduce a small result, and analyze errors |
| RL explorer | Define an environment, compare heuristic and learned policies, test changed conditions |
| Quant researcher | Produce a time-aware, cost-aware educational backtest with robustness analysis |
| Creative developer | Build a delightful accessible interaction and explain performance/design tradeoffs |

## 7. Agent playgrounds

Begin with templates, not a blank infinite canvas.

| Playground | What the learner manipulates | What it teaches |
|---|---|---|
| Workflow versus agent | Fixed sequence, conditional routing, model-selected tool | Control flow, predictability, when autonomy is useful |
| Tool-contract bench | Input schema, validation failure, timeout, permissions | Reliable interfaces and failure handling |
| Checkpoint theater | State snapshots, crash point, resume point | Durability and duplicated side effects |
| Retrieval laboratory | Corpus, chunking, search method, answer evidence | Retrieval quality and grounding |
| Model-routing bench | Task mix, routing policy, quality threshold, budget | Latency/cost/quality tradeoffs |
| Review room | Proposed diff, failing test, trace, reviewer rubric | Code review as checking behavior and assumptions |
| Personal assistant simulator | Synthetic inbox/calendar, explicit scopes, draft output | Useful bounded personal automation |
| Team workflow simulator | Synthetic support cases, roles, escalation rules | Ownership, authorization, audit trails, human handoffs |
| Evaluation arena | Fixed test cases, failure categories, baseline, scoring | Measuring agent quality rather than trusting a demo |

Every run should expose state, tool arguments/results, retries, latency, cost or simulated cost, reasons for stopping, and a reset/replay control. A visual editor such as React Flow supplies the UI; an execution runtime is separate. Start with a deterministic simulated runner and synthetic data. Introduce bounded real model/tool calls later, behind server-side budgets and explicit scopes.

## 8. Retention through useful progress

The following are hypotheses to test, not promises of improved retention.

| Mechanism | Reason to try it | Risk/guardrail | What to measure |
|---|---|---|---|
| Resume exactly where I stopped | Reduces the cost of returning | Do not reopen unwanted overlays automatically | Successful return-to-task rate |
| One recommended small next step | Makes a large map manageable | Explain recommendation and offer alternatives | Quest starts and useful completions |
| A saved question resurfaces with a related discovery | Connects news with a personal goal | Limit frequency; let the user dismiss it | Relevant return visits and dismissals |
| Delayed explain-back | Tests whether an idea survived beyond the session | Keep feedback constructive and allow rest | Recall and transfer on defined tasks |
| Decor earned through meaningful work | Makes progress visible in the home | Keep core learning accessible without grinding | Return rate and task quality, not click volume |
| Weekly original artifact | Produces something worth keeping | No pressure to publish private work | Artifact creation and later use |
| Small guided cohorts, later | Encourages explanation and accountability | Consent, moderation and private defaults | Helpful peer feedback and sustained participation |

A first session should reach value quickly: choose a goal → see three relevant options → complete one small interaction → know what to do next. A returning learner should be able to resume in one action. These are usability targets to validate.

Measure activation as a meaningful loop, such as finding a relevant item, completing a practice action, and saving an explanation or artifact. Distinguish product retention (returning users) from knowledge retention (delayed recall/transfer). Report D1/D7/D30 for clearly defined cohorts alongside learning outcomes, content quality and performance. Do not optimize time spent, endless scrolling, punitive streaks, or fabricated rewards.

## 9. The website can teach its own engineering

Add an “Inspect this experience” action. On a book, show the reader component, content schema, progress store, accessibility alternative, and page-flip adapter. On a path, explain path planning versus collision checking. On a release card, show the source record and ingestion history. On the system map, show actual architecture decisions and their tests.

A portfolio reviewer should be able to examine a polished user journey, a readable architecture, one measured tradeoff, one failure/regression story, and one honest limitation. Those are stronger demonstrations of judgment than listing many libraries.

## References

- [Retrieval practice experiment](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf)
- [React Flow](https://reactflow.dev/)
- [MiniSearch](https://github.com/lucaong/minisearch)
- [Postgres full-text search](https://www.postgresql.org/docs/current/textsearch.html)
- [R3F performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)

All specific product flows, world themes, schedules and retention experiments above are proposals for Little Orbit. Library documentation establishes capabilities, not that these features have been built here or will improve learning.
