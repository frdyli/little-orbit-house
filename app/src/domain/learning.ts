import type { Item } from '../types';
export interface Resource {
    label: string;
    url: string;
}
export interface FlowStep {
    label: string;
    detail: string;
}
export interface Recipe {
    kind: 'flow' | 'dependencies';
    steps: FlowStep[];
}
export interface Concept {
    id: string;
    title: string;
    group: string;
    prerequisites: string[];
    summary: string;
    example: string;
    build: string;
    recall: string;
    checks: string[];
    resources: Resource[];
    terms: string[];
    recipe: Recipe;
    reviewed_on: string;
    status: string;
}
export interface ActivityTemplate {
    id: string;
    label: string;
    kinds: string[];
    prompt: string;
    build: string;
    recall: string;
    checks: string[];
}
export interface Curriculum {
    schema_version: number;
    title: string;
    concepts: Concept[];
    activity_templates: ActivityTemplate[];
    review_intervals_days: number[];
    trackLessons: Record<string, string[]>;
}
export interface Activity {
    id: string;
    title: string;
    kind: 'foundation' | 'discovery';
    revision: string;
    summary: string;
    example?: string;
    build: string;
    recall: string;
    checks: string[];
    sources: Resource[];
    recipe: Recipe;
    concepts: string[];
    source?: Item;
    conceptId?: string;
    provenance: string;
}
export interface Review {
    due: string;
    interval: number;
    repetitions: number;
    lastRating?: 'again' | 'good' | 'easy';
}
export interface LearningEntry {
    id: string;
    title: string;
    kind: 'foundation' | 'discovery';
    revision: string;
    createdAt: string;
    updatedAt: string;
    status: 'exploring' | 'built' | 'explained';
    notes: string;
    evidence: string;
    activity: Activity;
    review: Review;
    versions?: {
        at: string;
        activity: Activity;
    }[];
    recalls: {
        at: string;
        revision?: string;
        rating: 'again' | 'good' | 'easy';
        answer: string;
    }[];
}
export interface ArchiveIndex {
    schema_version: number;
    retention_started: string;
    updated_at: string;
    total: number;
    months: {
        key: string;
        count: number;
        pages: string[];
    }[];
    weeks: {
        key: string;
        path: string;
        through: string;
    }[];
}
export interface WeeklyBoard {
    week: string;
    from: string;
    through: string;
    meaning: string;
    popular: Item[];
    rising: (Item & {
        observed_growth: {
            stars: number;
            hours: number;
        };
    })[];
    newly_discovered: Item[];
    releases: Item[];
}
export const sourceKey = (url: string) => { try {
    const u = new URL(url);
    u.hash = '';
    for (const key of [...u.searchParams.keys()])
        if (key.toLowerCase().startsWith('utm_'))
            u.searchParams.delete(key);
    return 'resource:' + u.href.replace(/\/$/, '');
}
catch {
    return 'resource:' + url;
} };
const revision = (value: string) => { let h = 2166136261; for (const c of value) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
} return (h >>> 0).toString(16); };
export function relatedConcepts(item: Item, concepts: Concept[]): Concept[] { const text = `${item.title} ${item.description} ${item.category} ${(item.topics || []).join(' ')} ${(item.inspection?.dependencies || []).join(' ')}`.toLowerCase(); return concepts.map(c => ({ c, score: c.terms.filter(t => new RegExp('(^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)', 'i').test(text)).length })).filter(x => x.score > 0).sort((a, b) => b.score - a.score || a.c.id.localeCompare(b.c.id)).slice(0, 4).map(x => x.c); }
export function sourceActivity(item: Item, curriculum: Curriculum): Activity { const kind = item.resource_type === 'repository' || item.repo && item.url.includes('/' + item.repo) && !item.resource_type ? 'repository' : ['release', 'announcement'].includes(item.resource_type || '') || /release|feed|announcement/i.test(item.kind || '') ? 'release' : 'resource'; const template = curriculum.activity_templates.find(t => t.kinds.includes(kind)) || curriculum.activity_templates.find(t => t.id === 'resource')!; const fill = (s: string) => s.replaceAll('{title}', item.title); const related = relatedConcepts(item, curriculum.concepts); const inspection = item.inspection; const steps = kind === 'repository' && inspection?.dependencies.length ? inspection.dependencies.slice(0, 10).map(label => ({ label, detail: 'Declared manifest dependency. The manifest alone does not prove how it is used at runtime.' })) : [{ label: 'Source', detail: item.description }, { label: 'Verify', detail: 'Open the original source. Record what it establishes and what it does not.' }, { label: 'Experiment', detail: fill(template.build) }, { label: 'Explain', detail: template.recall }]; return { id: sourceKey(item.url), title: item.title, kind: 'discovery', revision: revision(`${item.description}|${inspection?.commit_sha || item.published_at || ''}|${template.id}|v1`), summary: fill(template.prompt), build: fill(template.build), recall: template.recall, checks: template.checks, sources: [{ label: 'Original source', url: item.url }, ...(inspection?.files || []).map(f => ({ label: f.path + ' · ' + inspection!.commit_sha.slice(0, 8), url: f.url }))], recipe: { kind: kind === 'repository' && !!inspection?.dependencies.length ? 'dependencies' : 'flow', steps }, concepts: related.map(c => c.id), source: { ...item }, provenance: 'Automatically assembled from source metadata and a versioned practice template. Not a reviewed lesson or verified architecture.' }; }
export function conceptActivity(concept: Concept): Activity { return { id: concept.id, conceptId: concept.id, title: concept.title, kind: 'foundation', revision: revision(JSON.stringify(concept)), summary: concept.summary, example: concept.example, build: concept.build, recall: concept.recall, checks: concept.checks, sources: concept.resources, recipe: concept.recipe, concepts: concept.prerequisites, provenance: 'Editorial foundation guide with official references. The visualization is a conceptual model, not live cloud infrastructure.' }; }
export function startEntry(activity: Activity, at = new Date().toISOString()): LearningEntry { return { id: activity.id, title: activity.title, kind: activity.kind, revision: activity.revision, createdAt: at, updatedAt: at, status: 'exploring', notes: '', evidence: '', activity, review: { due: at, interval: 0, repetitions: 0 }, recalls: [] }; }
export function reviewEntry(entry: LearningEntry, rating: 'again' | 'good' | 'easy', answer: string, intervals: number[], at = new Date().toISOString()): LearningEntry { if (!answer.trim())
    throw Error('Write a recall answer before rating it.'); const repetitions = rating === 'again' ? 0 : Math.min(intervals.length, entry.review.repetitions + (rating === 'easy' ? 2 : 1)); const days = rating === 'again' ? 1 : intervals[Math.max(0, repetitions - 1)] || 30; const due = new Date(Date.parse(at) + days * 86400000).toISOString(); return { ...entry, updatedAt: at, review: { due, interval: days, repetitions, lastRating: rating }, recalls: [...entry.recalls, { at, revision: entry.revision, rating, answer: answer.trim() }] }; }
