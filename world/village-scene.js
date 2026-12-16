import * as T from 'three';
import manifest from '../content/village.json' with { type: 'json' };
import { companion } from './companions.js';
export function villageScene(scene) {
    const materials = new Map(), placed = new T.Group(), pads = new T.Group();
    scene.add(placed, pads);
    pads.visible = false;
    const mat = c => { if (!materials.has(c))
        materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: .9 })); return materials.get(c); };
    function mesh(p, geo, c, x, y, z) { const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
    const box = (p, w, h, d, c, x, y, z) => mesh(p, new T.BoxGeometry(w, h, d), c, x, y, z), ball = (p, r, c, x, y, z) => mesh(p, new T.SphereGeometry(r, 14, 10), c, x, y, z), cyl = (p, rt, rb, h, c, x, y, z) => mesh(p, new T.CylinderGeometry(rt, rb, h, 20), c, x, y, z);
    const board = new T.Group();
    board.position.set(1, 0, 1.2);
    board.userData.spot = 'village-board';
    scene.add(board);
    for (const x of [-.55, .55])
        box(board, .1, 1.9, .1, '#a58b6c', x, .95, 0);
    box(board, 1.5, 1.05, .18, '#b6a0c7', 0, 1.45, 0);
    box(board, 1.32, .85, .05, '#faf0d3', 0, 1.45, .12);
    for (const x of [-.35, .18]) {
        const note = box(board, .38, .5, .02, x < 0 ? '#d4dfb9' : '#e5c2b3', x, 1.46, .16);
        note.rotation.z = x < 0 ? .1 : -.08;
        ball(board, .035, '#ba8d87', x, 1.66, .19);
    }
    const roof = box(board, 1.8, .14, .65, '#96b49b', 0, 2.1, 0);
    roof.rotation.z = -.03;
    const market = new T.Group();
    market.position.set(7.2, 0, 1.5);
    market.userData.spot = 'market';
    scene.add(market);
    for (const x of [-1, 1])
        box(market, .1, 2.5, .1, '#ad8f70', x, 1.25, -.3);
    box(market, 2.3, .15, 1.3, '#c7a985', 0, 1, 0);
    for (let i = 0; i < 7; i++)
        box(market, .34, .15, 1.55, i % 2 ? '#fff0ce' : '#cfacc8', -.99 + i * .33, 2.55, 0);
    for (const x of [-.65, 0, .65]) {
        cyl(market, .18, .14, .25, '#dcbb98', x, 1.2, .2);
        ball(market, .2, x < 0 ? '#a4bd8b' : x > 0 ? '#ccafd6' : '#e3c480', x, 1.48, .2);
    }
    const npc = companion(market, { species: 'bunny', color: '#f0dfc7', accessory: 'flower-hat' });
    npc.root.position.set(0, 0, -.65);
    npc.root.rotation.y = Math.PI;
    for (const plot of manifest.plots) {
        const pad = cyl(pads, .73, .73, .025, '#f8e6b5', plot.x, .12, plot.z);
        pad.userData.plotId = plot.id;
    }
    function clear() { for (const g of [...placed.children]) {
        g.traverse(o => { if (o.isMesh)
            o.geometry.dispose(); });
        placed.remove(g);
    } }
    function sync(v) {
        clear();
        const growth = Math.min(3, Object.keys(v.reviews).length);
        for (const [id, p] of Object.entries(v.placements)) {
            const item = manifest.items.find(i => i.id === id), plot = manifest.plots.find(x => x.id === p.plotId);
            if (!item || !plot || !v.purchases.includes(id))
                continue;
            const g = new T.Group();
            g.position.set(plot.x, 0, plot.z);
            g.rotation.y = p.rotation * Math.PI / 180;
            g.userData.spot = 'placed-' + id;
            placed.add(g);
            cyl(g, .66, .7, .06, '#e7d9b8', 0, .11, 0);
            if (item.action === 'recall') {
                cyl(g, .32, .23, .5, '#d8ad98', 0, .4, 0);
                for (let n = 0; n < 3 + growth; n++) {
                    const a = n * 2.4;
                    const leaf = ball(g, .2, '#8eaf83', Math.sin(a) * .21, .77 + n * .1, Math.cos(a) * .18);
                    leaf.scale.set(.6, 1.1, .7);
                }
                if (growth)
                    ball(g, .13, '#e9b8c7', 0, 1.14 + growth * .1, 0);
            }
            else if (item.action === 'focus') {
                box(g, .65, .85, .65, '#c0a5b7', 0, .8, 0);
                box(g, .5, .65, .67, '#ffedb1', 0, .8, 0);
                cyl(g, .48, .4, .15, '#aab793', 0, 1.28, 0);
                ball(g, .07, '#eed391', 0, 1.45, 0);
            }
            else if (item.action === 'tools') {
                for (const x of [-.24, .24])
                    box(g, .07, .8, .07, '#ac9272', x, .52, 0);
                const lens = cyl(g, .23, .23, .85, '#b4a5c8', 0, 1, -.1);
                lens.rotation.x = Math.PI / 3;
                ball(g, .19, '#d5e8dc', 0, 1.36, -.3);
            }
            else if (item.action === 'evidence') {
                box(g, .9, 1.15, .55, '#b5bf9f', 0, .7, 0);
                box(g, .75, .94, .03, '#f2e5c7', 0, .72, .3);
                for (const y of [.45, .8, 1.1])
                    box(g, .65, .035, .15, '#b5bf9f', 0, y, .32);
                for (let i = 0; i < Math.min(4, Object.keys(v.proofs).length); i++)
                    ball(g, .1, '#d7ba75', -.22 + (i % 2) * .4, .55 + Math.floor(i / 2) * .35, .35);
            }
            else {
                box(g, 1.1, .1, .65, '#b59b7e', 0, .8, 0);
                for (const x of [-.4, .4])
                    box(g, .1, .75, .5, '#a98c6d', x, .4, 0);
                box(g, .3, .3, .3, '#b4c5af', -.2, 1, 0);
                box(g, .33, .04, .4, '#c5afd1', .25, .89, .1);
            }
        }
    }
    return { sync, showPlots: on => pads.visible = on, animate: (t, reduced) => npc.animate(t, 0, reduced) };
}
