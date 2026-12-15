import type { Curriculum } from './learning';
import { blankCurriculum } from './learning';
const obj = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
export function parseCurriculum(v: unknown): Curriculum | null {
  if (!obj(v) || v.schema_version !== 1 || !Array.isArray(v.concepts) || !Array.isArray(v.activity_templates) || !Array.isArray(v.review_intervals_days) || !v.review_intervals_days.length || !v.review_intervals_days.every((n: unknown) => typeof n === 'number' && n > 0 && Number.isFinite(n)))
    return null; const valid = v.concepts.every((c: unknown) => obj(c) && ['id', 'title', 'group', 'summary', 'example', 'build', 'recall', 'reviewed_on', 'status'].every(k => typeof c[k] === 'string') && strings(c.prerequisites) && strings(c.checks) && strings(c.terms) && Array.isArray(c.resources) && c.resources.every((r: unknown) => obj(r) && typeof r.label === 'string' && typeof r.url === 'string' && r.url.startsWith('https://')) && obj(c.recipe) && ['flow', 'dependencies'].includes(c.recipe.kind) && Array.isArray(c.recipe.steps) && c.recipe.steps.every((s: unknown) => obj(s) && typeof s.label === 'string' && typeof s.detail === 'string')); if (!valid || !v.activity_templates.length || !v.activity_templates.every((t: unknown) => obj(t) && ['id', 'label', 'prompt', 'build', 'recall'].every(k => typeof t[k] === 'string') && strings(t.kinds) && strings(t.checks)))
    return null; if (!v.activity_templates.some((t: any) => t.id === 'resource' && t.kinds.includes('resource')))
    return null; const ids = v.concepts.map((c: any) => c.id); if (new Set(ids).size !== ids.length || v.concepts.some((c: any) => c.prerequisites.some((p: string) => !ids.includes(p))))
    return null; return { ...blankCurriculum, ...v, trackLessons: obj(v.trackLessons) ? Object.fromEntries(Object.entries(v.trackLessons).filter(([, x]) => strings(x))) : {} } as Curriculum;
}
export const safePublicPath = (path: string) => /^data\/archive\/(?:\d{4}-\d{2}\/page-\d{4}\.json|weeks\/\d{4}-W\d{2}\.json)$/.test(path) ? path : null;
