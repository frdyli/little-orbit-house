import type { Item } from '../types';
export const goals = { workplace: 'Ship reliable apps', analytics: 'Analyse data', agents: 'Build careful agents', creative: 'Make playful experiences', ml: 'Evaluate ML models', quant: 'Research time series' };
export type Goal = keyof typeof goals;
export interface UseCase {
    repo: string;
    goals: Goal[];
    problem: string;
    skip: string;
    trial: string;
    checks: string[];
    source: string;
}
/** Editorial hypotheses to test, never inferred corporate adoption or product endorsements. */
export const useCases: UseCase[] = [
    {
        repo: 'scikit-learn/scikit-learn', goals: ['ml','quant','analytics'],
        problem: 'Build a reproducible baseline and check for data leakage before adding a more complex model.',
        skip: 'A random split can give misleading results when later observations depend on earlier ones.',
        trial: 'Take six ordered observations. Use two one-row test windows with a one-row gap. Write down which rows the scaler can see at each step.',
        checks: ['Fit preprocessing on each training window only.', 'Compare both windows with the same simple baseline.'],
        source: 'https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html',
    },
    {
        repo: 'QuantConnect/Lean', goals: ['quant'],
        problem: 'Walk through an event-driven simulation to study when observations become available.',
        skip: 'A familiar historical pattern alone cannot establish that a forecast will generalize.',
        trial: 'Draw three synthetic bars and mark their start and end times. Decide the first time the algorithm could have known each close.',
        checks: ['Test a late observation.', 'State the assumed time zone and the cost of a simulated transaction.'],
        source: 'https://www.quantconnect.com/docs/v2/writing-algorithms/key-concepts/time-modeling/timeslices',
    },
    {
        repo: 'EleutherAI/lm-evaluation-harness', goals: ['ml','agents'],
        problem: 'Make an LLM comparison reproducible across model and prompt changes.',
        skip: 'A single aggregate score can hide failures on a particular kind of update.',
        trial: 'Pick one task definition. Record the model revision, few-shot count and metric. For a temporal task, report past-state and current-state errors separately.',
        checks: ['Freeze the prompts and decoding settings.', 'Inspect a disagreement at the individual example level.'],
        source: 'https://github.com/EleutherAI/lm-evaluation-harness/blob/main/docs/interface.md',
    },
    { repo: 'microsoft/playwright', goals: ['workplace', 'creative'], problem: 'Catch a broken user journey before deploying an app, then inspect the failure with a trace.', skip: 'A pure calculation usually needs a fast unit test first; browser tests have a higher maintenance cost.', trial: 'Test save → reload → reopen in your own app. Break the save call and inspect the trace.', checks: ['Does the test fail when save is broken?', 'Can the trace explain the failure?', 'Does it pass on a narrow viewport?'], source: 'https://playwright.dev/docs/trace-viewer' },
    { repo: 'duckdb/duckdb', goals: ['analytics', 'workplace'], problem: 'Explore CSV or Parquet with analytical SQL without operating a database server.', skip: 'Do not assume an embedded analytics engine replaces your high-concurrency transaction service.', trial: 'Compare order totals before and after a one-to-many join. Keep the input, query and expected total.', checks: ['Is the result grain correct?', 'Does it agree with a hand-calculated fixture?', 'What are time and memory on your actual file?'], source: 'https://duckdb.org/overview/' },
    { repo: 'astral-sh/uv', goals: ['workplace', 'analytics', 'agents'], problem: 'Keep a Python project environment and lockfile aligned across a laptop and CI.', skip: 'A faster package manager will not fix incompatible dependency requirements or unsupported system libraries.', trial: 'Recreate one small project from its lockfile in a clean environment; compare resolved versions.', checks: ['Can a clean checkout reproduce the environment?', 'Are Python and platform constraints explicit?', 'Does CI reject an out-of-date lockfile?'], source: 'https://docs.astral.sh/uv/concepts/projects/sync/' },
    { repo: 'grafana/k6', goals: ['workplace'], problem: 'Turn a latency and error-rate budget into an automated load-test threshold.', skip: 'Only load-test systems you control. A passing script is not a capacity guarantee for a different workload.', trial: 'On your local service, set a p95 latency threshold, introduce a delay, and verify a failing exit status.', checks: ['Does the threshold actually fail?', 'Does the load resemble your traffic?', 'Are errors counted as well as latency?'], source: 'https://grafana.com/docs/k6/latest/using-k6/thresholds/' },
    { repo: 'open-telemetry/opentelemetry-collector', goals: ['workplace', 'agents'], problem: 'Receive, process and export telemetry through a configurable pipeline.', skip: 'It does not choose useful metrics or provide a storage and query backend by itself.', trial: 'Trace one request across two local services. Find the same trace ID at the receiver and exporter.', checks: ['Are context and trace IDs propagated?', 'Is sensitive data filtered?', 'What happens if the exporter is unavailable?'], source: 'https://opentelemetry.io/docs/collector/' },
    { repo: 'langchain-ai/langgraph', goals: ['agents'], problem: 'Represent a stateful agent flow with explicit recovery boundaries and durable state.', skip: 'Use a plain function for a short deterministic task. Checkpoints do not automatically deduplicate external side effects.', trial: 'Create a fake ticket, crash before checkpointing, then replay with a stable operation ID.', checks: ['Does replay create a duplicate?', 'Can a human approve an action before execution?', 'Are state changes visible in a trace?'], source: 'https://docs.langchain.com/oss/python/langgraph/durable-execution' },
    { repo: 'hashicorp/terraform', goals: ['workplace'], problem: 'Describe infrastructure changes as a reviewable plan and manage their lifecycle.', skip: 'Practise with a disposable local provider first. Check the current licence and state/secrets handling before team adoption.', trial: 'Read a small plan, predict create/update/destroy operations, then explain which resources own persistent data.', checks: ['Can another person review the change?', 'Where is state stored and locked?', 'Which replacement could destroy data?'], source: 'https://developer.hashicorp.com/terraform/intro' }
];
export function useCaseFor(item: Item): UseCase | undefined { const repo = item.repo || item.url.replace(/^https:\/\/github.com\//, '').replace(/\/$/, ''); return useCases.find(u => u.repo.toLowerCase() === repo.toLowerCase()); }
export function usefulness(item: Item, goal: Goal): {
    score: number;
    reason: string;
} {
    const u = useCaseFor(item), isRepo = item.resource_type === 'repository' || item.url.replace(/\/$/, '').toLowerCase() === `https://github.com/${item.repo}`.toLowerCase();
    const fit = !!u?.goals.includes(goal) && isRepo;
    return { score: (fit ? 1000 : 0) + (u && isRepo ? 100 : 0) + (item.curated ? 20 : 0) + Math.min(9, Math.log10(1 + (item.stars || 0))), reason: fit ? u!.problem : u && isRepo ? 'An editorial trial exists; choose a goal it supports.' : 'Source metadata only. Relevance and real-world benefit still need a trial.' };
}
export function rankUseful(items: Item[], goal: Goal): Item[] { return [...items].sort((a, b) => usefulness(b, goal).score - usefulness(a, goal).score || a.title.localeCompare(b.title)); }
export interface ToolTrial {
    url: string;
    title: string;
    problem: string;
    result: string;
    constraints: string;
    decision: 'assess' | 'trial' | 'adopt' | 'hold';
    updatedAt: string;
    snapshot: {
        stars?: number;
        license?: string;
        checkedAt?: string;
    };
}
export function validTrial(v: unknown): v is ToolTrial {
    if (!v || typeof v !== 'object' || Array.isArray(v))
        return false;
    const t = v as ToolTrial;
    try {
        const url = new URL(t.url), s = t.snapshot;
        return url.protocol === 'https:' && !url.username && !url.password && ['title', 'problem', 'result', 'constraints', 'updatedAt'].every(k => typeof (v as Record<string, unknown>)[k] === 'string') && Number.isFinite(Date.parse(t.updatedAt)) && ['assess', 'trial', 'adopt', 'hold'].includes(t.decision) && !!s && typeof s === 'object' && !Array.isArray(s) && (s.stars === undefined || typeof s.stars === 'number' && Number.isFinite(s.stars) && s.stars >= 0) && (s.license === undefined || typeof s.license === 'string') && (s.checkedAt === undefined || typeof s.checkedAt === 'string' && Number.isFinite(Date.parse(s.checkedAt)));
    }
    catch {
        return false;
    }
}
