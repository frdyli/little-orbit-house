# Little Orbit House

A cozy discovery and learning home: find a useful idea, try a small quest, grow a skill, and turn real work into a portfolio case study.

The public site contains a discovery catalog and project ideas. Favorites, checklists, habits, reflections, project status, and case-study drafts are stored **only in each visitor's browser**. They are not published or sent to the collector. This is local storage, not an authenticated private cloud account; shared browser profiles can see it and clearing browser data removes it. Export controls are included. Cross-device sync and backup import are not implemented yet.

## What is implemented

- Responsive home with a desk, window, plants, rabbit, and clickable garden islands.
- CSS perspective and layered illustration; motion toggle, reduced-motion support, keyboard navigation, and a conventional navigation menu.
- 26 curated starter resources across 18 categories. These are established resources, not claims that every tool is newly released.
- Search, category filters, favorites, source links, and a random learning quest.
- Eight six-step learning paths: SWE, agents, ML, quant, RL, graphs, design, and general knowledge/hobbies.
- Four gentle daily check-ins, reflection notes, and eight project briefs with local status tracking.
- Private case-study drafting and Markdown export. No fabricated public achievements. A public case-study content system is a future step.
- Scheduled collection of configured GitHub releases, official RSS items, and repository discovery candidates.
- Canonical URL deduplication, preserved source links, failure status, stale-feed messaging, retained old items on source errors, and atomic snapshot writes.
- Optional server-side OpenAI summaries. No API key in public browser files.

## Run locally

Requires Python 3.12+ for the documented environment. The app and collector have no third-party runtime dependencies.

```sh
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080. Opening the multi-file index directly as a file will not load its JSON data.

```sh
python3 -m unittest discover -s tests -v
node --check site/app.js
```

Optional full browser check, (starts its own temporary local server):

```sh
python3 -m pip install playwright
python3 -m playwright install chromium --with-deps
python3 tests/browser_smoke.py
```

`CHROMIUM_PATH` can select a compatible existing Chromium. The test checks main routes, search, saved items, persistence, daily habits, portfolio export, separate visitor state, and mobile horizontal overflow. Screenshots go to ignored `test-results/`.

## Publish on GitHub Pages

1. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source.
2. Open **Actions → Refresh and publish Orbit House**. The workflow runs on pushes to `main`, manually, and at minute 17 every six hours (UTC).
3. Wait for a successful deployment. Use the deployment URL shown by GitHub; do not assume a URL is live until deployment succeeds.
4. If repository policy blocks workflow writes, enable the required Actions write permission or change the snapshot storage strategy. The workflow needs content writes to retain feed data and Pages/id-token permissions to deploy.

GitHub Pages serves static HTML/CSS/JS. The collector runs in Actions, not inside Pages. The collector updates a JSON snapshot and the same workflow deploys it. This deliberately does not depend on a bot commit triggering a second build. Repository rules can require an alternative workflow for protected branches.

No ChatGPT session needs to stay open. GitHub's scheduler is best effort; runs can be delayed and public-repository schedules can disable after extended inactivity. The UI shows actual collection status instead of claiming continuous freshness. Add a separate uptime/freshness check later.

## Optional OpenAI connection

The starter works with source excerpts without an API key. To add AI summaries:

1. Add `OPENAI_API_KEY` as an **Actions repository secret**.
2. Add `OPENAI_MODEL` as an **Actions repository variable**, using a model available to your API project and supporting the Responses API.
3. Run the workflow. Both settings are required to enable paid requests.

Never put the key in `site/`, a client-side environment bundle, a public commit, or chat. ChatGPT and API billing are separate; check your API account's limits and applicable credits. The implementation makes at most one summary request per refresh, for at most ten unseen or changed excerpts, with an output token limit. This bounds request volume, not a guaranteed dollar spend. Summaries are cached by source-content hash; failures fall back to original excerpts. Review summaries and licensing before republishing substantial content. The collector keeps excerpts short and links to originals.

For local collection, export environment variables in your own shell and run:

```sh
python3 scripts/refresh.py
```

`.env.example` documents variable names. The script does not automatically load `.env` files.

## How refresh actually works

1. `scripts/sources.json` lists watched repositories, official RSS feeds, and GitHub search queries.
2. The collector fetches the newest stable releases, a small batch of official feed entries, and recently active repository candidates.
3. Candidates are labeled **unreviewed**. Recent updates and stars are discovery signals, not evidence of quality, safety, or novelty. Public feed items are not automatically endorsed.
4. Canonical links deduplicate results. Source errors retain historical entries. Partial success updates collection time and lists failed sources; total failure does not advance the last-success timestamp.
5. Optional OpenAI summaries use excerpts only, no tools or arbitrary source commands. No repository code is executed.
6. The workflow commits public feed data and deploys `site/`. The browser checks the snapshot on opening, every five minutes while visible, or on manual reload. Reload does not trigger a crawl.

The collector is a useful starter, not comprehensive web search. Add a search provider, more official sources, moderation, release/change classification, and ranking evaluation as the product grows. Configured sources may move or become unavailable; inspect source statuses in the public feed and Actions logs.

## Suggested next iterations

1. Verify the first deployment and live feed, add a freshness alert, and review actual feed quality.
2. Add publication-ready case studies as explicit public content, with demo and repository links.
3. Add sign-in and a database with per-user authorization for private cross-device data. Test isolation before migration.
4. Introduce a small React Three Fiber/WebGL scene with optimized assets, semantic hotspots, a list fallback, and lazy loading. The current scene is CSS, not a full navigable WebGL environment.
5. Add prerequisite graphs, spaced retrieval, baseline/evidence requirements, personalized recommendations, and a measured model playground.

See `PRODUCT-BLUEPRINT.md` for the full product and learning brainstorm.

## References

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Scheduled workflow behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
- [Workflow token behavior](https://docs.github.com/en/actions/concepts/security/github_token)
- [OpenAI quickstart](https://developers.openai.com/api/docs/quickstart)
- [API key handling](https://developers.openai.com/api/reference/overview)
- [ChatGPT and API billing](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)
- [Stripe's public agent skills](https://docs.stripe.com/skills)

Learning tracks and project briefs are independent educational suggestions, not Stripe's internal curriculum or an employer endorsement.
