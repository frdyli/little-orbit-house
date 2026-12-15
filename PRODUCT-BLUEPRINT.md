# Little Orbit House: a public discovery garden and private growth space

Prepared for Yongjia · 15 December 2026

## The idea

Make a small home on the internet where finding something interesting naturally leads to learning, trying, explaining, building, and sharing evidence. The product should help its owner become a stronger engineer and a more curious person. A fast-moving news feed is only one door into the house.

The central loop is **discover → choose a small quest → make or explain something → collect evidence → publish deliberately**. A useful measure of success is how often a discovery becomes an artifact the learner can explain, rather than how many links they save.

The public side contains original summaries with source links, reviewed learning paths, project briefs, and deliberately published portfolio case studies. The private side contains learning history, habits, reflections, unfinished experiments, and draft case studies. In the starter, private means browser-local, not authenticated or encrypted cloud storage.

## The home and its rooms

| Place | What happens there | A playful detail | Useful non-3D navigation |
|---|---|---|---|
| Desk | Today's small plan, focus session, recall question, reflection | A lamp turns on while a session is active | Daily desk page |
| Window | A concise view of what changed in the world | Time of day or chosen theme | Today's brief |
| Library | Learning paths, explainers, prerequisite maps | A book spine grows from an original note | Searchable learning list |
| Garden | Discover tools, models, papers, and hobbies | Topic islands unlock as interests grow | Category filters |
| Workshop | Experiments and project milestones | A workbench fills with artifacts | Project board |
| Greenhouse | Benchmarking, ML, quant, RL, and graph experiments | Simulations become tiny living scenes | Experiment table |
| Gallery shelf | Public projects and case studies | A framed thumbnail for each finished artifact | Accessible portfolio page |
| Kitchen | Small creative rituals: a recipe, sketch, music, or photo exercise | A daily surprise object | Hobby prompts |
| Observatory | Long-horizon themes, model comparisons, and technology maps | Related ideas form constellations | Topic graph and list |

For the next visual iteration, build one beautiful room and a few connected islands. Start with a fixed or gently orbiting camera, clickable hotspots, and short transitions. Add full free navigation only if people actually enjoy using it. The desktop experience can be richer while mobile uses an illustrated home plus bottom navigation. Text remains normal HTML for selection, accessibility, and fast search.

