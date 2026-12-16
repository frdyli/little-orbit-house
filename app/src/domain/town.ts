import content from '../../../content/town.json' with { type: 'json' };
export const townContent = content;
export interface TownState {
    touched: boolean;
    level: number;
    receipts: Record<string, {
        sku: string;
        price: number;
        at: string;
    }>;
    credits: Record<string, number>;
    layout: Record<string, {
        x: number;
        z: number;
        rotation: number;
        surface: string;
        support?: string;
    }>;
    wardrobe: Record<string, string>;
    cycle: string;
}
export const emptyTown = (): TownState => ({ touched: false, level: 0, receipts: { 'starter-desk': { sku: 'desk', price: 0, at: '2026-12-16T00:00:00Z' }, 'starter-sofa': { sku: 'sofa', price: 0, at: '2026-12-16T00:00:00Z' }, 'starter-frame': { sku: 'frame', price: 0, at: '2026-12-16T00:00:00Z' } }, credits: {}, layout: { 'starter-desk': { x: 1, z: 0, rotation: 0, surface: 'floor' }, 'starter-sofa': { x: 3, z: 2, rotation: 0, surface: 'floor' }, 'starter-frame': { x: 4, z: 0, rotation: 0, surface: 'wall' } }, wardrobe: { top: '', hat: '', bag: '' }, cycle: 'auto' });
const rec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function normalizeTown(raw: unknown): TownState {
    const t = emptyTown();
    if (!rec(raw))
        return t;
    t.touched = raw.touched === true;
    if ([0, 1, 2].includes(Number(raw.level)))
        t.level = Number(raw.level);
    if (['auto', 'day', 'evening', 'night'].includes(String(raw.cycle)))
        t.cycle = String(raw.cycle);
    if (rec(raw.receipts))
        for (const [id, r] of Object.entries(raw.receipts))
            if (rec(r) && typeof r.sku === 'string' && typeof r.price === 'number' && r.price >= 0 && r.price <= 100 && typeof r.at === 'string' && Number.isFinite(Date.parse(r.at)))
                t.receipts[id] = { sku: r.sku, price: r.price, at: r.at };
    if (rec(raw.credits))
        for (const [id, n] of Object.entries(raw.credits))
            if (n === 6)
                t.credits[id] = 6;
    if (rec(raw.wardrobe))
        for (const slot of ['top', 'hat', 'bag']) {
            const sku = raw.wardrobe[slot];
            if (typeof sku === 'string' && content.items.some(i => i.id === sku && i.kind === 'outfit' && i.slot === slot) && Object.values(t.receipts).some(r => r.sku === sku))
                t.wardrobe[slot] = sku;
        }
    if (rec(raw.layout)) {
        t.layout = {};
    }
    if (rec(raw.layout))
        for (const surface of ['floor', 'wall', 'table'])
            for (const [id, p] of Object.entries(raw.layout))
                if (t.receipts[id] && rec(p) && p.surface === surface) {
                    try {
                        const next = putFurniture(t, id, Number(p.x), Number(p.z), Number(p.rotation), typeof p.support === 'string' ? p.support : undefined);
                        t.layout = next.layout;
                    }
                    catch { /* Ignore invalid layout records while preserving owned items. */ }
                }
    return t;
}
export function townSpent(t: TownState): number { return Object.values(t.receipts).reduce((n, r) => n + r.price, 0); }
export function buyTown(t: TownState, sku: string, funds: number, id = crypto.randomUUID(), at = new Date().toISOString()): TownState {
    const item = content.items.find(i => i.id === sku);
    if (!item)
        throw Error('Unknown item.');
    if (item.price > funds)
        throw Error('A first passed coding exercise earns 6 seeds.');
    if (item.kind === 'outfit' && Object.values(t.receipts).some(r => r.sku === sku))
        return t;
    return { ...t, touched: true, receipts: { ...t.receipts, [id]: { sku, price: item.price, at } } };
}
export function upgradeHome(t: TownState, funds: number, at = new Date().toISOString()): TownState {
    if (t.level >= 2)
        throw Error('Your home has all three rooms.');
    const level = t.level + 1, price = level === 1 ? 12 : 20;
    if (funds < price)
        throw Error(`This house upgrade costs ${price} seeds.`);
    return { ...t, touched: true, level, receipts: { ...t.receipts, ['home-upgrade-' + level]: { sku: 'home-upgrade-' + level, price, at } } };
}
export function putFurniture(t: TownState, id: string, x: number, z: number, rotation: number, support?: string): TownState {
    const item = content.items.find(i => i.id === t.receipts[id]?.sku);
    if (!item || item.kind !== 'furniture' || !Number.isInteger(x) || !Number.isInteger(z) || ![0, 90, 180, 270].includes(rotation))
        throw Error('Choose an owned furniture piece and a grid cell.');
    const surface = item.surface || 'floor', columns = 6 + t.level * 3;
    if (x < 0 || x >= columns || z < 0 || z >= 5)
        throw Error('That cell needs a larger house.');
    const w = rotation % 180 ? item.d || 1 : item.w || 1, d = rotation % 180 ? item.w || 1 : item.d || 1;
    if (x + w > columns || z + d > 5)
        throw Error('The furniture extends outside this room.');
    for (const boundary of [6, 9].slice(0, t.level))
        if (surface === 'floor' && z < 3 && x < boundary && x + w > boundary)
            throw Error('That piece crosses a room partition. Use the front hallway row or keep it in one room.');
    if (surface === 'wall' && z !== 0)
        throw Error('Wall pieces belong on the back wall row.');
    if (surface === 'table') {
        const base = t.layout[support || ''], baseItem = content.items.find(i => i.id === t.receipts[support || '']?.sku);
        const baseWidth = base && baseItem ? (base.rotation % 180 ? baseItem.d || 1 : baseItem.w || 1) : 0;
        const baseDepth = base && baseItem ? (base.rotation % 180 ? baseItem.w || 1 : baseItem.d || 1) : 0;
        if (!base || !baseItem || !['desk', 'shelf'].includes(baseItem.id) || x < base.x || x + w > base.x + baseWidth || z < base.z || z + d > base.z + baseDepth)
            throw Error('Choose a desk or cabinet as the support for this item.');
    }
    for (const [other, p] of Object.entries(t.layout)) {
        if (other === id || p.surface !== surface)
            continue;
        const o = content.items.find(i => i.id === t.receipts[other]?.sku);
        if (!o)
            continue;
        const ow = p.rotation % 180 ? o.d || 1 : o.w || 1, od = p.rotation % 180 ? o.w || 1 : o.d || 1;
        if (x < p.x + ow && x + w > p.x && z < p.z + od && z + d > p.z)
            throw Error('That space is occupied.');
    }
    const next = { ...t.layout, [id]: { x, z, rotation, surface, ...(support ? { support } : {}) } };
    for (const [key, p] of Object.entries(next))
        if (p.support === id)
            delete next[key];
    return { ...t, touched: true, layout: next };
}
export function removeFurniture(t: TownState, id: string): TownState {
    const layout = { ...t.layout };
    delete layout[id];
    for (const [key, p] of Object.entries(layout))
        if (p.support === id)
            delete layout[key];
    return { ...t, touched: true, layout };
}
