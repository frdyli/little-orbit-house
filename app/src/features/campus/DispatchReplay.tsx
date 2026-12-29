import { useEffect, useRef, useState } from 'react';
import {
  destination, dispatchCases, dispatchId, gradeModel, modelPrompt, nextRoute,
  policies, stops, type Policy, type Stop,
} from '../../domain/campus/dispatch';
import type { Result } from '../../domain/campus/labs';
import { Messages, ShareParcel } from './OrbitPost';
import { ParcelMap } from './ParcelMap';

type Method = Policy | 'code' | 'model';
const methods = Object.keys(policies) as Policy[];

export function DispatchReplay({ route, results }: { route: number; results: Result[] }) {
  const cases = dispatchCases(route);
  const [method, setMethod] = useState<Method>('arrival');
  const [index, setIndex] = useState(2);
  const [raw, setRaw] = useState('');
  const [error, setError] = useState('');
  const [model, setModel] = useState<Result[]>([]);
  const prompt = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);
  const options = [
    ...methods.map(key => ({
      key, label: policies[key], answers: cases.map(c => destination(c.input, key)),
    })),
    ...(results.length ? [{ key: 'code' as const, label: 'Your code', answers: results.map(r => r.actual) }] : []),
    ...(model.length ? [{ key: 'model' as const, label: 'Model reply', answers: model.map(r => r.actual) }] : []),
  ];
  const selected = options.find(row => row.key === method) ?? options[0];
  const { input, expected, why } = cases[index];
  const answer = selected.answers[index];
  const stop = stops.includes(answer as Stop) ? answer as Stop : undefined;
  const matches = stop === expected;

  useEffect(() => {
    if (results.length) {
      setMethod('code');
      const firstMiss = results.findIndex(r => !r.pass);
      setIndex(firstMiss < 0 ? 2 : firstMiss);
    }
  }, [results]);

  function compare() {
    try {
      const graded = gradeModel(cases, raw);
      setError('');
      setModel(graded);
      setMethod('model');
      const miss = graded.findIndex(r => !r.pass);
      setIndex(miss === -1 ? 2 : miss);
    } catch (e) { setError((e as Error).message); }
  }
  async function copyPrompt() {
    if (!prompt.current) return;
    try { await navigator.clipboard.writeText(prompt.current.value); setCopied(true); }
    catch { prompt.current.select(); }
  }
  return <section className="post-lab" aria-label="Orbit Post replay">
    <div className="post-heading">
      <div>
        <div className="post-kicker"><span>✉ &nbsp; Orbit Post</span> Parcel {String(route).padStart(2,'0')}</div>
        <h2>Can a late message undo a move?</h2>
      </div>
      <div className="actions">
        <ShareParcel route={route}/>
        <a href={'#home/' + dispatchId(nextRoute(route))}>Next parcel ↻</a>
      </div>
    </div>
    <p>Compare delivery rules on the same eight cases. Pick a rule, then step through the messages. The map follows that rule.</p>
    <div className="post-methods" role="group" aria-label="Delivery rule">
      {options.map(row => <button key={row.key} aria-pressed={selected.key === row.key} onClick={() => setMethod(row.key)}>
        {row.label} <strong>{row.answers.filter((a,i) => a === cases[i].expected).length}/{cases.length}</strong>
      </button>)}
    </div>
    <div className="post-replay">
      <div className="post-desk">
        <div className="post-step">
          <button aria-label="Previous case" disabled={!index} onClick={() => setIndex(index - 1)}>←</button>
          <select aria-label="Trace case" value={index} onChange={e => setIndex(Number(e.target.value))}>
            {cases.map((c,i) => <option key={c.name} value={i}>{i + 1} / {cases.length} · {c.name}</option>)}
          </select>
          <button aria-label="Next case" disabled={index === cases.length - 1} onClick={() => setIndex(index + 1)}>→</button>
        </div>
        <div className="post-tally">Start at {input.initial} <b>As of v{input.asOf}</b></div>
        <Messages input={input}/>
        <div aria-live="polite" className={'post-outcome ' + (matches ? 'pass' : 'fail')}>
          <strong>{matches ? '✓ ' : '✕ '}{selected.label} → {stop ?? 'Invalid output'}</strong>
          <div>Expected {expected}. {why}</div>
        </div>
        <button className="primary" onClick={() => document.querySelector<HTMLElement>('.code-editor [contenteditable]')?.focus()}>Edit the JavaScript ↓</button>
      </div>
      <ParcelMap active={stop}/>
    </div>
    <div className="post-extras">
      <details>
        <summary>Why this happens in real systems</summary>
        <p>Payment webhooks can arrive out of order or more than once. An agent can also hear an old fact after a correction. Separate when you learned something from when it became true.</p>
        <p>This puzzle assumes one trusted source assigns a unique version to each change. Keep the highest approved version for cheap current reads. For historical questions you also need a log or snapshots. A single current address loses that history.</p>
        <p>Real Stripe events have a different contract. Deduplicate by event ID and retrieve the object when needed. Timestamps alone can tie.</p>
        <div className="actions">
          <a href="https://docs.stripe.com/webhooks#event-ordering" target="_blank" rel="noreferrer">Stripe delivery rules ↗</a>
          <a href="#labs/webhooks">Simulate duplicate payments →</a>
          <a href="#labs/temporal">Try agent memory →</a>
        </div>
      </details>
      <details className="post-comparison">
        <summary>Compare a model on these cases</summary>
        <p>Copy the synthetic inputs to a model of your choice. Paste its reply below. The prompt excludes your code and notes. No API calls are made by Orbit.</p>
        <textarea ref={prompt} readOnly rows={4} aria-label="Parcel evaluation prompt" value={modelPrompt(cases)} onFocus={e => e.target.select()}/>
        <button onClick={copyPrompt}>{copied ? 'Prompt copied ✓' : 'Copy test prompt'}</button>
        <label className="field">Model reply<textarea aria-label="Model reply" rows={3} value={raw} onChange={e => { setRaw(e.target.value); setModel([]); setError(''); }} placeholder='["Library", …]'/></label>
        <button className="primary" onClick={compare}>Compare on map</button>
        {error && <p role="alert">{error}</p>}
        {model.length > 0 && <p aria-live="polite">Model matched {model.filter(t => t.pass).length}/{model.length}. Switch rules above to compare with your code. This grades one reply by exact stop name.</p>}
      </details>
    </div>
  </section>;
}
