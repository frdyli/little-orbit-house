import { useEffect, useRef, useState } from 'react';
import content from '../../../../content/labs.json';
import villageContent from '../../../../content/village.json';
import type { Exercise, Result, CodeRun } from '../../domain/campus/labs';
import { sgtDay, promptChecks } from '../../domain/campus/labs';
import type { VillageContent } from '../../domain/village';
import { normalizeVillage, balance } from '../../domain/village';
import { CodeEditor } from './CodeEditor';
import { execute } from './runner';
import type { Store } from '../../ui';
import { dispatchExercise, dispatchId, routeNumber, labId } from '../../domain/campus/dispatch';
import { DispatchReplay } from './DispatchReplay';

export const exercises = [dispatchExercise(1), ...content.exercises as Exercise[]];

export function CodeWorkbench({ store, initial, area = '' }: {
    store: Store;
    initial?: string;
    area?: string;
}) {
    const [filter, setFilter] = useState(area);
    const route = routeNumber(initial?.split('-')[1]);
    const id = initial?.startsWith('dispatch-') ? 'dispatch' : initial;
    const selected = exercises.find(e => e.id === id) ?? exercises.find(e => e.area === area) ?? exercises[0];
    const exercise = selected.id === 'dispatch' ? dispatchExercise(route) : selected;
    const choices = exercises.filter(e => !filter || e.area === filter);
    function choose(value: string) {
        location.hash = 'labs/' + (value === 'dispatch' ? dispatchId(route) : value);
    }
    return <>
        <div className="lab-toolbar">
            <label className="field">Workshop area
                <select aria-label="Workshop area" value={filter} onChange={e => {
                    const value = e.target.value;
                    setFilter(value);
                    const first = exercises.find(item => item.area === value);
                    if (first && value !== exercise.area) choose(first.id);
                }}>
                    <option value="">All practice</option>
                    {[...new Set(exercises.map(e => e.area))].map(a => <option key={a}>{a}</option>)}
                </select>
            </label>
            <label className="field">Coding mission
                <select aria-label="Coding mission" value={exercise.id} onChange={e => choose(e.target.value)}>
                    {[...new Map([exercise, ...choices].map(e => [e.id, e])).values()].map(e =>
                        <option key={e.id} value={e.id}>{e.title} · {e.language}</option>)}
                </select>
            </label>
        </div>
        <ExerciseSession key={exercise.id + ':' + route} store={store} exercise={exercise}
            route={exercise.id === 'dispatch' ? route : undefined}/>
    </>;
}

