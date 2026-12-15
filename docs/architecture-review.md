# Little Orbit: from a novelty feed to a durable learning system

## Product decision: one learning home, distinct responsibilities

Keep discovery, foundations, practice and the learning log in one product. A discovery should lead to a foundation, a small experiment, a recall attempt and an evidence-backed portfolio draft. Separate their data ownership and modules; users should not have to copy context between separate applications.

For a junior SWE, useful progress is explaining and reproducing a behavior, including a failure case. Consuming a large number of tools or checking a box is not evidence of job readiness. This product supports preparation; it does not certify mastery or replace a complete course, mentorship or practical work.

## Audit of the previous app

| Finding | Effect | Change in this version |
| --- | --- | --- |
| The home feed capped repository and announcement counts | Older discoveries eventually disappeared from the browsing dataset | Retained catalogue, paginated monthly shards, weekly boards and explicit retention-start date |
| Six editorial lessons and three fixed simulations were the main learning surface | New discoveries did not create new practice experiences | Source-derived activities assembled from versioned templates; generic flow and manifest-map renderers |
| Foundation topics were sparse | Trending AI could crowd out basic SWE preparation | 23 prerequisite-linked guides with official references, small examples, build tasks and recall prompts |
| World destinations and routes were duplicated in JS and React | Adding an island required several coordinated edits | Content packs compile to shared world and atlas manifests |
| Progress consisted largely of unversioned checkboxes | Learners could not recover which source version they studied | Private activity snapshots, evidence, recall history and retained earlier versions on explicit adoption |
| Exports read localStorage rather than unsaved in-memory state | A storage failure could produce an incomplete backup | In-memory fallback, current-state export and tested backup merge |
| No restore path or spaced review queue | Moving devices and revisiting concepts were manual | Validated backup import, non-destructive merge and configurable recall intervals |
| A transient feed error replaced a working snapshot | Browsing could temporarily lose available items | Preserve the last valid collection in memory and show the failure |

## Implemented architecture

The repository remains a modular application with scheduled ingestion. Splitting it into networked microservices would add operational work before there is a need for independent scaling.

```mermaid
flowchart TD
  S["Official feeds and GitHub"] --> I["Scheduled ingestion"]
  I --> A["Retained public catalogue"]
  C["Versioned content packs"] --> B["Content validation and compilation"]
  B --> M["Shared learning and world manifests"]
  A --> E["Activity assembly"]
  M --> E
  E --> U["React desk and 3D world"]
  U --> P["Private learner state"]
  P --> R["Recall and portfolio exports"]
```

| Module | Responsibility | Boundary |
| --- | --- | --- |
| `scripts/refresh.py` | Fetch configured sources and current metadata | Server-held credentials; bounded fetches; no repository execution |
| `scripts/catalogue.py` | Retain source records and observed weekly boards | Public data only; catalogue independent of front-page limits |
| `content/concepts.json` | Stable concept IDs, prerequisites, examples, resources and practice recipes | Editorial content; not application branching logic |
| `content/activity-templates.json` | Reusable source-study patterns and review intervals | Text and structured data only |
| `content/packs/*.json` | World destinations, routes and exhibit primitives | Compiled manifest shared by both UIs |
| `scripts/build_content.py` | Validate references, cycles and supported renderers | Reject invalid packs before publishing |
| `app/src/domain/learning.ts` | Activity assembly, readiness, review scheduling and log export | Pure logic; independent of React and storage |
| `app/src/domain/progress.ts` | Migration, validation and backup merge rules | Private data contract; no network dependency |
| `app/src/storage.ts` | Browser persistence and recoverable memory fallback | Shared adapter for existing progress and new journals |
| `app/src/features` | Search, study, visualization, archive and learner UI | Render typed data; no untrusted HTML or generated code execution |
| `world` | Navigation, interaction and reusable exhibit geometry | Destinations come from compiled content packs |

### What “less hardcoding” means

New source: update the source registry or let the existing discovery searches find it. Scheduled ingestion retains it, and the activity engine can render a study brief without a new component or item-ID branch.

New foundation: add a concept record with prerequisites, official references, a build task and a supported recipe. Validation checks its references and dependency graph. The library, recommendation logic, visualization and private log use the same record.

New island: add a destination to a content pack, choose an existing exhibit primitive and point its route to a collection or activity. The compiler assigns outer-island coordinates and generates both manifests.

A new kind of executable simulation still needs an implemented, tested renderer. A JSON record can provide a new scenario for an existing renderer; it cannot safely invent new executable behavior. Arbitrary code or cloud provisioning would require an isolated runner and a server API. Neither is deployed here.

The new automatic briefs are source-reading and build investigations. They are not presented as AI-verified courses. Automated metadata does not prove a repository's architecture. A future model-generated explanation should be a separately versioned draft with source spans, schema validation, evaluation fixtures and review status; it should never silently become authoritative because an API returned text.