The implemented starter uses CSS depth and pointer tilt. A true 3D version can use Three.js through [React Three Fiber](https://github.com/pmndrs/react-three-fiber), with small optimized assets, lazy loading, reduced motion, keyboard-accessible hotspots, and a normal list view. Keep essential tasks usable before the 3D scene loads.

## A much broader discovery taxonomy

These are proposed learning areas and project ideas, not claims that all of them are new technologies or implemented features.

| Area | What to discover and learn | Evidence-producing project |
|---|---|---|
| Corporate productivity | Document analysis, spreadsheet workflows, structured extraction, meeting follow-through | Public-document briefing with traceable sources |
| Technical communication | RFCs, design reviews, tradeoffs, incident reports, good diagrams | A one-page design proposal and an incident analysis |
| API engineering | Contracts, pagination, compatibility, errors, versioning, idempotency | A small SDK and replay-safe API |
| Payments and ledgers | Event ordering, reconciliation, state machines, money representation | A simulated ledger with invariant checks |
| Distributed systems | Queues, retries, timeouts, concurrency, delivery semantics | Out-of-order event simulator |
| Latency and performance | Profiling, p50/p95/p99, caching, batching, throughput, saturation | Measured latency dashboard with reproducible load |
| Reliability and observability | Logs, metrics, traces, SLOs, incident debugging | A traced API with a deliberately injected failure |
| Testing and developer tools | Integration tests, browser tests, property-based tests, CI, reproducible environments | A test suite that catches a real regression |
| Security and privacy | Authentication, authorization, secret handling, abuse limits, dependency review | A multi-user notes app with isolation tests |
| Data engineering | SQL, indexing, transactions, streaming, schema evolution, data quality | A small ingest-and-query pipeline with quality checks |
| Coding agents | Context, instructions, skills, code review, tool permissions | Compare agents on the same bounded coding task |
| Agent workflows | Persistence, delegation, recovery, browser tools, MCP, approvals | Research workflow with source checks and failure recovery |
| Retrieval and knowledge | Embeddings, hybrid retrieval, reranking, citation checking, memory | A cited document assistant with a labeled evaluation set |
| ML fundamentals | Baselines, feature design, leakage, calibration, drift | Reproducible prediction service with error analysis |
| LLM research | Evaluation, temporal consistency, long context, tool use, structured outputs | Interactive temporal-coherence benchmark explorer |
| RL and decision-making | Policies, value functions, exploration, reward design, offline evaluation | Simulated garden or scheduling agent |
| Graphs and networks | Traversal, centrality, communities, link prediction, graph learning | Learning prerequisite map or evolving claim graph |
| Quant and time series | Forecasting, walk-forward validation, costs, robustness, microstructure concepts | An honest backtest and sensitivity notebook |
| Optimization and simulation | Constraints, resource allocation, queues, Monte Carlo, causal assumptions | A queue simulator comparing dispatch policies |
| Inference and model systems | Quantization, KV cache, batching, serving, local models, routing | Quality–latency–cost comparison on a fixed workload |
| Multimodal AI | Speech, video, OCR, images, vision-language tasks | Timestamped video notes with evidence checking |
| Design and creative coding | Typography, motion, accessibility, shaders, 3D interaction | The home interface with measured usability improvements |
| Robotics and embodied AI | Imitation learning, datasets, simulation, control | Dataset explorer before any hardware investment |
| Product and entrepreneurship | User interviews, prioritization, activation, retention, pricing experiments | A small app with observed user feedback |
| General knowledge | Science, history, economics, geography, culture, media literacy | An explain-it-in-five-sentences knowledge card |
| Hobbies and creative practice | Photography, drawing, music, cooking, languages, games | A tiny original creative artifact each week |

Use multiple tags rather than forcing an item into one bucket: purpose, topic, maturity, interface, setup effort, access model, compute requirements, and skill prerequisites. Distinguish free software from free hosting, free API quotas, and hardware costs.

## What a discovery card should eventually answer

1. What is this, in ordinary language?
2. What actually changed, and on what date? Separate published date, release date, discovered date, and last checked date.
3. Who is it useful for: workplace, SWE, research, design, or a hobby?
4. Is it available, a preview, an announcement, or an older resource newly discovered here?
5. What are access requirements, license, setup effort, and compute needs? Mark unknown fields as unknown.
6. What is the original source? Which statements are vendor claims? Was it tried by the curator?
7. What can I do in 15 minutes, an evening, or a weekend?
8. What should I already understand? What can I learn next?
9. What is one limitation, alternative, or failure case?
10. What piece of evidence could make this part of my portfolio?

Do not invent model latency rankings from marketing pages. A comparison playground should record model version, provider, region, measurement date, prompt/task, input and output lengths, concurrency, streaming, warm/cold state, and sample count. Report time to first token separately from complete response time; show p50 and tail latency with quality and cost on the same task.

## Learning that compounds

- **Role preparation:** a SWE foundation lane based on public engineering topics, independent of any employer's internal training.
- **Prerequisite map:** help someone who wants to learn RL see the relevant probability, optimization, and basic ML steps first.
- **Three depths:** a short explanation, an applied quest, and a deeper project for the same topic.
- **Explain-back mode:** ask the learner to explain a concept before showing a suggested answer and sources.
- **Spaced retrieval:** revisit concepts after a delay; track confidence separately from correctness.
- **Bug diary:** store symptom, hypothesis, evidence, fix, regression test, and lesson.
- **Tradeoff notebook:** compare two reasonable designs and state the assumptions under which each wins.
- **Paper-to-demo bridge:** extract a paper's hypothesis, baseline, dataset, main experiment, and limits before trying an implementation.
- **Build-versus-read balance:** keep a small active queue; automatically move unused saved links back to the garden rather than making the learner feel behind.
- **Weekly synthesis:** what did I build, explain, misunderstand, change my mind about, and want to explore next?

Personal habits should support the work without making the whole site feel like a performance score. Prefer forgiving weekly targets, rest days, chosen focus, and private reflections to punitive streaks or public rankings.

## A proposed weekly rhythm for Yongjia

Treat this as adjustable, not another obligation. A suggested mix is roughly 60% SWE foundations, 25% one deeper technical interest, and 15% creative or general curiosity.

- Two short sessions: API/database/reliability concepts and a small practical exercise.
- One build session: implement one vertical slice of an ongoing project.
- One exploration session: quant, ML, RL, graphs, or a paper relevant to temporal coherence.
- One short reflection: explain a lesson, save evidence, and choose a small next step.
- A hobby session with no requirement to publish or monetize it.

## A coherent portfolio route

The site itself can demonstrate frontend design, accessibility, ingestion, backend jobs, API integration, testing, provenance, deployment, and operational judgment. Make a case study of the actual decisions and measured results as those parts become real.

Then add projects that demonstrate different strengths:

| Project | Main skill | Useful evidence |
|---|---|---|
| Little Orbit House | Product engineering and design | Usability observations, source-quality checks, architecture, deploy history |
| Webhook replay garden | API reliability and state modeling | Duplicate/out-of-order tests, invariants, trace of a failure |
| Latency greenhouse | Performance reasoning | Reproducible workload, p50/p95/p99, bottleneck analysis |
| Temporal memory microscope | LLM research and evaluation | Independent reference engine, cases, metrics, failure inspection |
| Honest backtest notebook | Statistics and experimental rigor | Time splits, baselines, costs, sensitivity and limitations |
| Tiny garden bot | RL and simulation | Environment definition, multiple seeds, learning curves, changed-condition tests |
| A map of what I know | Graph modeling and visualization | Explicit edge semantics, baseline comparison, useful navigation |
| Capybara focus nook | Delightful consumer UX | Original assets, accessible controls, local persistence, user feedback |

A finished project page should show: problem, intended user, your contribution, architecture, decisions, working artifact, tests or measurements, what failed, limits, and what you would change. A tutorial copied without independent decisions is weaker evidence than a small original experiment explained clearly. Never publish private employer code, internal data, or confidential work examples.

## Refresh and hosting architecture

### Starter implemented here

GitHub Pages serves static files. GitHub Actions runs the collector every six hours. The collector fetches configured repository releases and official RSS items, adds clearly labeled unreviewed repository candidates, optionally summarizes small excerpts via the OpenAI Responses API, deduplicates links, writes a public JSON snapshot, and deploys it. The browser checks for the latest published snapshot periodically while open. No ChatGPT session or always-running personal computer is needed.

The current starter has no open-ended web search provider. It covers configured sources and GitHub candidate queries. Extend coverage with official vendor changelogs, model cards, research feeds, and an appropriate web search service. Do not promise to find every relevant release on the web.

### Next: a small multi-user service

Add a server and database when accounts, cross-device learning records, arbitrary questions, or personalized live discovery become necessary. Separate public items and published case studies from private profiles, progress, notes, and drafts. Authorize every private read and write using the signed-in user's identity; test access using two different accounts. Do not rely on hiding UI elements for privacy.

Suggested records: sources, collected documents, normalized discoveries, versions/changes, tags, learning concepts, prerequisite edges, quests, user interests, private progress, artifacts, public case studies, and ingestion runs. Keep published claims traceable to sources and retain a history of updates.

### AI responsibilities

Use deterministic code for fetching, date parsing, URL normalization, duplicate detection, permissions, budgets, and publication rules. Use a model for summarization, suggested tags, explaining prerequisites, and proposing small quests. Treat generated output as a draft with supporting sources. Give autonomous workflows narrow tools, explicit stop conditions, and a measurable task. Add multiple agents only when separate roles improve measured results enough to justify cost and latency.

## Agentic flows worth building

| Workflow | Concrete flow | Quality check |
|---|---|---|
| Release-to-quest | Official release → changed feature → relevant skill → small exercise | Verify feature exists and access requirements are stated |
| Research-to-demo | Paper → claim and evidence → baseline → experiment configuration → results | Reference engine and held-out checks |
| Bug-to-learning | Error report → reproduction → hypotheses → fix → regression test → private lesson | Test fails before fix and passes after |
| Source-to-brief | Public documents → structured extraction → citation check → concise brief | Every material claim has a supporting passage |
| Benchmark-to-choice | Fixed tasks → bounded model calls → quality checks → latency/cost table | Record workload and uncertainty; no unsupported winner |
| Idea-to-portfolio | Project brief → milestones → artifacts → reviewed case study | Publish only deliberate, accurate evidence |

## Shipping order

1. Verify the static experience, deployed URL, public feed freshness, and source failure handling.
2. Use it for a week. Remove clutter. Improve the main discovery-to-quest journey.
3. Complete one project and publish one honest case study.
4. Add secure accounts and cross-device private progress if needed.
5. Build a polished small WebGL room with a mobile fallback.
6. Add richer discovery coverage, personalized ranking, prerequisite graphs, and spaced recall.
7. Add a measured model playground and operational dashboards after the core loop is useful.

The starter deliberately does not claim to have production accounts, a full 3D world, comprehensive web search, automatic portfolio publication, or completed projects.

## Primary references checked

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Scheduled workflow limitations](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
- [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart)
- [API credential handling](https://developers.openai.com/api/reference/overview)
- [Separate ChatGPT/API billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)
- [Stripe idempotency](https://docs.stripe.com/api/idempotent_requests)
- [Stripe agent skills](https://docs.stripe.com/skills)
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber)
- [LangGraph](https://github.com/langchain-ai/langgraph)
- [Gymnasium](https://github.com/Farama-Foundation/Gymnasium)
- [Stable-Baselines3](https://github.com/DLR-RM/stable-baselines3)
- [NetworkX](https://github.com/networkx/networkx)
- [LEAN](https://github.com/QuantConnect/Lean)
- [vLLM metrics](https://github.com/vllm-project/vllm/blob/main/docs/design/metrics.md)

The site catalog links the original repositories and documentation for each additional starter resource. Descriptions are orientation notes, not independent benchmark results or security endorsements.