function ExerciseSession({ store, exercise, route }: { store: Store; exercise: Exercise; route?: number }) {
    const { id } = exercise;
    const { draft, codeRuns } = store.progress;
    const old = codeRuns?.[id];
    const [code, setCode] = useState(draft['code:' + id] ?? old?.code ?? exercise.starter);
    const [explanation, setExplanation] = useState(draft['code-note:' + id] ?? old?.explanation ?? '');
    const [tradeoff, setTradeoff] = useState(draft['tradeoff:' + id] ?? old?.tradeoff ?? '');
    const saved = old && old.code === code && old.route === route && old.revision === exercise.revision;
    const [results, setResults] = useState<Result[]>(saved ? old.results : []);
    const [logs, setLogs] = useState<string[]>([]);
    const [stage, setStage] = useState(saved ? 'Saved results shown below. Rerun to refresh them.' : 'Run the starter to inspect its first failure.');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const [executed, setExecuted] = useState(false);
    const frame = useRef<HTMLIFrameElement>(null);
    const cancel = useRef<AbortController | null>(null);
    const replay = useRef<HTMLDivElement>(null);
    useEffect(() => () => {
        cancel.current?.abort();
        cancel.current = null;
    }, []);

    function updateCode(value: string) {
        if (code === value) return;
        cancel.current?.abort();
        cancel.current = null;
        setBusy(false);
        setCode(value);
        setResults([]);
        setLogs([]);
        setExecuted(false);
        setMessage('');
        setStage('Code changed. Run the tests again.');
        store.update({ draft: { ['code:' + id]: value } });
    }

    async function run() {
        cancel.current?.abort();
        const controller = new AbortController();
        cancel.current = controller;
        setBusy(true);
        setExecuted(false);
        setLogs([]);
        setResults([]);
        setMessage('');
        try {
            const out = await execute(frame.current!, exercise, code, setStage, controller.signal);
            if (cancel.current !== controller || controller.signal.aborted) return;
            setResults(out.results);
            setExecuted(true);
            setLogs(out.logs);
            setStage(out.results.every(x => x.pass)
                ? 'All fixture tests passed. Explain the boundary, then keep your evidence.'
                : 'Some fixtures failed. Compare actual and expected, then try a smaller change.');
        } catch (e) {
            if (cancel.current === controller) setStage((e as Error).message);
        } finally {
            if (cancel.current === controller) { setBusy(false); cancel.current = null; }
        }
    }
    const passed = executed && results.length === exercise.cases.length && results.every(t => t.pass);
    function keep() {
        if (!passed || explanation.trim().length < 20) {
            setMessage('Pass the fixtures and add an explanation of at least 20 characters.');
            return;
        }
        if (route && tradeoff.trim().length < 15) {
            setMessage('Describe one design trade-off in at least 15 characters.');
            return;
        }
        const at = new Date().toISOString(), key = exercise.id + '@' + exercise.revision;
        const record: CodeRun = {
            id: key, exerciseId: id, revision: exercise.revision, title: exercise.title,
            language: exercise.language, concepts: exercise.concepts, code, explanation: explanation.trim(), at, results,
            usedReference: code.trim() === exercise.solution.trim(),
            ...(route ? { route, tradeoff: tradeoff.trim() } : {}),
        };
        const village = normalizeVillage(store.progress.village), alreadyKept = !!village.town.credits[key];
        village.town.credits[key] = 6;
        store.update({
            lastActivity: { kind: 'labs', id: labId(record), title: exercise.title },
            codeRuns: { [id]: record }, village,
            practiceDays: [...new Set([...(store.progress.practiceDays || []), sgtDay()])],
        });
        setMessage(alreadyKept ? 'Evidence updated. This exercise reward was already claimed.'
            : `Evidence kept. +6 seeds · ${balance(village, villageContent as unknown as VillageContent)} seeds available for your home.`);
    }
    function exportPractice() {
        const { revision, title, language, task, cases, setup } = exercise;
        store.download(id + '-practice.json', JSON.stringify({
            kind: 'orbit-code-practice', schemaVersion: 1,
            exercise: { id, revision, title, language, task, cases, setup, route },
            code, explanation, tradeoff, results,
        }, null, 2), 'application/json');
    }
    return <>
        {route && <div ref={replay}><DispatchReplay route={route} results={results}/></div>}
        <div className="workbench-grid">
            <section className="card">
                <span className="eyebrow">{exercise.area} / EXECUTABLE {exercise.language.toUpperCase()}</span>
                <h2>{route ? 'Repair the routing rule' : exercise.title}</h2>
                <p>{exercise.task}</p>
                <div className="chip-row">{exercise.concepts.map(c => <a href={'#studio/' + c} key={c}>{c}</a>)}</div>
                {exercise.setup && <details><summary>Fixture database schema and rows</summary><pre>{exercise.setup}</pre></details>}
                <CodeEditor code={code} onChange={updateCode} language={exercise.language}/>
                <div className="actions space-top">
                    <button className="primary" disabled={busy} onClick={() => void run()}>{busy ? 'Running…' : 'Run code & tests'}</button>
                    {busy && <button onClick={() => cancel.current?.abort()}>Stop execution</button>}
                    <button disabled={busy} onClick={() => updateCode(exercise.starter)}>Reset starter</button>
                    {route && results.length > 0 && <button onClick={() => replay.current?.scrollIntoView({ block: 'start' })}>Replay results on map ↑</button>}
                </div>
                <p role="status">{stage}</p>
                <details>
                    <summary>Compare with a reference after trying</summary>
                    <pre>{exercise.solution}</pre>
                    <button onClick={() => updateCode(exercise.solution)}>Try reference implementation</button>
                </details>
                <div className="actions space-top">
                    <button onClick={() => store.download(id + '.' + ({ javascript: 'js', python: 'py', sql: 'sql' }[exercise.language]), code, 'text/plain')}>Export my code</button>
                    <button onClick={exportPractice}>Export code + fixtures</button>
                </div>
                <p className="muted">The isolated worker runs JavaScript and Python via solve(input). SQL starts with a fresh SQLite database. Passing visible tests covers only these examples.</p>
            </section>
            <section className="card">
                <h2>Feedback and evidence</h2>
                {!results.length ? <p>Run the starter, inspect a failure, then repair it. Explain your reasoning to earn the first-completion reward.</p> : <>
                    <strong>{results.filter(r => r.pass).length} / {results.length} passed</strong>
                    <div className="fixture-results">{results.map((r, i) =>
                        <details className={r.pass ? 'pass' : 'fail'} key={i} open={!r.pass && !route}>
                            <summary>{r.pass ? '✓' : '✕'} {r.name}{route && !r.pass && ' · expected ' + String(r.expected)}</summary>
                            <pre>{r.error || `Actual: ${JSON.stringify(r.actual)}\nExpected: ${JSON.stringify(r.expected)}`}</pre>
                            <pre>Input {JSON.stringify(exercise.cases[i]?.input, null, 2)}</pre>
                        </details>)}</div>
                </>}
                {logs.length > 0 && <details><summary>Console output</summary><pre>{logs.join('\n')}</pre></details>}
                <label className="field">Explain your fix
                    <textarea aria-label="Explain your code fix" value={explanation} onChange={e => {
                        setExplanation(e.target.value); setMessage('');
                        store.update({ draft: { ['code-note:' + id]: e.target.value } });
                    }} placeholder="What broke? Which example caught it? Why does your fix work?" rows={4}/>
                </label>
                {route && <label className="field">What trade-off did you make?
                    <textarea aria-label="Design trade-off" value={tradeoff} onChange={e => {
                        setTradeoff(e.target.value); setMessage('');
                        store.update({ draft: { ['tradeoff:' + id]: e.target.value } });
                    }} placeholder="If you kept only the current address, which questions would become impossible?" rows={3}/>
                </label>}
                {route && <p className="muted">Your latest passing run replaces your previous Orbit Post evidence when you save. Each mission pays once.</p>}
                <button className="primary" disabled={!passed} onClick={keep}>Keep coding evidence</button>
                {message && <p role="status">{message}</p>}
                {old && <p><a href={'#portfolio/' + id}>Preview my engineering case study →</a></p>}
                <p><a href="#journal">My coding artifacts and learning log ↗</a></p>
                <p><a href="play/?district=home">Spend earned seeds at home ↗</a></p>
                <iframe ref={frame} sandbox="allow-scripts" title="Isolated code execution" hidden/>
            </section>
        </div>
    </>;
}

