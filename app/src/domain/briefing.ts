import type { Item, Progress } from '../types';
import type { Concept } from './learning';
import { relatedConcepts, sourceKey } from './learning.ts';
import { freshGrowth, time } from '../lib.ts';
import { useCaseFor } from './curation.ts';

export const focusNames = {
  all: 'All fields', workplace: 'SWE & cloud', agents: 'AI agents', ml: 'ML & RL',
  quant: 'Quant', analytics: 'Data', creative: 'Creative',
};
export type Focus = keyof typeof focusNames;
export function readFocus(value: unknown): Focus {
  return typeof value === 'string' && Object.hasOwn(focusNames, value) ? value as Focus : 'all';
}

// Broad relevance hints, never a claim that a source implements a capability.
const topics: Record<Exclude<Focus,'all'>, RegExp> = {
  workplace: /\b(backend|cloud|docker|terraform|aws|software engineering|devtools|coding|developer.tools|typescript|reliability|observability|kubernetes|ci\/cd|infrastructure|rust|postgres|playwright|api|open.telemetry|golang|k6)\b/i,
  agents: /\b(agent(s|ic)?|mcp|skills?|codex|claude.code|tool.use|tool.calling|langgraph|deepagents|workflows?)\b/i,
  ml: /\b(machine.learning|deep.learning|reinforcement.learning|rl|evaluation|ml|llms?|neural|inference|pytorch|scikit.learn|transformer(s)?|fine.tuning|gymnasium|reasoning|benchmark(s)?)\b/i,
  quant: /\b(quant(itative)?|quantlib|quantconnect|qlib|q-fin|backtest(ing)?|time.series|forecast(ing)?|market.data|portfolio.optimization|algorithmic.trading|statsmodels)\b/i,
  analytics: /\b(sql|etl|olap|data(sets?|base|bases)|data.engineering|data.quality|analytics|pandas|polars|duckdb|warehouse|dashboard|postgresql|parquet|pipeline(s)?)\b/i,
  creative: /\b(creative|design|3d|three\.js|voice|audio|music|video|image(s)?|animation|game(s)?|comfyui|generative.art)\b/i,
};
export function fits(item: Item, focus: Focus): boolean {
  return focus === 'all' || !!useCaseFor(item)?.goals.includes(focus) ||
    topics[focus].test([item.title, item.repo, item.category, item.publisher, ...(item.topics || [])].join(' '));
}

export interface Pick {
  kind: 'Latest' | 'Rising' | 'Paper' | 'Practical' | 'New repo';
  item: Item;
}

const day = 86400000;
export function briefing(items: Item[], focus: Focus, now = Date.now()): Pick[] {
  const pool = items.filter(i => !i.archived && fits(i, focus) &&
    (i.resource_type !== 'repository' || i.curated ||
      (!!i.license && !['NOASSERTION','NONE'].includes(i.license) && (i.forks ?? 0) >= 1)));
  const recent = (d?: string, days = 14) => time(d) > 0 && time(d) <= now && time(d) >= now - days * day;
  const picks: Pick[] = [];
  function add(kind: Pick['kind'], matches: Item[], score: (i: Item) => number) {
    if (picks.length >= 3) return;
    const item = matches.sort((a,b) => score(b) - score(a) || a.title.localeCompare(b.title))
      .find(i => !picks.some(p => p.item.url === i.url || (i.repo && p.item.repo === i.repo)));
    if (item) picks.push({ kind, item });
  }
  add('Latest', pool.filter(i => ['announcement','release'].includes(i.resource_type || '') && recent(i.published_at)), i => time(i.published_at));
  add('Rising', pool.filter(i => i.resource_type === 'repository' && freshGrowth(i, now)), i => i.growth_24h!.stars / i.growth_24h!.hours);
  add('Paper', pool.filter(i => i.resource_type === 'paper' && recent(i.published_at,30)), i => time(i.published_at));
  add('Practical', pool.filter(i => i.resource_type === 'repository' && useCaseFor(i)), i => Number(focus !== 'all' && useCaseFor(i)?.goals.includes(focus)) * 10 + Number(i.curated));
  add('New repo', pool.filter(i => i.resource_type === 'repository' && recent(i.created_at,30)), i => time(i.created_at));
  return picks;
}