export function readyConcepts(curriculum: Curriculum, entries: Record<string, LearningEntry>): Concept[] { return curriculum.concepts.filter(c => !entries[c.id] || entries[c.id].status !== 'explained').filter(c => c.prerequisites.every(p => entries[p]?.status === 'explained')); }
export function learningLogMarkdown(entries: LearningEntry[]): string { return '# My Little Orbit learning log\n\n' + entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(e => `## ${e.title}\n\nStatus: ${e.status} (self-reported) · revision ${e.revision}\nUpdated: ${e.updatedAt}\n\n${e.notes || 'No explanation recorded.'}\n\n### Evidence\n\n${e.evidence || 'No evidence recorded.'}\n\n### Sources\n\n${e.activity.sources.map(s => `- ${s.label}: ${s.url}`).join('\n')}\n\n### Recall practice\n\n${e.recalls.map(r => `- ${r.at} · revision ${r.revision || e.revision} · ${r.rating}: ${r.answer}`).join('\n') || 'No recalls yet.'}`).join('\n\n---\n\n'); }
export const blankCurriculum: Curriculum = { schema_version: 1, title: 'Learning paths', concepts: [], activity_templates: [{ id: 'resource', label: 'Source study', kinds: ['resource'], prompt: 'Read {title} and record what you can verify.', build: 'Rebuild one small behavior from {title}.', recall: 'Explain the idea without looking.', checks: ['Keep a source and a reproducible result.'] }], review_intervals_days: [1, 3, 7, 14, 30, 60], trackLessons: {} };