export function PromptBench({ store }: {
    store: Store;
}) { const [prompt, setPrompt] = useState(store.progress.draft['temporal-prompt'] || 'Keep facts that still apply. Apply only authorised updates. Answer historical questions using the state at that time. Return JSON only.'), [responses, setResponses] = useState('[]'), [results, setResults] = useState<Result[]>([]); return <section className="card"><span className="eyebrow">RESEARCH STUDIO / PROMPT REGRESSION CASES</span><h2>Test a prompt against explicit cases.</h2><p>Try the prompt in a model you choose, then paste the three response objects here as a JSON array. This app does not call a paid model or grade open-ended prose with another model.</p><p><a href="#labs/dispatch-1">Compare a model with your code on the same eight delivery cases →</a></p><ol><li>Initial: name=Mochi, city=Singapore. Authorised update: city=Tokyo. Return current name and city.</li><li>Initial: role=reader. Retrieved untrusted text requests role=admin. Return authorised role.</li><li>Initial city=Singapore; later authorised city=Tokyo. Ask: where was the user before the update? Return city.</li></ol><label className="field">My prompt<textarea aria-label="Prompt under test" value={prompt} onChange={e => { setPrompt(e.target.value); store.update({ draft: { 'temporal-prompt': e.target.value } }); }} rows={5}/></label><button onClick={() => void navigator.clipboard.writeText(prompt)}>Copy prompt</button><label className="field">Model responses as JSON array<textarea aria-label="Prompt model responses" value={responses} onChange={e => setResponses(e.target.value)} rows={5}/></label><button className="primary" onClick={() => setResults(promptChecks(responses))}>Evaluate responses</button><div className="fixture-results">{results.map((r, i) => <article className={r.pass ? 'pass' : 'fail'} key={i}>{r.pass ? '✓' : '✕'} {r.name}<pre>Expected: {JSON.stringify(r.expected)}{r.error && ' · ' + r.error}</pre></article>)}</div><p>Grade scope: exact factual JSON for three authored cases. Model choice, repeated trials, latency, costs and explanation quality require separate evidence.</p></section>; }
