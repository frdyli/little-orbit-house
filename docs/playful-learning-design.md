# A useful little village

The problem: exploration previously opened static collections, while decoration changed a palette. A destination count was an exploration measure, not learning evidence. The redesign makes a short engineering task the reason to visit, and a personalised home a place to keep its useful reminders.

## Patterns worth borrowing

| Reference | Observed pattern | Little Orbit decision |
| --- | --- | --- |
| [Animal Crossing](https://animalcrossing.nintendo.com/new-horizons/explore/) and [creation](https://animalcrossing.nintendo.com/new-horizons/create/) | Collect, craft and arrange a home; collections make discoveries legible. | Owned objects can be placed, rotated, moved and used. Original procedural characters avoid borrowed game assets. |
| [Finch](https://finchcare.com/about-finch) | A companion and customisation connect a real action to a small personal reward. | A checked repair earns local seeds. Missing a day never takes items away. No daily login reward or paid advantage. |
| [Boot.dev](https://www.boot.dev/) | Coding practice is part of a guided, playful curriculum. | Prediction, repair, fixture feedback and explanation precede the reward. Current exercises simulate boundaries; they do not pretend to run a real cloud stack. |
| [TLDR AI](https://tldr.tech/ai/) | A small editorial digest points to original sources. | Keep fresh news as a bounded view, with dated sources and an archive, rather than making novelty the main home activity. |
| [daily.dev feeds](https://docs.daily.dev/feeds/) | Personal feeds and separate popularity views help people choose what to read. | Goal choice, search and separate new/popular/rising views; no inferred user counts. |
| [Thoughtworks: an enterprise technology radar](https://www.thoughtworks.com/en-sg/insights/blog/technology-strategy/how-to-create-your-enterprise-technology-radar) | Local experience and an explicit assessment context matter to technology decisions. | A private assess/trial/adopt/hold notebook records a problem, result and constraints. “Adopt” means the learner's use case, not their employer's approval. |

These are design inspirations, not evidence that Little Orbit has improved retention. That requires user observation and delayed learning measurements.

## One coherent loop

1. Choose a neighbour's concrete problem, with a time estimate and skill label.
2. Commit a prediction. A wrong prediction is welcome and gets explanatory feedback.
3. Repair a design using bounded controls. Inspect actual versus expected results on the initial and changed fixtures.
4. Answer a transfer question and write an explanation. The simulator checks fixtures and the multiple-choice answer; it does not grade the explanation's truth.
5. Keep a versioned evidence entry in the existing private journal. One first completion of a contract revision earns 12 seeds; re-opening it cannot farm currency.
6. Spend seeds on a usable station or cosmetic. Place stations in six garden plots; collision and walking routes update with the layout.
7. Return to a delayed transfer check after 1, 3, 7, 14 and 30 days from the last review, then monthly. A recall sprout grows with successful reviews. Nothing is lost for missing a date.

The four first contracts teach different, workplace-relevant boundaries: duplicate order processing; container data and network lifecycles; agent replay and tool authority; analytics join grain. They are small deterministic models, not code execution, production verification or certification. Each includes official references and a prompt for further practice.

## Objects with jobs

| Object | Action | Durable result |
| --- | --- | --- |
| Village notice board | Start/resume a repair | Configuration, checked outputs and explanation |
| Recall sprout | Open due reviews | Delayed review history; visible plant growth |
| Pocket workbench | Open repair catalogue from a chosen plot | Same shared progress, no second learning system |
| Tool telescope / discovery post | Read a problem, trial and reason to skip a tool | Private evaluation accessible again in the journal |
| Evidence cabinet | Reopen checked repairs | Reusable evidence for a portfolio case study |
| Focus lantern | Run a 5/15/25 minute timer | A focus aid; time alone awards no learning credit |
| Wardrobe | Choose capybara, bunny or cat; coat, name, accessories and cottage palette | Browser-local customisation |
| Market stall | Spend welcome/earned seeds on a finite catalogue | Owned items; no payments or real currency |
| Existing books and district portals | Open foundations and deeper collections | Existing notes, checklists and learning entries stay available |

The outer districts remain navigation gateways, not fully simulated towns. Building more empty islands would not address the core problem.

## Discovery should justify attention

The feed already finds practical tools. Seven editorial briefs now state a problem, a reason to skip, a concrete trial and evaluation questions: Playwright, DuckDB, uv, k6, OpenTelemetry Collector, LangGraph and Terraform. Their original documentation is linked in the briefs. They are capability and trial suggestions, not claims of tested benefits in every project.

Recommendations prioritise goal-matched written use cases, then other curated material, with a capped star-interest contribution. New and rising remain separate, transparent views. Old classics can rank ahead of a new release. Stars are [expressions of interest](https://docs.github.com/en/rest/activity/starring), not installed users, quality ratings or corporate adoption. The detail and comparison table explicitly label adoption and users as unverified/unmeasured. Source pushes, snapshot timestamps and reported licences remain separate facts; `NOASSERTION` prompts licence inspection.

A comparison holds up to three tools. The private notebook keeps the learner's problem, evidence, constraints, decision and source snapshot. It remains accessible from the journal if the current public feed no longer contains that source. No fake global usefulness score or anonymous vote totals are manufactured.

## Architecture and expansion

- `content/village.json`: scenario copy, questions, bounded controls, source references, item catalogue and plot definitions. Build validation checks engines, defaults, references, IDs and positions.
- `app/src/domain/village.ts`: pure deterministic engines, proof checks, unique reward records, purchases, layout rules, delayed reviews and shared evidence entries.
- `app/src/domain/curation.ts`: typed use-case briefs, explicit ranking reasons and private trial validation.
- `world/companions.js`: original procedural species and accessories; reusable materials; idle/blink/walk animation respects reduced-motion settings.
- `world/village-scene.js`: notice board, merchant, placement pads and functional station geometry. Replaced station geometries are disposed; unchanged draft edits do not rebuild the scene. Trees that block the live camera fade so companions remain visible.
- `world/village.js`: accessible interaction panels and world editor. Raycast plot placement and button-based placement share the same rules.
- Existing React screens and Three.js world share `orbit-house-private-v1`. Migration preserves old notes, checklists and journal entries. Backup merge includes characters, purchases, layouts, proofs and trials. Immutable local reward records survive later catalogue changes.
- Existing scheduled ingestion, retained archive and public static hosting continue separately from personal progress. No API secrets enter the client. Built world scripts and styles use content hashes in their URLs to avoid stale cached game assets.

This is a public single-player app with private local progress. Local rewards are editable browser data with no financial value, not a cheat-resistant server economy. A real shared creator market needs accounts, asset licensing, moderation and server-side ownership. Those are later capabilities, not implied by this catalogue.

New source discoveries can still create generic learning investigations automatically. Reviewed trials and scenario engines are deliberately authored: a new repository title is not enough evidence to invent correct architecture or execute downloaded code. Add a declarative scenario with a supported engine, or add a tested engine for a genuinely new mechanic. This keeps content growth separate from rendering, without pretending that all teaching quality can be automated.

## Evaluate usefulness before growing the map

Proposed product measures, not collected analytics: first checked repair rate; ability to explain the failure boundary without hints; success on a changed input; delayed recall after a week; and a working external artifact linked to a portfolio entry. Count raw page visits, stars and number of saved links only as diagnostic activity.

Observe five junior developers attempt a task without coaching. Look for unexplained guesses, confusing controls, and whether they can recreate the fix outside the simulator. Compare delayed recall and external task success against an ordinary reading list. Obtain consent before adding analytics; this release sends no new behavioural telemetry.

Next experiments, in order: authored alternate recall questions; user-provided code artifacts with reproducible tests; deeper physical workshop interactions; a persistent personal goal tied to prerequisite-aware recommendations; then optional account sync. A community market comes after the single-player loop proves useful.

## Validation

Pure tests cover broken/correct configurations, changed fixtures, transfer gating, unique rewards, catalogue revision credits, overspending, placement ownership/collision/routes, delayed recall, malformed migration, backup merge and goal ranking. Browser journeys exercise a full repair, wrong transfer rejection, purchase/placement/use, customisation, persistence, recall, mobile layout and private tool decisions, alongside all legacy journeys.
