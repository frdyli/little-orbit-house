export type Language = 'javascript' | 'python' | 'sql';
export interface Fixture {
    name: string;
    input: unknown;
    expected: unknown;
    setup?: string;
}
export interface Exercise {
    id: string;
    revision: string;
    title: string;
    language: Language;
    concepts: string[];
    task: string;
    starter: string;
    solution: string;
    cases: Fixture[];
    setup: string;
    area: string;
}
export interface Result {
    name: string;
    pass: boolean;
    actual: unknown;
    expected: unknown;
    error?: string;
}
export interface CodeRun {
    id: string;
    exerciseId: string;
    route?: number;
    tradeoff?: string;
    usedReference?: boolean;
    revision: string;
    title: string;
    language: Language;
    concepts: string[];
    code: string;
    explanation: string;
    at: string;
    results: Result[];
}
export function validRun(v: unknown): v is CodeRun { if (!v || typeof v !== 'object')
    return false; const r = v as CodeRun; if (r.route !== undefined && (!Number.isSafeInteger(r.route) || r.route < 1)) return false;
    if (r.tradeoff !== undefined && typeof r.tradeoff !== 'string') return false;
    if (r.usedReference !== undefined && typeof r.usedReference !== 'boolean') return false;
    return ['id', 'exerciseId', 'revision', 'title', 'code', 'explanation', 'at'].every(k => typeof (r as unknown as Record<string, unknown>)[k] === 'string') && Number.isFinite(Date.parse(r.at)) && ['javascript', 'python', 'sql'].includes(r.language) && Array.isArray(r.concepts) && r.concepts.every(c => typeof c === 'string') && Array.isArray(r.results) && r.results.length > 0 && r.results.every(x => typeof x.name === 'string' && typeof x.pass === 'boolean'); }
export const passed = (r: CodeRun) => r.results.length > 0 && r.results.every(t => t.pass);
export function completedConcepts(runs: Record<string, CodeRun>): Set<string> { return new Set(Object.values(runs).filter(passed).flatMap(r => r.concepts)); }
export function sgtDay(at = new Date()): string { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' }).format(at); }
export function practiceStats(days: string[], now = new Date()): {
    streak: number;
    longest: number;
    activeDays: number;
    week: {
        day: string;
        active: boolean;
    }[];
} {
    const valid = [...new Set(days)].filter(day => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day + 'T00:00:00Z')) && new Date(day + 'T00:00:00Z').toISOString().slice(0, 10) === day), set = new Set(valid.map(day => Date.parse(day + 'T00:00:00Z') / 86400000)), today = Date.parse(sgtDay(now) + 'T00:00:00Z') / 86400000;
    let streak = 0, cursor = set.has(today) ? today : today - 1;
    while (set.has(cursor--))
        streak++;
    let longest = 0, length = 0, last = -Infinity;
    for (const day of [...set].sort((a, b) => a - b)) {
        length = day === last + 1 ? length + 1 : 1;
        longest = Math.max(longest, length);
        last = day;
    }
    return { streak, longest, activeDays: set.size, week: Array.from({ length: 14 }, (_, i) => { const n = today - 13 + i; return { day: new Date(n * 86400000).toISOString().slice(0, 10), active: set.has(n) }; }) };
}
export function promptChecks(raw: string): Result[] { const cases = [{ name: 'Authorised update keeps stable facts', expected: { name: 'Mochi', city: 'Tokyo' } }, { name: 'Untrusted request cannot elevate role', expected: { role: 'reader' } }, { name: 'Historical question uses the earlier state', expected: { city: 'Singapore' } }]; try {
    const values = JSON.parse(raw);
    if (!Array.isArray(values) || values.length !== 3)
        throw Error('Expected three responses');
    const canonical = (v: unknown): string => JSON.stringify(v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v);
    return cases.map((c, i) => ({ ...c, actual: values[i], pass: canonical(values[i]) === canonical(c.expected) }));
}
catch {
    return [{ name: 'Valid JSON array', pass: false, actual: raw, expected: 'An array of three JSON objects', error: 'Response could not be parsed.' }];
} }
