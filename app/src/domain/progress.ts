import { compactItem, isSavedSource, readFocus } from './briefing.ts';
import type { Progress } from '../types';
import type { Activity,LearningEntry } from './learning';
import { normalizeVillage } from './village.ts';
import { validRun } from './campus/labs.ts';
import { validTrial } from './curation.ts';
export const emptyProgress = (): Progress => ({ schemaVersion: 2, saved: [], steps: {}, lessons: {}, notes: {}, habits: {}, projects: {}, draft: {}, interests: [], journal: {} });
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
const https = (v: unknown) => {
  try {
    const u = new URL(String(v));
    return u.protocol === 'https:' && !u.username && !u.password;
  }
  catch {
    return false;
  }
};
export function validActivity(v: unknown): v is Activity {
  if (!record(v) || !['id', 'title', 'revision', 'summary', 'build', 'recall', 'provenance'].every(k => typeof v[k] === 'string') || !['foundation', 'discovery'].includes(String(v.kind)) || !isStrings(v.checks) || !isStrings(v.concepts))
    return false;
  const recipe = v.recipe, source = v.source;
  if (!record(recipe) || !['flow', 'dependencies'].includes(String(recipe.kind)) || !Array.isArray(recipe.steps) || !recipe.steps.length || !recipe.steps.every(s => record(s) && typeof s.label === 'string' && typeof s.detail === 'string'))
    return false;
  if (!Array.isArray(v.sources) || !v.sources.every(s => record(s) && typeof s.label === 'string' && https(s.url)))
    return false;
  if (source !== undefined && (!record(source) || typeof source.description !== 'string' || source.inspection !== undefined && (!record(source.inspection) || typeof source.inspection.commit_sha !== 'string')))
    return false;
  return v.example === undefined || typeof v.example === 'string';
}
export function validEntry(v: unknown): v is LearningEntry {
  if (!record(v) || !['id', 'title', 'revision', 'createdAt', 'updatedAt', 'notes', 'evidence'].every(k => typeof v[k] === 'string') || !['exploring', 'built', 'explained'].includes(String(v.status)) || !['foundation', 'discovery'].includes(String(v.kind)))
    return false;
  if (!Number.isFinite(Date.parse(String(v.createdAt))) || !Number.isFinite(Date.parse(String(v.updatedAt))))
    return false;
  const activity = v.activity, review = v.review;
  if (!validActivity(activity) || activity.id !== v.id || activity.title !== v.title || activity.revision !== v.revision || activity.kind !== v.kind)
    return false;
  if (!record(review) || typeof review.due !== 'string' || !Number.isFinite(Date.parse(review.due)) || typeof review.interval !== 'number' || typeof review.repetitions !== 'number')
    return false;
  if (v.versions !== undefined && (!Array.isArray(v.versions) || !v.versions.every(x => record(x) && typeof x.at === 'string' && validActivity(x.activity))))
    return false;
  return Array.isArray(v.recalls) && v.recalls.every(x => record(x) && typeof x.at === 'string' && typeof x.answer === 'string' && (x.revision === undefined || typeof x.revision === 'string') && ['again', 'good', 'easy'].includes(String(x.rating)));
}
export function migrateProgress(value: unknown): Progress {
  const base = emptyProgress();
  if (!record(value))
    return base;
  const result = { ...base, ...value, schemaVersion: 2 };
  for (const key of ['steps', 'lessons', 'notes', 'projects', 'draft'] as const) {
    const type = ['steps', 'lessons'].includes(key) ? 'boolean' : 'string';
    result[key] = record(value[key]) ? Object.fromEntries(Object.entries(value[key]).filter(([, v]) => typeof v === type)) as never : {} as never;
  }
  result.habits = record(value.habits) ? Object.fromEntries(Object.entries(value.habits).filter(([, day]) => record(day)).map(([key, day]) => [key, Object.fromEntries(Object.entries(day as Record<string, unknown>).filter(([, v]) => typeof v === 'boolean'))])) as Progress['habits'] : {};
  for (const key of ['saved', 'interests'] as const)
    result[key] = isStrings(value[key]) ? value[key] : [];
  result.briefingFocus = readFocus(value.briefingFocus);
  result.savedSources = {};
  if (record(value.savedSources)) {
    for (const [id, source] of Object.entries(value.savedSources)) {
      if (isSavedSource(source) && source.id === id && result.saved.includes(id)) result.savedSources[id] = compactItem(source);
    }
  }
  result.journal = record(value.journal) ? Object.fromEntries(Object.entries(value.journal).filter(([key, v]) => validEntry(v) && key === v.id)) as Record<string, LearningEntry> : {};
  if(value.village !== undefined) result.village=normalizeVillage(value.village);
  result.toolTrials=record(value.toolTrials)?Object.fromEntries(Object.entries(value.toolTrials).filter(([,v])=>validTrial(v))) as Progress['toolTrials']:{};
  result.codeRuns=record(value.codeRuns)?Object.fromEntries(Object.entries(value.codeRuns).filter(([,v])=>validRun(v))) as Progress['codeRuns']:{};
  result.practiceDays=isStrings(value.practiceDays)?value.practiceDays.filter(s=>/^\d{4}-\d{2}-\d{2}$/.test(s)):[];
  const last = value.lastActivity;
  if (!record(last) || !['kind', 'id', 'title'].every(k => typeof last[k] === 'string'))
    delete result.lastActivity;
  return result as Progress;
}
export function mergeProgress(current: Progress, patch: Partial<Progress>): Progress {
  const result = { ...current, ...patch }; for (const field of ['steps', 'lessons', 'notes', 'habits', 'projects', 'draft', 'journal', 'toolTrials', 'codeRuns'] as const)
    if (patch[field])
      result[field] = { ...current[field], ...patch[field] } as never; return result;
}
export function importProgress(raw: string, current: Progress): Progress {
  if (raw.length > 4000000)
    throw Error('Backup exceeds the 4 MB import limit.');
  const parsed: unknown = JSON.parse(raw);
  if (!record(parsed) || !Array.isArray(parsed.saved) || !record(parsed.steps) || !record(parsed.notes))
    throw Error('This is not a Little Orbit progress backup.');
  if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > 2)
    throw Error('This backup needs a newer version of Little Orbit.');
  if (record(parsed.journal) && Object.entries(parsed.journal).some(([key, value]) => !validEntry(value) || key !== value.id))
    throw Error('Backup has invalid learning entries. Nothing was imported.');
  const incoming = migrateProgress(parsed), merged = mergeProgress(current, incoming);
  for (const field of ['steps', 'lessons', 'notes', 'habits', 'projects', 'draft'] as const)
    merged[field] = { ...incoming[field], ...current[field] } as never;
  merged.saved = [...new Set([...current.saved, ...incoming.saved])];
  merged.savedSources = { ...incoming.savedSources, ...current.savedSources };
  merged.briefingFocus = current.briefingFocus ?? incoming.briefingFocus;
  merged.practiceDays=[...new Set([...(current.practiceDays||[]),...(incoming.practiceDays||[])])];
  merged.interests = [...new Set([...current.interests, ...incoming.interests])];
  if(incoming.village) {
    const a=normalizeVillage(current.village),b=incoming.village;
    merged.village={...b,...a,profile:current.village?a.profile:b.profile,purchases:[...new Set([...b.purchases,...a.purchases])],placements:{...b.placements,...a.placements},proofs:{...b.proofs,...a.proofs},reviews:{...b.reviews,...a.reviews},town:{...b.town,...a.town,level:Math.max(a.town.level,b.town.level),touched:a.town.touched||b.town.touched,receipts:{...b.town.receipts,...a.town.receipts},credits:{...b.town.credits,...a.town.credits},layout:{...b.town.layout,...a.town.layout},wardrobe:a.town.touched?a.town.wardrobe:b.town.wardrobe,cycle:a.town.touched?a.town.cycle:b.town.cycle}};
  }
  for(const [key,value] of Object.entries(current.codeRuns||{})){const other=incoming.codeRuns?.[key];if(!other||Date.parse(value.at)>=Date.parse(other.at))(merged.codeRuns||={})[key]=value;}
  for(const [key,value] of Object.entries(current.toolTrials||{})) {
    const other=incoming.toolTrials?.[key];
    if(!other||Date.parse(value.updatedAt)>=Date.parse(other.updatedAt)) (merged.toolTrials||={})[key]=value;
  }
  for (const [key, value] of Object.entries(current.journal)) {
    const other = incoming.journal[key];
    if (!other || Date.parse(value.updatedAt) > Date.parse(other.updatedAt))
      merged.journal[key] = value;
  }
  return merged;
}