export function excerpt(text: string) {
  return text.replace(/!\[[^\]]*\]\([^)]+\)/g,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
    .replace(/https?:\/\/\S+/g,'').replace(/[\x60#*_]/g,'').replace(/\s+/g,' ').trim();
}

const pathByFocus: Record<Focus, string[]> = {
  all: ['api-reliability','testing','git','sql','systems'], workplace: ['api-reliability','docker','observability','ci','terraform','aws'],
  ml: ['ml-baselines','python','graphs','time-series'], quant: ['time-series','ml-baselines','python','sql'],
  agents: ['agents','testing','queues','iam'], analytics: ['sql','python','ml-baselines'], creative: ['javascript','typescript','http'],
};
export function foundation(focus: Focus, concepts: Concept[], progress: Progress) {
  const path = pathByFocus[focus].map(key => concepts.find(c => c.id === key)).filter((c): c is Concept => !!c);
  const due = path.filter(c => progress.journal[c.id]?.recalls.length && time(progress.journal[c.id].review.due) <= Date.now());
  return due[0] ?? path.find(c => progress.journal[c.id]?.status !== 'explained') ?? path[0];
}

export function conceptFor(item: Item, concepts: Concept[]) {
  // A paper's field and the type of change have higher precision than
  // incidental language or dependency names in an abstract or package.
  const subject = [item.title, item.repo, item.category, ...(item.topics || [])].join(' ');
  const change = item.description.slice(0,360);
  const preferred = topics.quant.test(subject) ? 'time-series'
    : item.resource_type === 'paper' ? 'ml-baselines'
    : /\b(latency|quadratic|throughput|performance|bottleneck|profiling)\b/i.test(change) ? 'observability'
    : /\b(sql|database|postgresql|postgres|duckdb)\b/i.test(subject) ? 'sql'
    : /\b(agent(s|ic)?|mcp|skills?|langgraph|codex)\b/i.test(subject) ? 'agents'
    : /\b(ml|benchmark|pytorch|scikit.learn|evaluation|inference|machine.learning)\b/i.test(subject) ? 'ml-baselines'
    : undefined;
  const exact = concepts.find(c => c.id === preferred);
  if (exact) return exact;
  // Concrete terms in the title or category outweigh incidental mentions in a long README.
  const primary = relatedConcepts({ ...item, description: '', inspection: undefined }, concepts);
  return primary[0] ?? relatedConcepts(item, concepts)[0] ?? concepts.find(c => c.id === 'testing');
}

export function firstStep(item: Item) {
  if (item.resource_type === 'paper') return 'Choose one table. Write down the baseline, data split and metric. Recalculate one row with a tiny example and look for information leaking across the split.';
  if (item.resource_type === 'release') {
    const change = item.description.slice(0,360);
    if (/\b(latency|quadratic|throughput|performance|faster|optimi[sz]e)\b/i.test(change))
      return 'Find the changed operation in the linked release. Compare old and new versions with 10, 100 and 1,000 inputs. Check the output is unchanged, then record median and p95 latency.';
    if (/\b(fix(ed|es)?|bug|regression)\b/i.test(change))
      return 'Pick one fix in the release notes. Write the smallest input that triggers it, and predict the failure on the previous tag. Keep that example as a regression test alongside a normal input.';
    return 'Pick one change in the tagged release. Find its example or pull request, then compare the old and new inputs, defaults and output on a disposable project. Record the version that worked.';
  }
  if (item.resource_type === 'announcement') {
    return 'Find the availability or migration section in the original post. Record the version, who has access and any limits. Compare one everyday task before and after the change.';
  }
  const brief = useCaseFor(item);
  if (brief) return brief.trial;
  if (item.quest) return item.quest;
  const script = Object.keys(item.inspection?.scripts || {}).find(k => /^(test|example|demo|start|dev)$/.test(k));
  if (script) return 'Inspect the “' + script + '” script in the pinned manifest. Follow its entry point and identify one input, an expected result and a failure case before running anything.';
  if (item.resource_type === 'repository') return 'Read the project’s quickstart and an example test. Write down the smallest input, predict its output and check the version and licence before trying it in an isolated project.';
  return 'Find a worked example in the original guide. Change one input, predict the result and check your reasoning against the documentation.';
}

export function toggleBookmark(item: Item, progress: Progress) {
  const remove = progress.saved.includes(item.id);
  const savedSources = { ...progress.savedSources };
  if (remove) delete savedSources[item.id];
  else savedSources[item.id] = compactItem(item);
  return { saved: remove ? progress.saved.filter(x => x !== item.id) : [...progress.saved, item.id], savedSources };
}

export function compactItem(item: Item): Item {
  const { id, url, category, title, description, resource_type, published_at, kind, repo, publisher, created_at } = item;
  return { id, url, category, title, description: description.slice(0,850), resource_type, published_at, kind, repo, publisher, created_at };
}

// Prefer live metadata to a saved excerpt. A bookmark and a journal note
// referring to the same source should remain a single searchable result.
export function collected(items: Item[], progress: Progress): Item[] {
  const saved = new Set(progress.saved);
  const live = new Map(items.map(i => [sourceKey(i.url), i]));
  const all = new Map<string, Item>();
  function keep(item: Item) {
    const key = sourceKey(item.url);
    all.set(key, live.get(key) ?? compactItem(item));
  }
  for (const item of items) if (saved.has(item.id)) keep(item);
  for (const item of Object.values(progress.savedSources ?? {})) if (saved.has(item.id)) keep(item);
  for (const entry of Object.values(progress.journal)) {
    const source = entry.activity.source;
    if (entry.notes.trim() && source && source.category !== 'Personal learning' && isSavedSource(source)) keep(source);
  }
  return [...all.values()];
}
export function isSavedSource(v: unknown): v is Item {
  if (!v || typeof v !== 'object') return false;
  const source = v as Record<string, unknown>;
  if (!['id','title','url','description','category'].every(k => typeof source[k] === 'string')) return false;
  if (!['resource_type','kind','published_at','created_at','repo','publisher'].every(k => source[k] == null || typeof source[k] === 'string')) return false;
  try { const url = new URL(String(source.url)); return url.protocol === 'https:' && !url.username && !url.password; }
  catch { return false; }
}
export function searchSaved(items: Item[], progress: Progress, query: string) {
  const parts = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(item => {
    const note = progress.journal[sourceKey(item.url)];
    const trial = progress.toolTrials?.[item.url];
    const text = [item.title,item.description,item.category,item.publisher,item.repo,...(item.topics || []),
      note?.notes,note?.evidence,trial?.problem,trial?.result,trial?.constraints].join(' ').toLowerCase();
    return parts.every(term => text.includes(term));
  });
}
