# Little Orbit: a town you learn by using

The town replaces isolated islands with continuous ground, intersecting streets, sidewalks and crossings. Walk or click a destination and follow an actual route. There are no teleport portals in the default world. Animal neighbours walk patrol routes, stop near the player and open useful activities. Lighting can follow a short town cycle or stay at day, evening or night.

## Places have different jobs

| Place | What happens there | What you keep |
| --- | --- | --- |
| Home | Choose species, coat, clothes, hat, bag and legacy accessories; furnish and expand rooms | Private character, wardrobe, owned furniture copies and layout |
| Mochi's market | Buy functional stations or enter the home furnishing shop | Items bought with welcome/earned local seeds |
| Town library | Import PDF, Markdown or notes; organise shelves and tags; read page-linked extracts and annotate them | Original file locally, extracted pages, sections, notes and draft study cards |
| Sprout school | Follow prerequisite-linked skills and review approved source cards with FSRS | Recall history and fixture-evidence markers |
| Code workshop | Edit and run JavaScript, Python or SQL; inspect actual versus expected results | Code, explanation, fixture outputs and a portfolio starting point |
| Orbit Works | Practise workplace APIs, analytics, policy review and debugging | Reproducible local exercise evidence |
| Research studio | Practise ML gradients, time-based evaluation and temporal consistency; test pasted model responses | Explicit test cases and outcomes, rather than a vague prompt score |
| Bean & Byte cafe | Start the cafe data-pipeline task, or take a quiet break | A small data-processing artifact |
| Town hall | Open the portfolio workspace | Private project drafts; nothing is published automatically |
| Discovery post | Use the existing goal-first discovery, comparison and private trial notebook inside the town | Saved sources and your own technology decisions |

The home is a walkable interior. Other buildings open workspaces in the world; they are not full indoor simulations. The old books and reference collections are retained as reading nooks and office collections, rather than empty islands.

## Customisation rules

Three original procedural species support coat colour and name. New purchased tops include an apron, hoodie and overalls; hats include a beret and sunhat; a backpack has its own slot. These are visible meshes, not just UI settings. Earlier daisy/glasses accessories remain compatible.

The house starts with a six-by-five furnishing grid and a free, movable desk, sofa and evidence frame. Two upgrades add three columns each, visible space and room partitions. Floor furniture can rotate by quarter turns. Lamps and ferns require an owned, placed desk or cabinet as support. Wall frames belong on the back wall. Copies of furniture are distinct purchases. Footprint checks reject overlaps and room-boundary violations. Removing or moving a support returns dependent objects to the collection. Existing garden stations retain their functions and saved ownership; their plot IDs now belong to the home quarter.

Welcome seeds and earlier repair rewards are retained. A first fixture-passing coding task with an explanation adds six local seeds once per exercise revision. The wallet and receipt ledger merge with existing private progress. There are no payments or tradeable assets. This is not an anti-cheat server economy; users control their own local data.

## Your own material, with honest generation boundaries

PDF.js extracts text from digital PDFs on the device. Markdown and text work directly. The importer rejects files over 30 MB, PDFs over 500 pages, text over two million characters, and scans without usable extracted text. OCR is not included. PDF extraction can lose layout and equations; the original PDF can be opened locally at the cited page to inspect diagrams and the actual source.

Sections preserve source page ranges and Markdown headings. Chunking does not discard long unspaced text, including Chinese paragraphs. Extracted-text content hashes prevent accidental duplicate imports from replacing existing annotations. Shelf names support folder-like paths and search includes text and tags.

The default study generator creates **extractive cloze drafts** from source sentences. It does not invent explanations, claim semantic understanding of a textbook, or send the book to an LLM. Users can edit question and answer, check the context, and approve a card. Editing resets its approval/schedule. Only approved cards enter recall practice. Coding suggestions match source keywords to reviewed executable exercises; they are labelled as suggestions, not automatically verified exercises from the textbook.

FSRS runs through the pinned `ts-fsrs` package, with serialised card state, rating history and date hydration. It uses default parameters; it is not trained on this user's history and does not promise measured learning gains. Existing foundation journals and earlier village repair schedules remain compatible. The school distinguishes source-card FSRS from legacy journal review. A fourteen-day activity strip, current/longest streak and the prerequisite map use recorded practice. A saved code result must be rerun before it can record another practice day; merely opening the site does not count. missed days do not remove learning or possessions.

Books, original binaries, notes and cards live in IndexedDB, outside the small game/journal localStorage record. Library export includes extracted text, organisation, notes and card schedules, but omits original binary files. It has its own validated import. Game/journal/code progress retains its existing backup. Both backup scopes are stated in the UI. Nothing in the source collector or public deployment reads a visitor's browser database.

## Executable practice

Ten first missions are declarative records in `content/labs.json`:

| Mission | Runtime | Main lesson |
| --- | --- | --- |
| Replay-safe bakery totals | JavaScript | Stable business identity, duplicates, regression fixtures |
| Authorised temporal updates | JavaScript | Preserve stable facts, reject untrusted updates, update in order |
| Park BFS | JavaScript | Shortest unweighted paths, cycles and unreachable nodes |
| Cafe pipeline | Python | Validate records, group and aggregate |
| One gradient step | Python | MSE gradient, learning rate, empty batch |
| Time-based ML split | Python | Boundary handling and avoiding future-data leakage |
| Revenue join | SQLite | One-to-many join inflation and order grain |
| Customer spend | SQLite | Grouping and entity-level aggregation |
| Narrow cloud policy | JavaScript | Teaching policy-shape checks and least privilege; not full IAM evaluation |
| PR off-by-one clinic | JavaScript | Read a diff-like starter, repair a boundary, run regressions |

