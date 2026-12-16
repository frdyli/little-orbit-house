import type { Activity, LearningEntry } from './learning';
import {emptyTown,normalizeTown,townSpent} from './town.ts';
import type {TownState} from './town';
export interface Question {
    question: string;
    options: string[];
    answer: string;
    explanation?: string;
}
export interface Contract {
    id: string;
    revision: string;
    engine: string;
    icon: string;
    title: string;
    guide: string;
    minutes: number;
    skill: string;
    story: string;
    prediction: Question;
    transfer: Question;
    reflection: string;
    limit: string;
    concepts: string[];
    controls: {
        key: string;
        label: string;
        options: {
            value: string;
            label: string;
        }[];
    }[];
    defaults: Record<string, string>;
    sources: {
        label: string;
        url: string;
    }[];
}
export interface VillageItem {
    id: string;
    title: string;
    icon: string;
    price: number;
    action: string;
    description: string;
}
export interface Plot {
    id: string;
    label: string;
    x: number;
    z: number;
}
export interface VillageContent {
    schema_version: number;
    contracts: Contract[];
    items: VillageItem[];
    plots: Plot[];
}
export interface Check {
    name: string;
    pass: boolean;
    actual: string;
    expected: string;
}
export interface Proof {
    reward: 12;
    contractId: string;
    revision: string;
    at: string;
    prediction: string;
    config: Record<string, string>;
    transfer: string;
    explanation: string;
}
export interface VillageState {
    town: TownState;
    version: 1;
    profile: {
        species: string;
        coat: string;
        name: string;
        accessory: string;
    };
    proofs: Record<string, Proof>;
    purchases: string[];
    placements: Record<string, {
        plotId: string;
        rotation: number;
    }>;
    reviews: Record<string, {
        at: string;
        answer: string;
    }>;
}
export const proofKey = (c: Contract) => `${c.id}@${c.revision}`;
export const coats: Record<string, string> = { oat: '#cfb08d', cream: '#f4dfc6', peach: '#e7b8aa', lavender: '#c7b6df', mint: '#b4d2b8' };
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown): v is Record<string, string> => record(v) && Object.values(v).every(x => typeof x === 'string');
export const emptyVillage = (): VillageState => ({ town:emptyTown(), version: 1, profile: { species: 'capybara', coat: 'oat', name: 'Mochi', accessory: '' }, proofs: {}, purchases: [], placements: {}, reviews: {} });
export function normalizeVillage(raw: unknown): VillageState {
    const v = emptyVillage();
    if(raw && typeof raw==='object')v.town=normalizeTown((raw as Record<string,unknown>).town);
    if (!record(raw))
        return v;
    if (record(raw.profile)) {
        if (['capybara', 'bunny', 'cat'].includes(String(raw.profile.species)))
            v.profile.species = String(raw.profile.species);
        if (Object.hasOwn(coats, String(raw.profile.coat)))
            v.profile.coat = String(raw.profile.coat);
        if (typeof raw.profile.name === 'string')
            v.profile.name = raw.profile.name.slice(0, 24);
        if (['', 'flower-hat', 'round-glasses'].includes(String(raw.profile.accessory)))
            v.profile.accessory = String(raw.profile.accessory);
    }
    if (Array.isArray(raw.purchases))
        v.purchases = [...new Set(raw.purchases.filter((x): x is string => typeof x === 'string'))];
    if (record(raw.proofs))
        for (const [key, p] of Object.entries(raw.proofs)) {
            if (record(p) && p.reward === 12 && ['contractId', 'revision', 'at', 'prediction', 'transfer', 'explanation'].every(k => typeof p[k] === 'string') && Number.isFinite(Date.parse(String(p.at))) && strings(p.config) && key === `${p.contractId}@${p.revision}`)
                v.proofs[key] = p as unknown as Proof;
        }
    if (record(raw.placements))
        for (const [id, p] of Object.entries(raw.placements))
            if (v.purchases.includes(id) && record(p) && typeof p.plotId === 'string' && [0, 90, 180, 270].includes(Number(p.rotation)))
                v.placements[id] = { plotId: p.plotId, rotation: Number(p.rotation) };
    if (record(raw.reviews))
        for (const [key, r] of Object.entries(raw.reviews))
            if (record(r) && typeof r.at === 'string' && Number.isFinite(Date.parse(r.at)) && typeof r.answer === 'string')
                v.reviews[key] = { at: r.at, answer: r.answer };
    if (!v.purchases.includes(v.profile.accessory))
        v.profile.accessory = '';
    return v;
}
const check = (name: string, actual: unknown, expected: unknown): Check => ({ name, actual: String(actual), expected: String(expected), pass: actual === expected });
/** Bounded deterministic models, not user code execution or real service verification. */
export function runContract(c: Contract, config: Record<string, string>, variant = 0): Check[] {
    if (c.engine === 'idempotency') {
        const fixtures = variant ? [{ orders: ['new-8', 'new-8', 'new-9'], race: true }, { orders: ['new-1', 'new-2', 'new-2', 'new-2'], race: false }] : [{ orders: ['o1', 'o1', 'o2'], race: false }, { orders: ['o1', 'o1'], race: true }, { orders: ['o1', 'o2'], race: false }];
        return fixtures.map((f, i) => {
            // Separate workers observe the same empty ledger in the race fixture.
            const seen = new Set<string>();
            let delivered = 0;
            f.orders.forEach((id, j) => { const key = config.key === 'order' ? id : `attempt-${j}`; if (!seen.has(key) || (f.race && config.write !== 'atomic')) {
                delivered++;
                seen.add(key);
            } });
            return check(`${f.race ? 'Concurrent' : 'Sequential'} deliveries · fixture ${i + 1}`, delivered, new Set(f.orders).size);
        });
    }
    if (c.engine === 'containers') {
        const volume = new Map<string, string>(), oldLayer = new Map<string, string>();
        const path = config.storage === 'volume' ? volume : oldLayer;
        path.set('plants', variant ? 'basil,thyme' : 'strawberry');
        const replacementLayer = new Map<string, string>();
        const after = config.storage === 'volume' ? volume : replacementLayer;
        return [check('Data survives container replacement', after.get('plants') || 'missing', variant ? 'basil,thyme' : 'strawberry'), check('Host 3000 reaches listening server', config.port === '8080' ? 'HTTP 200' : 'connection refused', 'HTTP 200'), check('A second replacement keeps the same data', config.storage === 'volume' ? volume.size : 0, 1)];
    }
    if (c.engine === 'agents') {
        const receiver = new Set<string>();
        let tickets = 0;
        const calls = variant ? 4 : 2;
        for (let retry = 0; retry < calls; retry++) {
            const key = config.operation === 'stable' ? 'task-1' : `retry-${retry}`;
            if (!receiver.has(key)) {
                receiver.add(key);
                tickets++;
            }
        }
        return [check(`Crash then ${calls - 1} replay(s): created tickets`, tickets, 1), check('Untrusted delete request is rejected', config.authority === 'allowlist' ? 'rejected' : 'executed', 'rejected'), check('A different authorized task is accepted', receiver.has('task-2') ? 0 : 1, 1)];
    }
    if (c.engine === 'analytics') {
        const orders = variant ? [{ id: 1, amount: 12, customer: 'a', tags: 2 }, { id: 2, amount: 12, customer: 'b', tags: 3 }] : [{ id: 1, amount: 12, customer: 'a', tags: 3 }, { id: 2, amount: 8, customer: 'a', tags: 1 }];
        const revenue = orders.reduce((n, o) => n + o.amount * (config.grain === 'orders' ? 1 : o.tags), 0);
        return [check('Revenue stays at order grain', revenue, orders.reduce((n, o) => n + o.amount, 0)), check('Customer count stays at customer grain', config.count === 'distinct' ? new Set(orders.map(o => o.customer)).size : orders.length, new Set(orders.map(o => o.customer)).size), check('Equal amounts still represent distinct orders', config.grain === 'orders' ? 2 : orders.reduce((n, o) => n + o.tags, 0), 2)];
    }
    throw Error('Unknown challenge engine. This content needs a supported simulator.');
}
export function proofValid(c: Contract, p: Proof): boolean { return p.contractId === c.id && p.revision === c.revision && c.prediction.options.includes(p.prediction) && p.transfer === c.transfer.answer && p.explanation.trim().length >= 40 && c.controls.every(x => x.options.some(o => o.value === p.config[x.key])) && runContract(c, p.config).every(t => t.pass) && runContract(c, p.config, 1).every(t => t.pass); }
export function balance(v: VillageState, content: VillageContent): number {
    // Award records are immutable local credits: future content revisions do not erase earned furniture.
    const earned = Object.values(v.proofs).filter(p => p.reward === 12).length * 12;
    return Math.max(0, 24 + earned + Object.values(v.town.credits).reduce((n,x)=>n+x,0) - townSpent(v.town) - content.items.filter(i => v.purchases.includes(i.id)).reduce((n, i) => n + i.price, 0));
}
export function claim(v: VillageState, c: Contract, p: Omit<Proof, 'contractId' | 'revision' | 'at' | 'reward'>, at = new Date().toISOString()): VillageState {
    const proof = { ...p, config: { ...p.config }, contractId: c.id, revision: c.revision, at, reward: 12 as const };
    if (!proofValid(c, proof))
        throw Error('Predict, pass both fixture sets, answer the transfer question and write at least 40 characters of explanation.');
    if (v.proofs[proofKey(c)])
        return v;
    return { ...v, proofs: { ...v.proofs, [proofKey(c)]: proof } };
}
export function purchase(v: VillageState, id: string, content: VillageContent): VillageState {
    const item = content.items.find(i => i.id === id);
    if (!item)
        throw Error('This item is not in the catalogue.');
    if (v.purchases.includes(id))
        return v;
    if (balance(v, content) < item.price)
        throw Error('A checked repair earns 12 seeds. All learning remains available for free.');
    return { ...v, purchases: [...v.purchases, id] };
}
export function place(v: VillageState, id: string, plotId: string, rotation: number, content: VillageContent): VillageState {
    const item = content.items.find(i => i.id === id), plot = content.plots.find(p => p.id === plotId);
    if (!item || item.action === 'accessory' || !v.purchases.includes(id) || !plot || ![0, 90, 180, 270].includes(rotation))
        throw Error('Choose an owned station, a garden plot and a quarter turn.');
    if (Object.entries(v.placements).some(([key, p]) => key !== id && p.plotId === plotId))
        throw Error('That garden plot is occupied. Move or remove its station first.');
    return { ...v, placements: { ...v.placements, [id]: { plotId, rotation } } };
}
export function dueReview(v: VillageState, c: Contract): {
    due: string;
    step: number;
} | null {
    const p = v.proofs[proofKey(c)];
    if (!p || !proofValid(c, p))
        return null;
    let last = p.at, step = 0;
    while (v.reviews[`${proofKey(c)}:${step}`]) {
        last = v.reviews[`${proofKey(c)}:${step}`].at;
        step++;
    }
    const days = [1, 3, 7, 14, 30][Math.min(step, 4)];
    return { due: new Date(Date.parse(last) + days * 86400000).toISOString(), step };
}
export function recall(v: VillageState, c: Contract, answer: string, at = new Date().toISOString()): VillageState {
    const review = dueReview(v, c);
    if (!review || Date.parse(review.due) > Date.parse(at))
        throw Error('This review is not due yet. You can still practise for free.');
    if (answer !== c.transfer.answer)
        throw Error('Try again. Think about the entity and the boundary that must stay stable.');
    return { ...v, reviews: { ...v.reviews, [`${proofKey(c)}:${review.step}`]: { at, answer } } };
}
export function proofEntry(c: Contract, p: Proof, previous?: LearningEntry): LearningEntry {
    const activity: Activity = { id: `village:${c.id}`, title: c.title, revision: c.revision, kind: 'foundation', summary: c.story, build: c.reflection, recall: c.transfer.question, checks: ['Pass deterministic fixtures', 'Explain the failure boundary', 'Try a delayed transfer check'], sources: c.sources, recipe: { kind: 'flow', steps: [{ label: 'Predict', detail: c.prediction.question }, { label: 'Repair', detail: c.skill }, { label: 'Test', detail: c.limit }, { label: 'Explain', detail: c.reflection }] }, concepts: c.concepts, provenance: 'Village scenario: deterministic fixtures checked locally. Explanation is self-authored, not automatically graded; no real infrastructure was deployed.' };
    const checks = [...runContract(c, p.config), ...runContract(c, p.config, 1)];
    const evidence = `Configuration: ${JSON.stringify(p.config)}\n${checks.map(t => `${t.pass ? 'PASS' : 'FAIL'} ${t.name}: ${t.actual} (expected ${t.expected})`).join('\n')}\nSimulation scope: ${c.limit}`;
    return { id: activity.id, title: c.title, revision: c.revision, kind: 'foundation', createdAt: previous?.createdAt || p.at, updatedAt: p.at, status: 'built', notes: previous ? `${previous.notes}\n\nRevision ${c.revision}: ${p.explanation}` : p.explanation, evidence: previous ? `${previous.evidence}\n\nRevision ${c.revision}\n${evidence}` : evidence, activity, review: { due: new Date(Date.parse(p.at) + 86400000).toISOString(), interval: 1, repetitions: 0 }, recalls: previous?.recalls || [], versions: previous ? [...(previous.versions || []), {at:p.at,activity:previous.activity}] : [] };
}
