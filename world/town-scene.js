import * as T from 'three';
import town from '../content/town.json' with { type: 'json' };
import garden from '../content/village.json' with { type: 'json' };
import { companion } from './companions.js';
import { pathTo, walkable, SPOTS, setHomeLayout } from './model.js';
export function createScene(canvas) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    // CSS owns layout. Resize only the drawing buffer, since a slow GPU can
    // delay the resize event after the mobile viewport has already changed.
    const width = canvas.clientWidth || innerWidth;
    const height = canvas.clientHeight || innerHeight;
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const scene = new T.Scene();
    scene.background = new T.Color('#dde8dc');
    scene.fog = new T.Fog('#dde8dc', 34, 85);
    const camera = new T.PerspectiveCamera(43, width / height, .1, 140);
    camera.position.set(-5, 18, 24);
    const hemi = new T.HemisphereLight('#fff6df', '#8da490', 2.6), sun = new T.DirectionalLight('#fff0d5', 3);
    sun.position.set(-14, 25, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 80 });
    sun.shadow.normalBias = .07;
    scene.add(hemi, sun);
    const mats = new Map(), geo = new Map(), trees = [], windows = [], labels = [], lamps = [], npcs = [];
    const mat = c => { if (!mats.has(c))
        mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: .9 })); return mats.get(c); };
    const shape = (key, create) => { if (!geo.has(key))
        geo.set(key, create()); return geo.get(key); };
    function mesh(p, g, c, x, y, z) { const o = new T.Mesh(g, mat(c)); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
    const box = (p, w, h, d, c, x, y, z) => mesh(p, shape(`b${w},${h},${d}`, () => new T.BoxGeometry(w, h, d)), c, x, y, z), ball = (p, r, c, x, y, z) => mesh(p, shape('s' + r, () => new T.SphereGeometry(r, 12, 8)), c, x, y, z), cyl = (p, rt, rb, h, c, x, y, z) => mesh(p, shape(`c${rt},${rb},${h}`, () => new T.CylinderGeometry(rt, rb, h, 16)), c, x, y, z);
    function group(x = 0, z = 0, parent = scene) { const g = new T.Group(); g.position.set(x, 0, z); parent.add(g); return g; }
    function label(text, x, y, z, width = 4) { const c = document.createElement('canvas'); c.width = 640; c.height = 110; const ctx = c.getContext('2d'); ctx.fillStyle = '#fff9e8'; ctx.beginPath(); ctx.roundRect(8, 8, 624, 94, 30); ctx.fill(); ctx.fillStyle = '#46614b'; ctx.textAlign = 'center'; ctx.font = '500 35px system-ui'; ctx.fillText(text, 320, 66, 590); const texture = new T.CanvasTexture(c); texture.colorSpace = T.SRGBColorSpace; const m = new T.SpriteMaterial({ map: texture, depthWrite: false, toneMapped: false }), s = new T.Sprite(m); s.position.set(x, y, z); s.scale.set(width, .68, 1); scene.add(s); labels.push(s); return s; }
    // A continuous town has streets, sidewalks and crossings instead of disconnected platforms.
    box(scene, 68, .5, 58, '#b6cba2', 0, -.28, 0);
    box(scene, 66, .035, 56, '#d3dfb5', 0, .01, 0);
    for (const z of [-12, 6, 23]) {
        box(scene, 66, .055, 5, '#c5c5b6', 0, .06, z);
        for (const side of [-1, 1])
            box(scene, 66, .07, .8, '#e9dfc6', 0, .08, z + side * 2.9);
    }
    for (const x of [-5, 9]) {
        box(scene, 5, .06, 54, '#c5c5b6', x, .07, 0);
        for (const side of [-1, 1])
            box(scene, .8, .07, 54, '#e9dfc6', x + side * 2.9, .09, 0);
    }
    for (const x of [-5, 9])
        for (const z of [-12, 6, 23])
            for (let i = 0; i < 5; i++)
                box(scene, .32, .018, 3.3, '#f7eed6', x - 1.45 + i * .72, .115, z);
    function tree(x, z, s = 1) { const g = group(x, z); g.scale.setScalar(s); cyl(g, .15, .23, 1.7, '#a88c6b', 0, .85, 0); for (const [dx, y, dz, r] of [[0, 2.3, 0, 1], [-.5, 2.1, .15, .7], [.5, 2.35, .1, .7]])
        ball(g, r, '#9db88a', dx, y, dz); g.traverse(o => { if (o.isMesh) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.userData.occlusionRoot = g;
    } }); trees.push(g); }
    for (const [x, z] of [[-30, -22], [-30, -12], [-30, 0], [-30, 14], [-27, 24], [28, -24], [29, -9], [30, 5], [29, 23], [-11, 26], [3, 27], [17, 26], [4, 16], [-1, 18], [3, 11]])
        tree(x, z, 1 + (Math.abs(x) % 3) * .14);
    // Facades have a recognisable purpose, signs, doors, individual panes and striped awnings.
    for (const b of town.buildings.filter(b => b.id !== 'home')) {
        const g = group(b.x, b.z);
        g.userData.spot = b.id === 'textbooks' ? 'textbooks' : b.id;
        const height = b.id === 'office' ? 6.7 : 3.6;
        box(g, b.w, height, b.d, b.color, 0, height / 2 + .1, 0);
        box(g, b.w + .5, .2, b.d + .5, '#ede6d0', 0, height + .2, 0);
        box(g, b.w, .2, .15, '#a88e74', 0, .25, b.d / 2 + .1);
        box(g, 1.25, 2.3, .14, '#9b866e', 0, 1.3, b.d / 2 + .12);
        box(g, .9, 1.7, .08, '#c8ddd2', 0, 1.42, b.d / 2 + .22);
        ball(g, .06, '#e4c88b', .38, 1.2, b.d / 2 + .29);
        for (const side of [-1, 1])
            for (const y of (b.id === 'office' ? [1.65, 4.55] : [1.8])) {
                box(g, 2, 1.7, .14, '#f6efd8', side * (b.w / 2 - 2), y, b.d / 2 + .1);
                const w = box(g, 1.75, 1.4, .16, '#aac9c1', side * (b.w / 2 - 2), y, b.d / 2 + .2);
                windows.push(w);
                box(g, .06, 1.5, .18, '#f6efd8', side * (b.w / 2 - 2), y, b.d / 2 + .3);
            }
        if (b.id !== 'office')
            for (let i = 0; i < Math.ceil(b.w / .7); i++)
                box(g, .68, .15, 1.3, i % 2 ? '#f3e8ca' : b.color, -b.w / 2 + .35 + i * .7, 2.9, b.d / 2 + .4);
        if (b.id === 'textbooks') {
            for (let i = 0; i < 3; i++) {
                const cover = box(g, .5, 2 + i * .35, 1.2, ['#a6bb94', '#c5a6c7', '#e1c48d'][i], -b.w / 2 + 1.1 + i * .55, 1.1 + i * .18, b.d / 2 + .5);
                cover.rotation.z = (i - 1) * .09;
                box(g, .35, .08, 1.24, '#f8edce', -b.w / 2 + 1.1 + i * .55, 1.25, b.d / 2 + .51);
            }
        }
        if (b.id === 'school') {
            const clock = cyl(g, .65, .65, .13, '#fbefd0', 0, height - .2, b.d / 2 + .2);
            clock.rotation.x = Math.PI / 2;
            box(g, .05, .4, .04, '#738363', 0, height - .05, b.d / 2 + .3);
            box(g, .3, .05, .04, '#738363', .14, height - .2, b.d / 2 + .3);
        }
        if (b.id === 'office') {
            for (const y of [1.5, 4.5])
                for (const x of [-3.4, 3.4]) {
                    box(g, 2, 1.9, .1, '#91b2bc', x, y, b.d / 2 + .32);
                    for (const dx of [-.5, .5])
                        box(g, .04, 1.95, .14, '#dce5dd', x + dx, y, b.d / 2 + .4);
                }
        }
        if (b.id === 'cafe') {
            cyl(g, .7, .55, .9, '#eee0ba', 0, height + .6, 0);
            cyl(g, .59, .59, .04, '#936b50', 0, height + 1.06, 0);
            const handle = mesh(g, new T.TorusGeometry(.34, .08, 7, 16), '#eee0ba', .68, height + .65, 0);
            handle.rotation.y = Math.PI / 2;
        }
        if (b.id === 'research') {
            const emblem = mesh(g, new T.TorusGeometry(.75, .09, 7, 22), '#f5e4bd', 0, height + .9, 0);
            emblem.rotation.y = .35;
            ball(g, .25, '#c1a7d2', 0, height + .9, 0);
        }
        g.traverse(o => { if (o.isMesh) {
            o.material = o.material.clone();
            o.material.transparent = true;
            o.userData.occlusionRoot = g;
        } });
        trees.push(g);
        label(b.title, b.x, height + .9, b.z + b.d / 2, Math.min(5, b.w * .6));
    }
    const stall = group(17, 1);
    stall.userData.spot = 'market';
    box(stall, 8, 3.4, 5, '#e3c3b1', 0, 1.7, 0);
    for (let i = 0; i < 10; i++)
        box(stall, .8, .18, 2.2, i % 2 ? '#fff0cc' : '#c5a9c9', -3.6 + i * .8, 3.5, 2);
    box(stall, 6.7, .2, 1.3, '#b99c7a', 0, 1.1, 3);
    for (const x of [-2, 0, 2]) {
        cyl(stall, .3, .2, .5, '#d3a994', x, 1.45, 3);
        ball(stall, .35, '#a3b78c', x, 1.85, 3);
    }
    label('Mochi’s market', 17, 4.5, 3, 5);
    const pond = group(1, 16);
    cyl(pond, 3.6, 3.7, .12, '#bad1c5', 0, .09, 0);
    for (let i = 0; i < 6; i++) {
        const a = i * 2.4;
        const pad = cyl(pond, .35, .35, .035, '#9cb886', Math.cos(a) * 2, .18, Math.sin(a) * 2);
        ball(pond, .12, '#dfb1be', pad.position.x, .28, pad.position.z);
    }
    for (const [x, z] of [[-2, 11], [4, 21], [-26, 12], [25, 6]]) {
        const g = group(x, z);
        box(g, 2.5, .15, .8, '#bb9f7a', 0, .7, 0);
        box(g, 2.5, .75, .12, '#c9ad89', 0, 1, -.4);
        for (const a of [-1, 1])
            box(g, .13, .7, .65, '#8a9780', a, .35, 0);
    }
    for (const x of [-9, 13])
        for (const z of [-10, 8, 22]) {
            const g = group(x, z);
            cyl(g, .07, .1, 3, '#869584', 0, 1.5, 0);
            box(g, .5, .65, .5, '#e5cf92', 0, 3.2, 0);
            lamps.push(g.children[1]);
        }
    const board = group(-1, 8);
    board.userData.spot = 'village-board';
    for (const x of [-.6, .6])
        box(board, .1, 1.8, .1, '#aa8a67', x, .9, 0);
    box(board, 1.6, 1.1, .16, '#b8a1c9', 0, 1.5, 0);
    box(board, 1.4, .85, .05, '#fff1ce', 0, 1.5, .12);
    label('Village repairs', -1, 2.6, 8, 3.3);
    const mail = group(12, 7);
    mail.userData.spot = 'mail';
    cyl(mail, .09, .12, 1.4, '#aa8e70', 0, .7, 0);
    box(mail, .9, .65, .7, '#b3a1c5', 0, 1.65, 0);
    box(mail, .7, .06, .05, '#6f727e', 0, 1.66, .39);
    const avatar = group(0, 3), pet = companion(avatar);
    avatar.rotation.y = Math.PI + .3;
    const routes = [[{ x: -5, z: 8 }, { x: 9, z: 8 }, { x: 9, z: -10 }, { x: -5, z: -10 }], [{ x: 9, z: 21 }, { x: -5, z: 21 }, { x: -5, z: 8 }], [{ x: -5, z: -12 }, { x: 9, z: -12 }, { x: 9, z: 8 }]];
    for (let i = 0; i < 3; i++) {
        const npc = companion(scene, { species: ['bunny', 'cat', 'capybara'][i], color: ['#f3dec1', '#c9c1d9', '#c1d4b0'][i], accessory: i ? 'round-glasses' : 'flower-hat' });
        const route = routes[i], spot = { id: 'npc-' + i, name: ['Mochi the baker', 'Pip the engineer', 'Miso the librarian'][i], icon: '🐾', x: route[0].x, z: route[0].z, target: { ...route[0] }, action: i === 0 ? 'board' : 'workspace', workspace: i === 1 ? 'lab' : 'library', note: 'A neighbour with a useful next task.' };
        SPOTS.push(spot);
        npc.root.position.set(spot.x, 0, spot.z);
        npc.root.userData.spot = spot.id;
        const nameLabel = label(spot.name, spot.x, 2.5, spot.z, 2.8);
        npcs.push({ npc, route, index: 1, path: [], spot, wait: 0, nameLabel });
    }
    const homeRoot = group(), stationRoot = group(), pads = group();
    pads.visible = false;
    let lastHome = '', cycle = 'auto', homeTheme = 'sage';
    for (const p of garden.plots) {
        const pad = cyl(pads, .72, .72, .025, '#f4e3ac', p.x, .12, p.z);
        pad.userData.plotId = p.id;
    }
    function clear(g) { while (g.children.length)
        g.remove(g.children[0]); }
    function drawFurniture(g, sku, color) { if (sku === 'sofa') {
        box(g, 1.8, .5, .85, color, .5, .48, 0);
        box(g, 1.8, .85, .14, color, .5, .9, -.4);
        for (const x of [-.35, 1.35])
            box(g, .18, .7, .9, color, x, .65, 0);
    }
    else if (sku === 'desk') {
        box(g, 1.9, .14, .8, color, .5, 1, 0);
        for (const x of [-.3, 1.3])
            box(g, .12, 1, .65, '#ac9475', x, .5, 0);
        box(g, .6, .5, .08, '#cfdfd2', .5, 1.35, -.2);
    }
    else if (sku === 'shelf') {
        box(g, .8, 1.6, .5, color, 0, .85, 0);
        for (const y of [.4, .9, 1.4])
            box(g, .7, .09, .57, '#f7ecd4', 0, y, .08);
        for (const x of [-.2, 0, .2])
            box(g, .12, .35, .3, ['#c8a6c6', '#b9caa1', '#e0c18d'][Math.round((x + .2) * 5)], x, .65, .2);
    }
    else if (sku === 'frame') {
        box(g, .8, .65, .08, color, 0, 1.7, 0);
        box(g, .6, .45, .08, '#f9e8bd', 0, 1.7, .06);
    }
    else if (sku === 'rug') {
        box(g, 1.9, .025, 1.9, color, .5, .14, .5);
    }
    else if (sku === 'lamp') {
        cyl(g, .18, .2, .08, '#a99778', 0, .12, 0);
        cyl(g, .035, .035, .6, '#a99778', 0, .4, 0);
        cyl(g, .28, .4, .3, color, 0, .8, 0);
    }
    else {
        cyl(g, .25, .18, .4, '#ccaa8f', 0, .25, 0);
        for (let i = 0; i < 4; i++) {
            const a = i * 1.9, l = ball(g, .22, color, Math.sin(a) * .18, .6 + i * .09, Math.cos(a) * .18);
            l.scale.set(.6, 1.3, .7);
        }
    } }
    function sync(v) {
        cycle = v.town.cycle;
        setHomeLayout(v.town);
        if (!walkable(avatar.position.x, avatar.position.z))
            avatar.position.set(0, 0, 3);
        const key = JSON.stringify(v.town);
        if (key !== lastHome) {
            clear(homeRoot);
            const width = 8 + v.town.level * 3, left = -22.5, right = left + width, mid = (left + right) / 2;
            box(homeRoot, width, .15, 8, '#dfc5a7', mid, .08, -6.5);
            box(homeRoot, width, 3.2, .18, ({ sage: '#e8d4bd', peach: '#edcbbd', lavender: '#d8c6df' }[homeTheme] || '#e8d4bd'), mid, 1.7, -10.5);
            box(homeRoot, .18, 3.2, 8, '#dfcbb3', left, 1.7, -6.5);
            box(homeRoot, .18, 1.2, 4, '#d9c7b2', right, .7, -8.5);
            for (let i = 1; i <= v.town.level; i++)
                box(homeRoot, .12, 2.7, 2.7, '#ddcdb5', -22 + 6 + (i - 1) * 3, 1.5, -9);
            box(homeRoot, 2, 1.5, .2, '#b7d6cf', mid, 2, -10.35);
            for (const [id, p] of Object.entries(v.town.layout)) {
                const item = town.items.find(i => i.id === v.town.receipts[id]?.sku);
                if (!item)
                    continue;
                const bw = item.w || 1, bd = item.d || 1, rw = p.rotation % 180 ? bd : bw, rd = p.rotation % 180 ? bw : bd;
                const g = group(-21.5 + p.x + (rw - 1) / 2, p.surface === 'wall' ? -10.35 : -9.5 + p.z + (rd - 1) / 2, homeRoot);
                if (p.surface === 'wall')
                    g.rotation.z = p.rotation * Math.PI / 180;
                else
                    g.rotation.y = p.rotation * Math.PI / 180;
                g.position.y = p.surface === 'table' ? 1.05 : 0;
                g.userData.spot = 'furniture-' + id;
                const contents = group(-(bw - 1) / 2, -(bd - 1) / 2, g);
                drawFurniture(contents, item.id, item.color);
            }
            lastHome = key;
        }
        clear(stationRoot);
        for (const [id, p] of Object.entries(v.placements)) {
            const item = garden.items.find(i => i.id === id), plot = garden.plots.find(x => x.id === p.plotId);
            if (!item || !plot)
                continue;
            const g = group(plot.x, plot.z, stationRoot);
            g.rotation.y = p.rotation * Math.PI / 180;
            g.userData.spot = 'placed-' + id;
            drawFurniture(g, item.action === 'recall' ? 'plant' : item.action === 'tools' ? 'lamp' : item.action === 'evidence' ? 'shelf' : item.action === 'board' ? 'desk' : 'lamp', item.action === 'recall' ? '#93b983' : '#baa5c9');
            if (item.action === 'recall') {
                const n = Math.min(3, Object.keys(v.reviews).length);
                for (let i = 0; i < n; i++)
                    ball(g, .12, '#e6b6c6', .12 * i, 1 + i * .15, 0);
            }
        }
    }
    label('Your little home', -18, 4, -9, 4);
    const mark = new T.Mesh(new T.RingGeometry(.25, .33, 20), new T.MeshBasicMaterial({ color: '#fff0b2', side: T.DoubleSide }));
    mark.rotation.x = -Math.PI / 2;
    mark.position.y = .16;
    mark.visible = false;
    scene.add(mark);
    const ray = new T.Raycaster(), look = new T.Vector3(), direction = new T.Vector3();
    function occlude(dt, reduced) { look.copy(avatar.position).y += 1; direction.subVectors(look, camera.position); ray.far = direction.length() - .2; ray.set(camera.position, direction.normalize()); const blocked = new Set(ray.intersectObjects(trees, true).map(h => h.object.userData.occlusionRoot)); for (const g of trees)
        g.traverse(o => { if (o.isMesh) {
            o.material.opacity = reduced ? (blocked.has(g) ? .18 : 1) : T.MathUtils.lerp(o.material.opacity, blocked.has(g) ? .18 : 1, Math.min(1, dt * 9));
            o.material.depthWrite = o.material.opacity > .98;
            o.castShadow = o.material.opacity > .5;
        } }); }
    let previous = 0;
    function animate(t, speed, reduced) {
        const dt = Math.min(.2, t - previous);
        previous = t;
        pet.animate(t, speed, reduced);
        const phase = cycle === 'night' ? 1 : cycle === 'evening' ? .7 : cycle === 'day' ? 0 : (Math.sin(t / 180 - Math.PI / 2) + 1) / 2;
        const sky = new T.Color('#dde8dc').lerp(new T.Color('#52667e'), phase * .88);
        scene.background.copy(sky);
        scene.fog.color.copy(sky);
        hemi.intensity = 2.6 - phase * 1.5;
        sun.intensity = 3 - phase * 2.55;
        sun.color.set(phase > .6 ? '#dfcfdf' : '#fff0d5');
        for (const lamp of lamps)
            lamp.material = mat(phase > .55 ? '#ffe1a0' : '#dfcf9a');
        for (const n of npcs) {
            let walking = 0;
            if (Math.hypot(n.npc.root.position.x - avatar.position.x, n.npc.root.position.z - avatar.position.z) > 3) {
                if (!n.path.length) {
                    n.path = pathTo(n.npc.root.position, n.route[n.index]);
                    n.index = (n.index + 1) % n.route.length;
                }
                const next = n.path[0];
                if (next) {
                    const dx = next.x - n.npc.root.position.x, dz = next.z - n.npc.root.position.z, l = Math.hypot(dx, dz);
                    if (l < .1)
                        n.path.shift();
                    else {
                        const step = Math.min(l, dt * 1.25);
                        n.npc.root.position.x += dx / l * step;
                        n.npc.root.position.z += dz / l * step;
                        n.npc.root.rotation.y = Math.atan2(-dx, -dz);
                        walking = 1;
                    }
                }
            }
            n.spot.x = n.npc.root.position.x;
            n.spot.z = n.npc.root.position.z;
            n.spot.target = { x: n.spot.x, z: n.spot.z };
            n.nameLabel.position.set(n.spot.x, 2.45, n.spot.z);
            n.nameLabel.visible = Math.hypot(n.spot.x - avatar.position.x, n.spot.z - avatar.position.z) < 11;
            n.npc.animate(t, walking, reduced);
        }
    }
    function theme(name) { homeTheme = name; const colors = { sage: '#e8d4bd', peach: '#edcbbd', lavender: '#d8c6df' }; for (const o of homeRoot.children)
        if (o.isMesh && o.geometry.parameters.height === 3.2)
            o.material = mat(colors[name] || colors.sage); }
    return { renderer, scene, camera, avatar, mark, theme, animate, occlude, labels, sun, avatarStyle: pet.style, village: { sync, showPlots: on => pads.visible = on }, walkable };
}