The editor uses CodeMirror. JavaScript executes the student's `solve(input)`. Python uses a self-hosted Pyodide/CPython runtime. SQL uses self-hosted SQLite WASM through sql.js and a fresh fixture database. These are actual executions. They do not start Docker, provision AWS, run a real Git server or prove behavior outside the supplied fixtures. Docker, Terraform, CI, observability, queues, systems and other foundations still link to external build tasks; browser simulation cannot replace those environments.

An opaque `sandbox="allow-scripts"` frame owns a disposable worker. The frame has no app-origin access. Runtime bytes are fetched by the trusted UI and converted to worker-local blob assets. CSP permits only local blob runtime connections; arbitrary fetches/imports are rejected. Student code never executes in the main app or in the GitHub collector. A parent watchdog terminates an execution after two seconds once the runtime is ready. This isolation and timeout are useful guardrails, not a claim of OS-level resource isolation or adversarial examination security.

The prompt bench accepts responses produced in a model the learner chooses. It checks factual JSON for three temporal-consistency cases, including authorised updates, untrusted instructions and historical state. It does not call a paid API, secretly choose a model, or grade open-ended quality with an LLM. Key ordering does not affect factual matches.

## Why these libraries

Three.js remains the renderer. React Three Fiber is [a React renderer for Three.js](https://r3f.docs.pmnd.rs/getting-started/introduction), not a different visual engine. Stable Fiber v9 pairs with React 19; v10 is advertised as alpha in the documentation consulted. A migration can make a larger React-owned scene easier to compose, but does not supply art, town design, physics or a learning loop by itself.

This release uses flat continuous terrain and a tested A* collision model. Rapier would be justified for slopes, dynamic rigid bodies and more physical interactions; adding it solely for flat street walking would introduce a second collision authority. Recast would be useful for a baked, irregular navmesh. The current NPCs follow the same reachable street graph. VRM targets humanoid avatars; original animal outfit meshes fit this app without introducing external avatar assets. glTF models, instancing and baked lighting are future art/performance tools, not replacements for purposeful activities.

Capability dependencies are exact in the lockfile: PDF.js, Pyodide, sql.js, ts-fsrs, CodeMirror and its language packages. The asset build self-hosts PDF workers/fonts and the Python/SQLite runtime files. The editor and PDF parser are loaded separately, keeping them out of the initial discovery bundle. Library and engine references:

- [PDF.js examples](https://mozilla.github.io/pdf.js/examples/) and [original repository](https://github.com/mozilla/pdf.js)
- [Pyodide worker documentation](https://pyodide.org/en/0.29.3/usage/webworker.html)
- [sql.js source and usage](https://github.com/sql-js/sql.js)
- [ts-fsrs source](https://github.com/open-spaced-repetition/ts-fsrs), pinned stable API rather than assuming the website's newer API applies
- [CodeMirror](https://github.com/codemirror/dev)
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber), [Rapier wrapper](https://github.com/pmndrs/react-three-rapier)

Dependency licences remain their own; runtime builds carry available package notices. The repository's original artwork remains procedural. No third-party game characters or furniture assets were copied.

## Architecture and verification

`content/town.json` defines buildings and items. `domain/town.ts` validates ownership, wallet debits, layouts and upgrades. `town-scene.js` renders streets, buildings, characters, lighting and furniture; `model.js` owns continuous collision and pathfinding. `town-home.js` supplies accessible home controls. Learning workspaces are reused inside an iframe and in the organised React view, sharing the same private origin and data.

The WebGL scene pauses while a learning or decorating panel is open, leaving compute for reading and code execution. Sustained slow frame rates select lower rendering resolution without real-time shadows. A single initial shader stall does not trigger that fallback.

`domain/campus/books.ts` owns extraction-independent source records/chunking, card drafts and backup validation. `library-db.ts` handles transactional private persistence. `repetition.ts` adapts FSRS. `labs.ts` defines evidence contracts, prompt checks and skill markers. `runner.ts` isolates runtime execution. Catalogue content is data; arbitrary discovered GitHub repositories never become executable lessons automatically.

Pure checks cover every destination's reachability, movement, chunk preservation, duplicate imports, backup boundaries, FSRS round-tripping, outfit ownership, furniture copies/supports/footprints, upgrades, shared wallet credits, reference JavaScript solutions, prompt facts and old progress compatibility. Browser journeys cover real Markdown/PDF extraction, source notes/shelves, private backup restore, actual JS/Python/SQLite execution, timeout/storage isolation, clothes, larger rooms, placed furniture, walking and the in-world library. Legacy journeys also run. The published site is checked after deployment.

The next useful additions are authored alternate assessment cases, real external project rubrics, richer book diagrams/annotation, an explicit personal goal linked to practice evidence, and optional account sync with private storage. A shared creator market needs identities, asset licences, moderation and server-side ownership. Full arbitrary-textbook semantic tutoring needs a deliberate local or server-side model option and grounded evaluation; it is not implied by extractive cards.
