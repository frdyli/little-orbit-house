import type { Item } from './types';
export const time = (value?: string) => { const n = Date.parse(value || ''); return Number.isFinite(n) ? n : 0; };
export const sourceURL = (url: string) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : '#';
  }
  catch {
    return '#';
  }
};
export function mergeItems(seeds: Item[], live: Item[]): Item[] {
  const byURL = new Map<string, Item>();
  for (const item of seeds)
    byURL.set(item.url.replace(/\/$/, ''), { ...item, curated: true });
  for (const item of live) {
    const key = item.url.replace(/\/$/, '');
    if (item.archived) {
      byURL.delete(key);
      continue;
    }
    const prior = byURL.get(key);
    byURL.set(key, { ...prior, ...item, id: prior?.id || item.id, curated: !!prior?.curated, quest: prior?.quest || item.quest });
  }
  return [...byURL.values()];
}
export function freshGrowth(item: Item, now = Date.now()) {
  const g = item.growth_24h;
  if (!g || !(g.stars > 0) || g.hours < 18 || g.hours > 30) return null;
  const age = now - time(g.to);
  return age >= 0 && age <= 36 * 3600000 ? g : null;
}
export function selectItems(items: Item[], tab: string, query: string, topic: string, interests: string[], now = Date.now()): Item[] {
  const q = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let result = items.filter(x => (!topic || x.category === topic) && q.every(t => `${x.title} ${x.description} ${x.category} ${(x.topics || []).join(' ')} ${x.inspection?.dependencies.join(' ') || ''}`.toLowerCase().includes(t)));
  if (tab === 'releases')
    result = result.filter(x => ['release', 'announcement'].includes(x.resource_type || '') || /release|feed|announcement/i.test(x.kind || ''));
  if (tab === 'papers') result = result.filter(x => x.resource_type === 'paper');
  if (tab === 'repos')
    result = result.filter(x => x.resource_type === 'repository');
  if (tab === 'popular')
    result = result.filter(x => typeof x.stars === 'number').sort((a, b) => (b.stars || 0) - (a.stars || 0));
  else if (tab === 'rising')
    result = result.filter(x => freshGrowth(x, now)).sort((a, b) => (b.growth_24h!.stars / b.growth_24h!.hours) - (a.growth_24h!.stars / a.growth_24h!.hours));
  else if (tab === 'new')
    result = result.filter(x => x.resource_type === 'repository' && time(x.created_at) <= now && time(x.created_at) >= now - 30 * 86400000).sort((a, b) => time(b.created_at) - time(a.created_at));
  else if (tab === 'useful')
    result = result.filter(x => x.curated);
  else if (tab === 'foryou')
    result = result.filter(x => !interests.length || interests.includes(x.category)).sort((a, b) => Number(!!b.curated) - Number(!!a.curated) || time(b.published_at) - time(a.published_at));
  else
    result.sort((a, b) => time(b.published_at) - time(a.published_at) || Number(!!b.curated) - Number(!!a.curated));
  return result;
}
export interface LabEvent {
  step: string;
  detail: string;
  effect: number;
}
export function webhookSimulation(duplicates: number, idempotent: boolean) {
  const seen = new Set<string>(), events: LabEvent[] = [];
  let total = 0;
  for (const id of ['payment-A', 'payment-B', ...Array.from({ length: duplicates }, () => 'payment-A')]) {
    const repeated = seen.has(id);
    if (!idempotent || !repeated)
      total += 10;
    seen.add(id);
    events.push({ step: id, detail: repeated && idempotent ? 'Duplicate delivery; effect rejected' : repeated ? 'Duplicate applied again' : 'New event applied', effect: total });
  }
  return { events, total, expected: 20, correct: total === 20 };
}
export function workflowSimulation(crash: boolean, idempotent: boolean) {
  const events: LabEvent[] = [{ step: 'Retrieve', detail: 'Load three synthetic source records', effect: 0 }, { step: 'Validate', detail: 'Schema and required fields pass', effect: 0 }];
  let effects = 1;
  events.push({ step: 'Tool action', detail: 'Synthetic ticket created', effect: effects });
  if (crash) {
    events.push({ step: 'Crash', detail: 'Effect happened before completion checkpoint', effect: effects });
    if (!idempotent)
      effects++;
    events.push({ step: 'Resume', detail: idempotent ? 'Stable operation ID prevents a duplicate effect' : 'Retry repeats the tool effect', effect: effects });
  }
  events.push({ step: 'Checkpoint', detail: 'Completion recorded; run stops', effect: effects });
  return { events, effects, correct: effects === 1 };
}
export function latencySimulation(workers: number, cache: number, arrivalMs: number) {
  let seed = 83;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const available = Array(workers).fill(0) as number[], samples: number[] = [];
  for (let i = 0; i < 500; i++) {
    const arrival = i * arrivalMs, cached = random() * 100 < cache, service = cached ? 2 : 25 + random() * 30 + (random() < .04 ? 220 : 0);
    const index = available.indexOf(Math.min(...available));
    const end = Math.max(arrival, available[index]) + service;
    available[index] = end;
    samples.push(end - arrival);
  }
  const sorted = [...samples].sort((a, b) => a - b), p = (n: number) => Math.round(sorted[Math.min(sorted.length - 1, Math.ceil(n * sorted.length) - 1)]);
  return { samples, p50: p(.5), p95: p(.95), p99: p(.99), throughput: Math.round(500 / Math.max(...available) * 1000) };
}
