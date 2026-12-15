import { parseCurriculum } from './domain/validation';
import { blankCurriculum } from './domain/learning';
import type { Data, Feed, Item, Learning, Lesson, Atlas, Inspection } from './types';
import { mergeItems, sourceURL } from './lib';
const record = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
const list = (v: unknown) => Array.isArray(v) ? v : [];
export function parseItem(v: unknown): Item | null {
    if (!record(v) || !['id', 'title', 'url', 'description', 'category'].every(k => typeof v[k] === 'string') || sourceURL(v.url) === '#')
        return null;
    const i = { ...v } as Item;
    i.topics = strings(v.topics) ? v.topics : [];
    if (typeof i.stars !== 'number' || !Number.isFinite(i.stars))
        delete i.stars;
    for (const key of ['growth_24h', 'growth_7d'] as const) {
        const g = i[key];
        if (!g || typeof g.stars !== 'number' || typeof g.hours !== 'number' || g.hours <= 0)
            i[key] = null;
    }
    if (record(v.inspection)) {
        const a = v.inspection;
        i.inspection = { commit_sha: String(a.commit_sha || ''), checked_at: String(a.checked_at || ''), note: String(a.note || ''), stale: !!a.stale, files: list(a.files).filter(f => record(f) && typeof f.path === 'string' && typeof f.url === 'string'), dependencies: strings(a.dependencies) ? a.dependencies : [], scripts: record(a.scripts) ? Object.fromEntries(Object.entries(a.scripts).filter(([, value]) => typeof value === 'string')) : {}, entry_points: strings(a.entry_points) ? a.entry_points : [], readme_excerpt: String(a.readme_excerpt || '') } as Inspection;
    }
    else
        delete i.inspection;
    return i;
}
export function validateData(values: unknown[]): Data {
    const errors: string[] = [];
    const [f, c, l, b, a, curriculumValue] = values;
    const items = (v: unknown) => list(v).map(parseItem).filter((x): x is Item => x !== null);
    const feed: Feed = record(f) && Array.isArray(f.items) ? { ...f, sources: list(f.sources).filter(s => record(s) && typeof s.name === 'string' && typeof s.status === 'string'), items: items(f.items) } : { sources: [], items: [] };
    if (!record(f) || !Array.isArray(f.items))
        errors.push('feed');
    const seeds = record(c) ? items(c.items) : [];
    if (!record(c) || !Array.isArray(c.items))
        errors.push('catalog');
    const learning: Learning = { tracks: record(l) ? list(l.tracks).filter(t => record(t) && ['id', 'title', 'subtitle', 'icon'].every(k => typeof t[k] === 'string') && strings(t.steps)) : [], projects: record(l) ? list(l.projects).filter(p => record(p) && ['id', 'title', 'description', 'icon'].every(k => typeof p[k] === 'string') && strings(p.steps)) : [], categories: record(l) && strings(l.categories) ? l.categories : [] };
    if (!record(l) || !Array.isArray(l.tracks))
        errors.push('learning');
    const lessons: Lesson[] = record(b) ? list(b.lessons).filter(x => record(x) && ['id', 'title', 'topic', 'outcome', 'explanation', 'failure', 'exercise', 'recall', 'lab'].every(k => typeof x[k] === 'string') && typeof x.minutes === 'number' && strings(x.prerequisites) && strings(x.rubric) && record(x.prediction) && typeof x.prediction.question === 'string' && typeof x.prediction.answer === 'string' && record(x.example) && ['input', 'code', 'output', 'why'].every(k => typeof x.example[k] === 'string') && Array.isArray(x.sources) && x.sources.every((s: unknown) => record(s) && typeof s.label === 'string' && typeof s.url === 'string')) : [];
    if (!record(b) || !Array.isArray(b.lessons))
        errors.push('lessons');
    const atlas: Atlas = { districts: record(a) ? list(a.districts).filter(d => record(d) && ['id', 'title', 'question', 'learnerOutput'].every(k => typeof d[k] === 'string') && Array.isArray(d.landmarks) && d.landmarks.every((m: unknown) => record(m) && typeof m.title === 'string')) : [], connections: record(a) ? list(a.connections).filter(e => record(e) && typeof e.from === 'string' && typeof e.to === 'string') : [] };
    if (!record(a) || !Array.isArray(a.districts))
        errors.push('atlas');
    const curriculum = parseCurriculum(curriculumValue);
    if (!curriculum)
        errors.push("curriculum");
    return { feed, items: mergeItems(seeds, feed.items), learning, lessons, atlas, curriculum: curriculum || blankCurriculum, errors };
}
export async function loadData(): Promise<Data> {
    const names = ['feed', 'catalog', 'learning', 'lessons', 'atlas', 'curriculum'];
    const results = await Promise.all(names.map(async (name) => {
        try {
            const r = await fetch(`data/${name}.json`, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
            if (!r.ok)
                throw Error();
            return await r.json();
        }
        catch {
            return null;
        }
    }));
    return validateData(results);
}