### Retention and rankings

The current feed stays bounded for fast browsing. The retained archive does not apply that cap. Monthly records are split into 200-item pages and loaded for the selected collection. Search states its selected month or week; this version does not pretend to provide a server-wide full-text search across every historical month.

Each canonical URL has a stable source identity, first-retained time and latest observed metadata. Weekly boards retain popular items by current lifetime stars, source releases, first discoveries and actual within-week star growth. Growth requires observations at least six hours apart. Earlier weeks are not rewritten after the week changes. ISO weeks and month grouping use Asia/Singapore. Publication, collection and observation dates have distinct meanings.

Retention begins with this feature. Previously discarded feed entries cannot be reconstructed from the earlier capped snapshot. The archive stores metadata and short excerpts rather than full article copies. Source URLs can change; learner snapshots retain their original references.

### Learning and review

The loop is: inspect a source → understand a concept → predict or visualize behavior → build one small artifact → explain it → recall later. The foundation graph recommends prerequisites, but it does not block exploration.

The review queue uses transparent, configurable intervals. These intervals are a product heuristic, not an experimentally validated mastery estimator. Self-ratings are labelled as such. The evidence requirement for an “explained” status encourages a useful record; it is not automated assessment.

A saved learning entry pins the activity revision and source clues. When a source changes, the app keeps the old snapshot until the learner explicitly adopts the new version. Earlier versions and recall revisions remain in the private log. A source leaving the front page does not erase a saved activity.

### Privacy and portability

Public: catalogue metadata, foundation content, templates, manifests and this project's authored portfolio case study.

Private: notes, interests, habit data, learning snapshots, recall answers and portfolio drafts. These remain browser-local and are never written into the public collector output. JSON backups move them between browsers; Markdown exports support a portfolio or personal learning journal. Import rejects invalid entries, merges IDs, keeps existing unversioned notes/drafts and chooses newer versioned journal entries.

This is not account-backed cloud privacy. Clearing browser storage can remove local data. A storage failure preserves the current session in memory and allows export. Multi-device automatic sync needs authentication, per-user authorization and a private database. It must not be implemented by committing learner notes to this public repository.

## Next architecture steps, with triggers

| Priority | Addition | Trigger and reason |
| --- | --- | --- |
| Next | IndexedDB persistence adapter | Many large activity snapshots or localStorage quota failures; preserve the same domain contract |
| Next | Authenticated private sync | User needs automatic multi-device progress or multiple signed-in learners |
| Next | Separate archive ingestion storage and query API | Archive approaches 100k records, rebuilds exceed a few minutes, or cross-month search becomes a primary workflow |
| Next | Reviewed content generation pipeline | Source material and model budget are available; evaluate grounding and teaching quality before auto-publishing explanations |
| Later | Isolated execution runner | Actual code, container, SQL or cloud exercises need execution and assessment rather than a conceptual visualization |
| Later | Collaborative/public learning profiles | Consent, ownership and explicit publication controls exist |
| Later | Adaptive curriculum | Enough meaningful evidence exists to evaluate recommendation quality, not just clicks or time spent |

Useful product measures: time to first reproducible exercise, recall return rate, evidence-backed entries, successful source revisits, source failure rate, snapshot age, bundle size and 3D frame performance. Keep learner telemetry opt-in if it is added; no tracking backend is currently deployed.

## Talks, papers and design references

- Martin Fowler, [Monolith First](https://www.martinfowler.com/bliki/MonolithFirst.html): a reason to start with a modular application and learn where boundaries belong before distributing it.
- Simon Brown, [The Frustrated Architect](https://www.infoq.com/presentations/The-Frustrated-Architect/): architecture as practical design responsibility; a useful talk to pair with the code and decision records.
- Backstage, [Catalog entity descriptors](https://backstage.io/docs/features/software-catalog/descriptor-format/): a concrete example of versioned entity descriptions and relationships driving a developer-facing interface. Little Orbit borrows the pattern, not the entire platform.
- Roediger and Karpicke (2006), [Test-Enhanced Learning](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf): evidence for retrieval practice on delayed prose recall. It does not validate this app's specific interval schedule or establish SWE job readiness.
- [C4 model](https://c4model.com/): a way to explain a system at several useful levels instead of presenting only class details.

## Adding a content pack

1. Add concept records or a new file under `content/packs` using existing stable IDs and supported exhibit primitives.
2. Run `python scripts/build_content.py`, `npm run typecheck`, model tests and the relevant browser journeys.
3. Review the generated manifests and archive diff. Keep private learner data out of these files.
4. Merge after checks pass; publication builds the shared manifests and verifies the public site.

The fixed code is the engine, validation and interaction behavior. The growing material is data, source snapshots, relationships and learner evidence.
