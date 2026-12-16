import * as T from 'three';
import town from '../content/town.json' with {type:'json'};
/** Original, procedural companions. No model downloads or licensed character assets. */
export function companion(parent, initial = {}) {
    const root = new T.Group();
    parent.add(root);
    const skins = new T.MeshStandardMaterial({ color: '#cfb08d', roughness: 1 }), materials = new Map(), models = {};
    const mat = c => { if (!materials.has(c))
        materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 1 })); return materials.get(c); };
    function ball(p, r, c, x, y, z, s = [1, 1, 1]) { const m = new T.Mesh(new T.SphereGeometry(r, 14, 10), c === 'coat' ? skins : mat(c)); m.position.set(x, y, z); m.scale.set(...s); m.castShadow = true; p.add(m); return m; }
    function box(p, w, h, d, c, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; }
    for (const species of ['capybara', 'bunny', 'cat']) {
        const g = new T.Group();
        root.add(g);
        const body = ball(g, .39, 'coat', 0, .62, 0, [1, 1.15, 1]);
        const head = new T.Group();
        head.position.set(0, 1.16, -.13);
        g.add(head);
        ball(head, .44, 'coat', 0, 0, 0, [1, .9, .9]);
        const ears = [];
        for (const sign of [-1, 1]) {
            if (species === 'bunny') {
                const ear = ball(head, .13, 'coat', sign * .23, .49, .01, [.86, 2.7, .75]);
                ear.rotation.z = -sign * .12;
                ears.push(ear);
                ball(head, .083, '#e5afa8', sign * .23, .51, -.072, [.8, 3, .3]);
            }
            else if (species === 'cat') {
                const e = new T.Mesh(new T.ConeGeometry(.19, .36, 3), skins);
                e.position.set(sign * .29, .35, .02);
                e.rotation.y = Math.PI;
                head.add(e);
                ears.push(e);
                ball(head, .09, '#e8b8b0', sign * .29, .35, -.075, [1, 1, .3]);
            }
            else
                ears.push(ball(head, .115, 'coat', sign * .29, .29, .02, [.85, 1, .6]));
        }
        if (species === 'capybara')
            ball(head, .28, '#e4c5a0', 0, -.1, -.34, [1, .68, .75]);
        else
            for (const sign of [-1, 1])
                ball(head, .11, '#fff0db', sign * .07, -.13, -.34, [1, .8, .45]);
        const eyes = [];
        for (const sign of [-1, 1]) {
            const eye = ball(head, .063, '#383e37', sign * .2, .015, -.34, [1, 1.15, .5]);
            eyes.push(eye);
            ball(head, .021, '#fffdf4', sign * .2 - .015, .04, -.371);
            ball(head, .08, '#e5ada6', sign * .29, -.13, -.3, [1, .43, .35]);
        }
        ball(head, .042, species === 'capybara' ? '#75664e' : '#b87f7b', 0, -.1, species === 'capybara' ? -.55 : -.42, [1.25, .7, .65]);
        if (species === 'cat') {
            for (const side of [-1, 1])
                for (const y of [-.09, -.15])
                    box(head, .14, .01, .01, '#8c8175', side * .34, y, -.3);
            ball(g, .13, 'coat', .1, .5, .46, [1, 1, 2]);
        }
        else
            ball(g, .14, '#f9ead7', 0, .49, .38);
        const scarf = box(g, .59, .12, .45, '#8fa98e', 0, .9, -.05);
        scarf.rotation.z = -.06;
        box(g, .13, .3, .06, '#8fa98e', .23, .75, -.28);
        const defaultBag=box(g, .43, .34, .14, '#ac8d70', 0, .65, .4);
        ball(g, .035, '#f7e3a9', 0, .7, .49);
        const legs = [];
        for (const x of [-.22, .22])
            for (const z of [-.2, .2])
                legs.push(ball(g, .135, 'coat', x, .18, z, [1, 1.25, 1]));
        const flower = new T.Group();
        head.add(flower);
        for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3;
            ball(flower, .1, '#fff6dc', -.2 + Math.cos(a) * .12, .35 + Math.sin(a) * .12, -.29, [1, 1, .4]);
        }
        ball(flower, .08, '#dfbb65', -.2, .35, -.34, [1, 1, .5]);
        const glasses = new T.Group();
        head.add(glasses);
        for (const sign of [-1, 1]) {
            const ring = new T.Mesh(new T.TorusGeometry(.105, .013, 6, 20), mat('#796c83'));
            ring.position.set(sign * .2, .015, -.39);
            glasses.add(ring);
        }
        box(glasses, .2, .015, .015, '#796c83', 0, .015, -.39);
        const gear={};
        for(const item of town.items.filter(i=>i.kind==='outfit')){const costume=new T.Group();(item.slot==='hat'?head:g).add(costume);gear[item.id]={group:costume,slot:item.slot};
          if(item.slot==='top'){if(item.id==='hoodie'){ball(costume,.415,item.color,0,.64,0,[1,1.08,1.08]);ball(costume,.045,'#f6ebd2',-.12,.77,-.43);ball(costume,.045,'#f6ebd2',.12,.77,-.43);}else{box(costume,.58,.48,.1,item.color,0,.61,-.33);for(const sign of [-1,1]){const strap=box(costume,.09,.35,.08,item.color,sign*.17,.85,-.3);strap.rotation.z=-sign*.12;ball(costume,.035,'#f7e3b2',sign*.17,.68,-.4);}if(item.id==='apron')box(costume,.25,.15,.035,'#f3dec6',0,.54,-.4);}}
          else if(item.slot==='hat'){const cap=ball(costume,item.id==='sunhat'?.39:.32,item.color,0,.39,0,[1,.4,1]);cap.rotation.z=item.id==='beret'?.18:0;if(item.id==='sunhat'){const brim=new T.Mesh(new T.CylinderGeometry(.52,.52,.04,20),mat(item.color));brim.position.set(0,.32,0);costume.add(brim);}else ball(costume,.04,'#93667b',0,.54,0);}
          else{box(costume,.5,.5,.24,item.color,0,.65,.44);box(costume,.35,.21,.03,'#d5b18b',0,.54,.58);for(const sign of [-1,1])box(costume,.08,.45,.08,item.color,sign*.26,.7,.22);}
        }
        models[species] = { g, body, head, ears, eyes, legs, flower, glasses,gear,defaultBag };
    }
    let active = models.capybara;
    function style(v = {}) { const species = v.species in models ? v.species : 'capybara'; for (const [id, m] of Object.entries(models))
        m.g.visible = id === species; active = models[species]; skins.color.set(v.color || '#cfb08d'); for (const m of Object.values(models)) {
        m.flower.visible = v.accessory === 'flower-hat';
        m.glasses.visible = v.accessory === 'round-glasses';
        m.defaultBag.visible=!v.gear?.bag;for(const [id,item] of Object.entries(m.gear))item.group.visible=v.gear?.[item.slot]===id;
    } root.userData.species = species; }
    function animate(t, speed, reduced) { for (let i = 0; i < active.legs.length; i++)
        active.legs[i].position.y = .18 + (speed && !reduced ? Math.sin(t * 12 + (i % 2) * Math.PI) * .05 : 0); active.body.rotation.z = speed && !reduced ? Math.sin(t * 9) * .025 : 0; active.head.rotation.z = reduced ? 0 : Math.sin(t * 1.7) * .025; const blink = !reduced && t % 4.7 < .13; for (const eye of active.eyes)
        eye.scale.y = blink ? .15 : 1.15; }
    style(initial);
    return { root, style, animate };
}
