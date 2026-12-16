import {homeEditor} from './town-home.js';
import content from '../content/village.json' with { type: 'json' };
import { normalizeVillage, coats, balance, claim, purchase, place, proofKey, proofEntry, runContract, dueReview, recall } from '../app/src/domain/village.ts';
import { migrateProgress, mergeProgress } from '../app/src/domain/progress.ts';
import { rankUseful, useCaseFor } from '../app/src/domain/curation.ts';
import { placedStations } from './model.js';
const key = 'orbit-house-private-v1', esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), $ = id => document.getElementById(id);
const date = s => new Date(s).toLocaleString('en-SG', { timeZone: 'Asia/Singapore', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' SGT';
const options = (choices, value) => choices.map(o => { const v = typeof o === 'string' ? o : o.value, label = typeof o === 'string' ? o : o.label; return `<option value="${esc(v)}" ${value === v ? 'selected' : ''}>${esc(label)}</option>`; }).join('');
export function createVillage({ world, panel, closePanel, toast, items, decorateTheme,openWorkspace,showCompanion }) {
    let memory = migrateProgress({}), failed = false, placing = null, rotation = 0, focusEnd = 0, focusTimer = null, lastVisual = '';
    function read() { if (failed)
        return memory; try {
        return migrateProgress(JSON.parse(localStorage.getItem(key) || '{}'));
    }
    catch {
        return memory;
    } }
    function state() { return normalizeVillage(read().village); }
    function save(patch) { memory = mergeProgress(read(), patch); try {
        localStorage.setItem(key, JSON.stringify(memory));
        failed = false;
        dispatchEvent(new Event('orbit-progress'));
    }
    catch {
        failed = true;
        toast('Storage unavailable. Export a private backup before leaving.');
    } sync(); }
    function commit(v, extra = {}) { save({ ...extra, village: v }); }
    function safely(fn) { try {
        fn();
    }
    catch (e) {
        toast(e.message);
        const message = $('village-message');
        if (message)
            message.textContent = e.message;
    } }
    function sync() {
        const v = state(), visual = JSON.stringify(v);
        if (visual !== lastVisual) {
            world.avatarStyle({ ...v.profile, color: coats[v.profile.coat],gear:v.town.wardrobe });
            world.village.sync(v);
            placedStations(v, content);
            lastVisual = visual;
        }
        document.body.dataset.companion = v.profile.species;
        $('world').dataset.outfitTop=v.town.wardrobe.top||'';$('world').dataset.homeLevel=String(v.town.level);
        const due = content.contracts.filter(c => { const r = dueReview(v, c); return r && Date.parse(r.due) <= Date.now(); }).length, done = Object.keys(v.proofs).length;
        $('companion-label').textContent = (v.profile.name || 'Your companion') + ' · ' + v.profile.species;
        $('seed-balance').textContent = balance(v, content) + ' seeds';
        $('quest-title').textContent = done ? `${done} village repair${done === 1 ? '' : 's'} kept. ${due ? due + ' recall' + (due === 1 ? '' : 's') + ' ready.' : 'Your next idea can make a home here.'}` : 'Mochi needs help with duplicate bakery orders.';
        $('loop-progress').textContent = failed ? 'Unsaved · export a backup before leaving' : due ? 'A small return visit helps it stick.' : 'Predict → repair → test → explain → make it yours';
        $('world').dataset.seeds = String(balance(v, content));
    }
    const header = (eyebrow, title, body = '') => `<div class="eyebrow">${eyebrow}</div><h2>${title}</h2>${body}<p id="village-message" class="village-message" role="status"></p>`;
    function nav() { return '<div class="village-nav"><button data-vnav="home">🏡 Home & furnishing shop</button><button data-vnav="board">🥐 Village repairs</button><button data-vnav="recall">🌱 Recall garden</button><button data-vnav="market">🌼 Market</button><button data-vnav="wardrobe">🐾 Make it yours</button></div>'; }
    function bindNav() { document.querySelectorAll('[data-vnav]').forEach(b => b.onclick = () => open(b.dataset.vnav)); document.querySelectorAll('[data-contract]').forEach(b => b.onclick = () => contract(b.dataset.contract)); }
    function board() { const v = state(); panel(header('SMALL REPAIRS / REAL ENGINEERING IDEAS', 'A village that needs your skills.', `<p>Help a neighbour with one concrete problem. Predict first, change the design, inspect the fixture results, then explain the boundary. Each first checked repair earns <b>12 seeds</b> and a private evidence entry.</p>`) + nav() + `<div class="contract-grid">${content.contracts.map(c => { const proof = v.proofs[proofKey(c)]; return `<article class="contract-card"><span class="contract-icon">${c.icon}</span><small>${esc(c.guide)} · ${c.minutes} MIN · ${esc(c.skill)}</small><h3>${esc(c.title)}</h3><p>${esc(c.story)}</p><button class="v-primary" data-contract="${c.id}">${proof ? 'Reopen checked repair' : 'Help ' + esc(c.guide)} →</button>${proof ? '<span class="checked-label">✓ Fixtures passed · explanation kept</span>' : ''}</article>`; }).join('')}</div><p class="scope-note">These are bounded local simulations. Passing checks is evidence for these fixtures, not a claim of job readiness or production correctness. Reading, practice and all essential tools are free.</p>`); bindNav(); }
    function draftFor(c) { const raw = read().draft['village:' + c.id]; try {
        const d = JSON.parse(raw || '{}');
        return { config: { ...c.defaults, ...d.config }, prediction: d.prediction || '', locked: !!d.locked, ran: !!d.ran, transfer: d.transfer || '', explanation: d.explanation || '' };
    }
    catch {
        return { config: { ...c.defaults }, prediction: '', locked: false, ran: false, transfer: '', explanation: '' };
    } }
    function saveDraft(c, d) { save({ draft: { ['village:' + c.id]: JSON.stringify(d) } }); }
    function contract(id) {
        const c = content.contracts.find(c => c.id === id);
        if (!c)
            return board();
        const v = state(), p = v.proofs[proofKey(c)], d = p ? { ...draftFor(c), ...p, locked: true, ran: true } : draftFor(c);
        panel(header(`VILLAGE REPAIR / ${esc(c.skill)}`, `${c.icon} ${esc(c.title)}`, `<p>${esc(c.story)}</p>`) + `<ol class="quest-steps"><li class="active">1 Predict</li><li class="${d.locked ? 'active' : ''}">2 Repair & test</li><li class="${d.ran ? 'active' : ''}">3 Explain & keep</li></ol><section class="quest-stage"><h3>1. Make a prediction</h3><label>${esc(c.prediction.question)}<select id="quest-prediction" aria-label="Your prediction" ${d.locked ? 'disabled' : ''}><option value="">Choose your prediction…</option>${options(c.prediction.options, d.prediction)}</select></label>${d.locked ? `<p class="feedback">${d.prediction === c.prediction.answer ? 'You predicted it.' : 'A useful surprise.'} ${esc(c.prediction.explanation)}</p>` : '<button id="lock-prediction" class="v-primary">Lock prediction</button>'}</section>` +
            (d.locked ? `<section class="quest-stage"><h3>2. Repair the design</h3><div class="config-grid">${c.controls.map(x => `<label>${esc(x.label)}<select data-config="${x.key}" aria-label="${esc(x.label)}">${options(x.options, d.config[x.key])}</select></label>`).join('')}</div><div class="mini-system" aria-label="Scenario flow"><span>${c.engine === 'containers' ? 'Image' : c.engine === 'analytics' ? 'Orders' : 'Incoming task'}</span><b>→</b><span>${c.engine === 'containers' ? 'Replace container' : c.engine === 'analytics' ? 'Join boundary' : 'Retry / race'}</span><b>→</b><span>${c.engine === 'containers' ? 'Data + HTTP' : c.engine === 'analytics' ? 'Metrics' : 'Persistent effect'}</span></div><button id="run-fixtures" class="v-primary">Run fixtures + changed case</button><div id="test-report" aria-live="polite"></div><p class="scope-note">${esc(c.limit)}</p></section><section id="explain-stage" class="quest-stage" hidden><h3>3. Transfer the idea, then keep your explanation</h3><label>${esc(c.transfer.question)}<select id="quest-transfer" aria-label="Transfer answer"><option value="">Choose an answer…</option>${options(c.transfer.options, d.transfer)}</select></label><label>${esc(c.reflection)}<textarea id="quest-explanation" aria-label="Your engineering explanation" rows="4" placeholder="Explain the boundary and one limitation (at least 40 characters)…">${esc(d.explanation)}</textarea></label><small>Your explanation is self-authored and is not AI graded. The fixture results are checked by the simulator.</small><button id="claim-repair" class="v-primary" ${p ? 'disabled' : ''}>${p ? '✓ Repair kept · reward already claimed' : 'Keep evidence + earn 12 seeds'}</button><p><a href="../#journal">Open my learning log ↗</a></p></section>` : '') + `<details><summary>References and practice beyond the village</summary><ul>${c.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a></li>`).join('')}</ul>${c.concepts.map(id => `<a href="../#studio/${esc(id)}">Study the ${esc(id)} foundation ↗</a> `).join('')}</details><button id="back-to-board">← Village repairs</button>`);
        $('back-to-board').onclick = board;
        if (!d.locked) {
            $('lock-prediction').onclick = () => { d.prediction = $('quest-prediction').value; if (!d.prediction)
                return toast('Choose a prediction. A wrong guess is a useful place to start.'); d.locked = true; saveDraft(c, d); contract(id); };
            return;
        }
        const renderReport = () => { const checks = [...runContract(c, d.config), ...runContract(c, d.config, 1).map(x => ({ ...x, name: 'Changed case · ' + x.name }))]; $('test-report').innerHTML = `<div class="test-summary">${checks.filter(x => x.pass).length} / ${checks.length} fixture checks passed</div><ul class="test-results">${checks.map(x => `<li class="${x.pass ? 'pass' : 'fail'}"><b>${x.pass ? '✓' : '✕'} ${esc(x.name)}</b><span>Actual: ${esc(x.actual)} · expected: ${esc(x.expected)}</span></li>`).join('')}</ul>`; $('explain-stage').hidden = !checks.every(x => x.pass); };
        if (d.ran)
            renderReport();
        document.querySelectorAll('[data-config]').forEach(select => select.onchange = () => { d.config[select.dataset.config] = select.value; d.ran = false; saveDraft(c, d); $('test-report').textContent = 'Design changed. Run the fixtures again.'; $('explain-stage').hidden = true; });
        $('run-fixtures').onclick = () => { d.ran = true; saveDraft(c, d); renderReport(); };
        $('quest-transfer').onchange = () => { d.transfer = $('quest-transfer').value; saveDraft(c, d); };
        $('quest-explanation').oninput = () => { d.explanation = $('quest-explanation').value; saveDraft(c, d); };
        $('claim-repair').onclick = () => safely(() => { d.transfer = $('quest-transfer').value; d.explanation = $('quest-explanation').value; const before = state(), next = claim(before, c, d), proof = next.proofs[proofKey(c)], entry = proofEntry(c, proof, read().journal['village:' + c.id]); commit(next, { journal: { [entry.id]: entry }, lastActivity: { kind: 'studio', id: entry.id, title: entry.title } }); toast('Repair kept. +12 seeds. Your first recall is tomorrow.'); contract(id); });
    }
    function market() { const v = state(); panel(header('MOCHI’S MARKET / EARNED, LOCAL ITEMS', 'Little things with a job.', `<p><b>${balance(v, content)} seeds</b> · 24 welcome seeds + 12 per first checked repair. Seeds have no cash value. No login, payments or community trading.</p>`) + nav() + `<div class="market-grid">${content.items.map(i => { const owned = v.purchases.includes(i.id); return `<article class="market-card"><span class="market-icon">${i.icon}</span><h3>${esc(i.title)}</h3><p>${esc(i.description)}</p><small>${i.price} seeds · ${i.action === 'accessory' ? 'cosmetic' : 'usable station'}</small><button class="v-primary" data-buy="${i.id}" ${owned || balance(v, content) < i.price ? 'disabled' : ''}>${owned ? '✓ In your collection' : 'Adopt ' + esc(i.title)}</button>${owned && i.action !== 'accessory' ? `<button data-arrange="${i.id}">${v.placements[i.id] ? 'Move this station' : 'Place in my garden'}</button>` : ''}${owned && i.action === 'accessory' ? `<button data-wear="${i.id}">Wear it</button>` : ''}</article>`; }).join('')}</div><p class="scope-note">The catalogue is declarative content. This first market is your private collection; a public creator marketplace would need accounts, moderation, asset licences and a server.</p>`); bindNav(); document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => safely(() => { commit(purchase(state(), b.dataset.buy, content)); toast('Added to your collection. Give it a place or wear it.'); market(); })); document.querySelectorAll('[data-arrange]').forEach(b => b.onclick = () => arrange(b.dataset.arrange)); document.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { const next = state(); next.profile.accessory = b.dataset.wear; commit(next); toast('A little more you.'); }); }
    function wardrobe() { const v = state(); panel(header('A CHARACTER AND A HOME THAT FEEL LIKE YOU', 'Meet your little companion.', `<p>Choose an original character and coat for free. Shop accessories with earned seeds, then place useful stations in six garden plots.</p>`) + nav() + `<div class="character-choices">${[['capybara', '🥔', 'Capybara'], ['bunny', '🐰', 'Bunny'], ['cat', '🐱', 'Cat']].map(([id, icon, name]) => `<button data-species="${id}" aria-pressed="${v.profile.species === id}"><span>${icon}</span>${name}</button>`).join('')}</div><label>Companion name<input id="companion-name" maxlength="24" value="${esc(v.profile.name)}" aria-label="Companion name"></label><div class="coat-choices">${Object.entries(coats).map(([id, color]) => `<button data-coat="${id}" style="--coat:${color}" aria-label="${id} coat" aria-pressed="${id === v.profile.coat}"><i></i>${id}</button>`).join('')}</div><label>Accessory<select id="accessory" aria-label="Companion accessory"><option value="">A simple little scarf</option>${options(content.items.filter(i => i.action === 'accessory' && v.purchases.includes(i.id)).map(i => ({ value: i.id, label: i.title })), v.profile.accessory)}</select></label><h3>Cottage palette</h3><div id="cottage-palettes"></div><h3>Your usable collection</h3><div class="inventory">${content.items.filter(i => v.purchases.includes(i.id) && i.action !== 'accessory').map(i => `<button data-arrange="${i.id}">${i.icon} ${esc(i.title)} · ${v.placements[i.id] ? 'move / rotate' : 'place'}</button>`).join('') || '<p>Your collection is waiting at the market. A recall sprout costs 8 welcome seeds.</p>'}</div><button id="private-backup">Export private backup</button><p class="scope-note">Customisation, purchases, layouts, challenge drafts and evidence stay in this browser. Your backup includes them.</p>`); bindNav(); decorateTheme($('cottage-palettes')); document.querySelectorAll('[data-species]').forEach(b => b.onclick = () => { const next = state(); next.profile.species = b.dataset.species; commit(next); wardrobe(); }); document.querySelectorAll('[data-coat]').forEach(b => b.onclick = () => { const next = state(); next.profile.coat = b.dataset.coat; commit(next); wardrobe(); }); $('companion-name').onchange = () => { const next = state(); next.profile.name = $('companion-name').value.slice(0, 24); commit(next); }; $('accessory').onchange = () => { const next = state(); next.profile.accessory = $('accessory').value; commit(next); }; document.querySelectorAll('[data-arrange]').forEach(b => b.onclick = () => arrange(b.dataset.arrange)); $('private-backup').onclick = backup; }
    function arrange(id) {
        const v = state(), item = content.items.find(i => i.id === id);
        if (!item || !v.purchases.includes(id))
            return market();
        rotation = v.placements[id]?.rotation || 0;
        panel(header('HOME EDITOR / SNAP-TO-GARDEN PLACEMENT', `${item.icon} A place for ${esc(item.title.toLowerCase())}.`, `<p>Choose an empty plot here, or close this panel and click a glowing garden plot in the 3D world. Paths and object collision update with your layout.</p>`) + `<label>Quarter turn<select id="station-rotation" aria-label="Station rotation">${[0, 90, 180, 270].map(n => `<option value="${n}" ${rotation === n ? 'selected' : ''}>${n}°</option>`).join('')}</select></label><div class="plot-grid">${content.plots.map(p => { const occupant = Object.entries(v.placements).find(([other, x]) => other !== id && x.plotId === p.id); return `<button data-plot="${p.id}" ${occupant ? 'disabled' : ''}>${esc(p.label)}<small>${occupant ? 'Occupied' : 'Place here'}</small></button>`; }).join('')}</div><button id="place-in-world" class="v-primary">Choose a plot in 3D</button> <button id="remove-station" ${v.placements[id] ? '' : 'disabled'}>Return to collection</button>`);
        $('station-rotation').onchange = () => rotation = Number($('station-rotation').value);
        document.querySelectorAll('[data-plot]').forEach(b => b.onclick = () => placeAt(id, b.dataset.plot));
        $('place-in-world').onclick = () => { placing = id; world.village.showPlots(true); closePanel(); $('placement-help').hidden = false; $('placement-help').querySelector('span').textContent = 'Click a glowing plot for ' + item.title + ' · ' + rotation + '°'; };
        $('remove-station').onclick = () => { const next = state(); delete next.placements[id]; commit(next); market(); };
    }
    function placeAt(id, plotId) { safely(() => { const p = content.plots.find(p => p.id === plotId); if (p && Math.hypot(world.avatar.position.x - p.x, world.avatar.position.z - p.z) < .95)
        throw Error('Take one step away from that plot before placing.'); commit(place(state(), id, plotId, rotation, content)); cancelPlacement(); closePanel(); toast('Placed. Walk over and press E to use it.'); }); }
    function cancelPlacement() { placing = null; world.village.showPlots(false); $('placement-help').hidden = true; }
    function pickPlot(id) { if (!placing)
        return false; placeAt(placing, id); return true; }
    function reviews() { const v = state(); panel(header('THE RECALL GARDEN / RETURN WITHOUT PRESSURE', 'Let a useful idea take root.', `<p>Checked repairs return after 1, 3, 7, 14 and 30 days from the previous review, then monthly. Your sprout grows after a correct delayed check. Missing a day never removes progress or items.</p>`) + nav() + `<div class="discoveries">${content.contracts.map(c => { const p = v.proofs[proofKey(c)], r = dueReview(v, c), due = r && Date.parse(r.due) <= Date.now(); return p ? `<article class="discovery"><h3>${c.icon} ${esc(c.title)}</h3><p>${r ? (due ? 'Ready for a small recall.' : 'Next recall: ' + date(r.due)) : 'Three delayed checks kept. Revisit whenever you like.'}</p>${due ? `<button data-review="${c.id}">Recall without notes</button>` : `<button data-contract="${c.id}">Practise again</button>`}</article>` : ''; }).join('') || '<p>Help a neighbour first. Your checked repair will become a tiny return quest.</p>'}</div><p><a href="../#journal">Recall all my other learning entries ↗</a></p>`); bindNav(); document.querySelectorAll('[data-review]').forEach(b => b.onclick = () => review(b.dataset.review)); }
    function review(id) { const c = content.contracts.find(c => c.id === id); panel(header('A SMALL TRANSFER CHECK', `${c.icon} Remember the boundary?`) + `<p>${esc(c.transfer.question)}</p><label>Your recall answer<select id="recall-answer" aria-label="Village recall answer"><option value="">Choose without opening your notes…</option>${options(c.transfer.options, '')}</select></label><button id="check-recall" class="v-primary">Check recall</button><p class="scope-note">This is a delayed repeat of a transfer question, not an independent exam. A later version can add authored variants and real code exercises.</p>`); $('check-recall').onclick = () => safely(() => { const v = recall(state(), c, $('recall-answer').value), entry = read().journal['village:' + id], at = new Date().toISOString(), next = dueReview(v, c); commit(v, entry ? { journal: { [entry.id]: { ...entry, updatedAt: at, review: { ...entry.review, due: next.due, interval: Math.round((Date.parse(next.due) - Date.parse(at)) / 86400000), repetitions: entry.review.repetitions + 1 }, recalls: [...entry.recalls, { at, revision: c.revision, rating: 'good', answer: c.transfer.answer }] } } } : {}); toast('Recalled. Your sprout has grown a little.'); reviews(); }); }
    function evidence() { const v = state(); panel(header('THE EVIDENCE CABINET', 'Keep what you can explain.', `<p>Each entry keeps the configuration, fixture outputs, your explanation and the simulator's limits. It is a starting point for a case study.</p>`) + nav() + `<div class="discoveries">${content.contracts.filter(c => v.proofs[proofKey(c)]).map(c => `<article class="discovery"><h3>${c.icon} ${esc(c.title)}</h3><p>${esc(v.proofs[proofKey(c)].explanation)}</p><button data-contract="${c.id}">Inspect checked repair</button> <a href="../#studio/village:${c.id}">Open evidence entry ↗</a></article>`).join('') || '<p>Your first checked repair belongs here. The village board has four useful problems to solve.</p>'}</div><div class="village-nav"><a href="../#portfolio">Write a portfolio case study ↗</a><button id="all-learning-evidence">All my code and source evidence</button><button id="private-backup">Export private backup</button></div>`); bindNav(); $('private-backup').onclick = backup; $('all-learning-evidence').onclick=()=>openWorkspace('journal'); }
    function tools() { const picks = rankUseful(items, 'workplace').filter(i => i.resource_type === 'repository' && useCaseFor(i)).slice(0, 3); panel(header('THE TOOL TELESCOPE / PROBLEM FIRST', 'A tool should earn its place.', `<p>These are editorial trial ideas matched to a real task. Stars show interest, not users or corporate approval. Your own evaluation belongs in the private tool notebook.</p>`) + `<div class="discoveries">${picks.map(i => { const u = useCaseFor(i); return `<article class="discovery"><h3>${esc(i.title)}</h3><p><b>Use it for:</b> ${esc(u.problem)}</p><p><b>Try:</b> ${esc(u.trial)}</p><p><b>Skip when:</b> ${esc(u.skip)}</p><a href="../#discover">Open tools and my decision notebook ↗</a></article>`; }).join('')}</div><p><a href="../#discover">Choose analytics, agents or creative goals in discovery ↗</a></p>`); }
    function focus() { panel(header('THE FOCUS LANTERN', 'One small thing, then a break.', `<p>Choose a short, concrete goal. This timer is local to this open tab. Time alone does not award seeds or mark a skill learned.</p>`) + `<div class="village-nav">${[5, 15, 25].map(n => `<button data-focus="${n}">${n} minutes</button>`).join('')}<button id="stop-focus">Stop timer</button></div><output id="focus-output" class="focus-output">${focusEnd ? 'A little focus is underway.' : 'Ready when you are.'}</output><button data-vnav="board">Choose a village repair →</button>`); bindNav(); document.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => { focusEnd = Date.now() + Number(b.dataset.focus) * 60000; clearInterval(focusTimer); focusTimer = setInterval(() => { const left = Math.max(0, Math.ceil((focusEnd - Date.now()) / 1000)); if ($('focus-output'))
        $('focus-output').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; if (!left) {
        clearInterval(focusTimer);
        focusEnd = 0;
        toast('A little focus, finished. Keep one result or take a break.');
    } }, 1000); toast('Lantern lit. Your timer is running in this tab.'); }); $('stop-focus').onclick = () => { clearInterval(focusTimer); focusEnd = 0; focus(); }; }
    function backup() { const url = URL.createObjectURL(new Blob([JSON.stringify(read(), null, 2)], { type: 'application/json' })), a = document.createElement('a'); a.href = url; a.download = 'orbit-private-progress.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    const home=homeEditor({state,commit,balance:v=>balance(v,content),panel,toast,wardrobe,openWorkspace,showCompanion});
    function open(action) { ({ home,board, market, wardrobe, recall: reviews, evidence, tools, focus }[action] || board)(); }
    $('village-board').onclick = board;
    $('market').onclick = market;
    $('recall-garden').onclick = reviews;
    $('cancel-placement').onclick = cancelPlacement;
    addEventListener('keydown', e => { if (e.key === 'Escape' && placing)
        cancelPlacement(); });
    addEventListener('storage', () => { if (!failed)
        sync(); });
    sync();
    return { open, contract, wardrobe, pickPlot, get placing() { return !!placing; }, sync };
}
