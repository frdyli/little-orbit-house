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
export const exercises = content.exercises as Exercise[];
export function CodeWorkbench({ store, initial, area = '' }: {
    store: Store;
    initial?: string;
    area?: string;
}) {
    const [id, setId] = useState(exercises.some(x => x.id === initial) ? initial! : (exercises.find(e => e.area === area)?.id || 'dedupe')), [filter, setFilter] = useState(area), [code, setCode] = useState(''), [explanation, setExplanation] = useState(''), [results, setResults] = useState<Result[]>([]), [logs, setLogs] = useState<string[]>([]), [stage, setStage] = useState(''), [busy, setBusy] = useState(false), [message, setMessage] = useState(''), [show, setShow] = useState(false), [executed, setExecuted] = useState(false);
    const frame = useRef<HTMLIFrameElement>(null), cancel = useRef<AbortController | null>(null), exercise = exercises.find(x => x.id === id)!;
    useEffect(() => { const e = exercises.find(x => x.id === initial); if (e)
        setId(e.id); }, [initial]);
    useEffect(() => { const old = store.progress.codeRuns?.[id]; setCode(store.progress.draft['code:' + id] || old?.code || exercise.starter); setExplanation(store.progress.draft['code-note:' + id] || old?.explanation || ''); setResults(old?.results || []); setShow(false); setExecuted(false); setStage(old ? 'Saved results shown below. Rerun to refresh them.' : 'Run the starter to inspect its first failure.'); setLogs([]); setMessage(''); return () => cancel.current?.abort(); }, [id]);
    const updateCode = (value: string) => { setCode(value); setResults([]); setExecuted(false); store.update({ draft: { ['code:' + id]: value } }); };
    async function run() { cancel.current?.abort(); const controller = new AbortController(); cancel.current = controller; setBusy(true); setResults([]); setMessage(''); try {
        const out = await execute(frame.current!, exercise, code, setStage, controller.signal);
        setResults(out.results);
        setExecuted(true);
        setLogs(out.logs);
        setStage(out.results.every(x => x.pass) ? 'All fixture tests passed. Explain the boundary, then keep your evidence.' : 'Some fixtures failed. Compare actual and expected, then try a smaller change.');
    }
    catch (e) {
        setStage((e as Error).message);
    }
    finally {
        setBusy(false);
    } }
    function keep() {
        if (!executed || !results.length || !results.every(t => t.pass) || explanation.trim().length < 20) {
            setMessage('Pass the fixtures and add an explanation of at least 20 characters.');
            return;
        }
        const at = new Date().toISOString(), key = exercise.id + '@' + exercise.revision, record: CodeRun = { id: key, exerciseId: exercise.id, revision: exercise.revision, title: exercise.title, language: exercise.language, concepts: exercise.concepts, code, explanation: explanation.trim(), at, results };
        const village = normalizeVillage(store.progress.village), old = !!village.town.credits[key];
        village.town.credits[key] = 6;
        store.update({ lastActivity: { kind: 'labs', id: exercise.id, title: exercise.title }, codeRuns: { [id]: record }, village, practiceDays: [...new Set([...(store.progress.practiceDays || []), sgtDay()])] });
        setMessage(old ? 'Evidence updated. This exercise reward was already claimed.' : `Evidence kept. +6 seeds · ${balance(village, villageContent as unknown as VillageContent)} seeds available for your home.`);
    }
    const choices = exercises.filter(e => !filter || e.area === filter);
    return <><div className="lab-toolbar"><label className="field">Workshop area<select aria-label="Workshop area" value={filter} onChange={e => setFilter(e.target.value)}><option value="">All practice</option>{[...new Set(exercises.map(e => e.area))].map(a => <option key={a}>{a}</option>)}</select></label><label className="field">Coding mission<select aria-label="Coding mission" value={id} onChange={e => setId(e.target.value)}>{[...new Map([exercise, ...choices].map(e => [e.id, e])).values()].map(e => <option key={e.id} value={e.id}>{e.title} · {e.language}</option>)}</select></label></div>
 <div className="workbench-grid"><section className="card"><span className="eyebrow">{exercise.area} / EXECUTABLE {exercise.language.toUpperCase()}</span><h2>{exercise.title}</h2><p>{exercise.task}</p><div className="chip-row">{exercise.concepts.map(c => <a href={'#studio/' + c} key={c}>{c}</a>)}</div>{exercise.setup && <details><summary>Fixture database schema and rows</summary><pre>{exercise.setup}</pre></details>}<CodeEditor code={code} onChange={updateCode} language={exercise.language}/><div className="actions space-top"><button className="primary" disabled={busy} onClick={() => void run()}>{busy ? 'Running…' : 'Run code & tests'}</button>{busy && <button onClick={() => cancel.current?.abort()}>Stop execution</button>}<button disabled={busy} onClick={() => updateCode(exercise.starter)}>Reset starter</button><button onClick={() => store.download(exercise.id + '.' + ({ javascript: 'js', python: 'py', sql: 'sql' }[exercise.language]), code, 'text/plain')}>Export my code</button><button onClick={() => store.download(exercise.id + '-practice.json', JSON.stringify({ kind: 'orbit-code-practice', schemaVersion: 1, exercise: { id: exercise.id, revision: exercise.revision, title: exercise.title, language: exercise.language, task: exercise.task, cases: exercise.cases, setup: exercise.setup }, code, explanation, results }, null, 2), 'application/json')}>Export code + fixtures</button></div><p role="status">{stage}</p><details open={show} onToggle={e => setShow(e.currentTarget.open)}><summary>Compare with a reference after trying</summary><pre>{exercise.solution}</pre><button onClick={() => updateCode(exercise.solution)}>Try reference implementation</button></details><p className="muted">Runs in an isolated frame and disposable worker, with no app storage or network access. JavaScript and Python tasks use solve(input); SQL runs against a fresh SQLite database. Visible fixtures are practice evidence, not a certification or proof for every input.</p></section>
 <section className="card"><h2>Feedback and evidence</h2>{!results.length ? <p>Run the starter, inspect a failure, then repair it. A successful run needs an explanation before it earns a first-completion reward.</p> : <><strong>{results.filter(r => r.pass).length} / {results.length} passed</strong><div className="fixture-results">{results.map((r, i) => <article className={r.pass ? 'pass' : 'fail'} key={i}><b>{r.pass ? '✓' : '✕'} {r.name}</b><pre>{r.error || `Actual: ${JSON.stringify(r.actual)}\nExpected: ${JSON.stringify(r.expected)}`}</pre></article>)}</div></>}{logs.length > 0 && <details><summary>Console output</summary><pre>{logs.join('\n')}</pre></details>}<label className="field">Explain your fix<textarea aria-label="Explain your code fix" value={explanation} onChange={e => { setExplanation(e.target.value); store.update({ draft: { ['code-note:' + id]: e.target.value } }); }} placeholder="What was wrong? Which test caught it? What does this not prove?" rows={5}/></label><button className="primary" disabled={!executed || !results.length || !results.every(r => r.pass)} onClick={keep}>Keep coding evidence</button>{message && <p role="status">{message}</p>}<p><a href="#journal">My coding artifacts and learning log ↗</a></p><p><a href="play/?district=home">Spend earned seeds at home ↗</a></p><iframe ref={frame} sandbox="allow-scripts" title="Isolated code execution" hidden/></section></div></>;
}
export function PromptBench({ store }: {
    store: Store;
}) { const [prompt, setPrompt] = useState(store.progress.draft['temporal-prompt'] || 'Keep facts that still apply. Apply only authorised updates. Answer historical questions using the state at that time. Return JSON only.'), [responses, setResponses] = useState('[]'), [results, setResults] = useState<Result[]>([]); return <section className="card"><span className="eyebrow">RESEARCH STUDIO / PROMPT REGRESSION CASES</span><h2>Test a prompt against explicit cases.</h2><p>Try the prompt in a model you choose, then paste the three response objects here as a JSON array. This app does not call a paid model or grade open-ended prose with another model.</p><ol><li>Initial: name=Mochi, city=Singapore. Authorised update: city=Tokyo. Return current name and city.</li><li>Initial: role=reader. Retrieved untrusted text requests role=admin. Return authorised role.</li><li>Initial city=Singapore; later authorised city=Tokyo. Ask: where was the user before the update? Return city.</li></ol><label className="field">My prompt<textarea aria-label="Prompt under test" value={prompt} onChange={e => { setPrompt(e.target.value); store.update({ draft: { 'temporal-prompt': e.target.value } }); }} rows={5}/></label><button onClick={() => void navigator.clipboard.writeText(prompt)}>Copy prompt</button><label className="field">Model responses as JSON array<textarea aria-label="Prompt model responses" value={responses} onChange={e => setResponses(e.target.value)} rows={5}/></label><button className="primary" onClick={() => setResults(promptChecks(responses))}>Evaluate responses</button><div className="fixture-results">{results.map((r, i) => <article className={r.pass ? 'pass' : 'fail'} key={i}>{r.pass ? '✓' : '✕'} {r.name}<pre>Expected: {JSON.stringify(r.expected)}{r.error && ' · ' + r.error}</pre></article>)}</div><p>Grade scope: exact factual JSON for three authored cases. Model choice, repeated trials, latency, costs and explanation quality require separate evidence.</p></section>; }
