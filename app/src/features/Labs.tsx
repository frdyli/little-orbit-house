import { useEffect, useState } from 'react';
import type { Data, Item, Track, District } from '../types';
import type { Store } from '../ui';
import { External, Empty, Dialog, Heading, date, checkedTime, number } from '../ui';
import { webhookSimulation, workflowSimulation, latencySimulation } from '../lib';
export function Labs({ store, initial }: {
    store: Store;
    initial?: string;
}) {
    const [lab, setLab] = useState(initial || 'webhooks'), [duplicates, setDuplicates] = useState(2), [idempotent, setIdempotent] = useState(false), [crash, setCrash] = useState(true), [workers, setWorkers] = useState(2), [cache, setCache] = useState(20), [arrival, setArrival] = useState(20);
    useEffect(() => { setLab(['webhooks', 'workflow', 'latency'].includes(initial || '') ? initial! : 'webhooks'); }, [initial]);
    const webhook = webhookSimulation(duplicates, idempotent), flow = workflowSimulation(crash, idempotent), latency = latencySimulation(workers, cache, arrival);
    const events = lab === 'webhooks' ? webhook.events : flow.events;
    return <>
    <Heading eyebrow="THE EXPERIMENT GARDEN" title="What if you changed just one thing?">Small, deterministic simulations that make a design choice visible. No model calls or external actions.</Heading>
    <section className="card next-step"><div><h2>More than three experiments.</h2><p>Foundation packs and discovered repositories generate concept flows and manifest maps through reusable renderers. These three deeper simulators remain available below.</p></div><a className="primary" href="#studio">Explore data-driven activities →</a></section><div className="space-top"/><div className="tabs">{[['webhooks', '↻ Webhook replay'], ['workflow', '⌘ Agent recovery'], ['latency', '⌁ Tail latency']].map(([key, name]) => <a href={`#labs/${key}`} className={lab === key ? 'active' : ''} key={key}>{name}</a>)}</div>
    <div className="lab-layout">
      <section className="card controls">
        <span className="pill">SIMULATED · IN YOUR BROWSER</span>
        <h2>{lab === 'webhooks' ? 'A payment arrived twice.' : lab === 'workflow' ? 'The tool worked. Then we crashed.' : 'The average looks fine. Does p99?'}</h2>{lab === 'webhooks' ? <>
          <p>Two unique $10 events arrive, followed by repeated deliveries of the first event.</p>
          <label className="field">Duplicate deliveries: {duplicates}<input aria-label="Duplicate deliveries" type="range" min="0" max="8" value={duplicates} onChange={e => setDuplicates(+e.target.value)}/>
          </label>
        </> : lab === 'workflow' ? <>
          <p>A synthetic agent retrieves records, validates them, creates a ticket and checkpoints completion.</p>
          <label className="check">
            <input type="checkbox" checked={crash} onChange={e => setCrash(e.target.checked)}/>Crash after tool effect, before checkpoint</label>
        </> : <>
          <p>500 arrivals, a fixed random seed, 2ms cache hits, 25–55ms service and occasional slow work. Queue time is included.</p>{[['Workers', workers, 1, 8, setWorkers], ['Cache hit %', cache, 0, 90, setCache], ['Arrival interval (ms)', arrival, 5, 80, setArrival]].map(([label, value, min, max, fn]) => <label className="field" key={String(label)}>{String(label)}: {String(value)}<input aria-label={String(label)} type="range" min={Number(min)} max={Number(max)} value={Number(value)} onChange={e => (fn as (v: number) => void)(+e.target.value)}/>
          </label>)}</>}{lab !== 'latency' && <label className="check switch">
            <input aria-label="Use a stable idempotency key" type="checkbox" checked={idempotent} onChange={e => setIdempotent(e.target.checked)}/>Use a stable idempotency key</label>}<p className="muted">Predict the outcome before changing the control. Then explain why it changed.</p>
        <a href={`#learn/${lab === 'webhooks' ? 'replay-safe-api' : lab === 'workflow' ? 'durable-agent-effects' : 'tail-latency'}`}>Read the worked lesson →</a>
      </section>
      <section className="card results" aria-live="polite">{lab === 'latency' ? <>
        <div className="metric-row">{[['p50', latency.p50], ['p95', latency.p95], ['p99', latency.p99]].map(([label, v]) => <div key={label}>
          <strong>{v}<small>ms</small>
          </strong>
          <span>{label}</span>
        </div>)}</div>
        <svg className="latency-chart" viewBox="0 0 600 200" role="img" aria-label="Response time of 500 simulated requests">
          <line x1="0" y1="185" x2="600" y2="185" stroke="#b7c2b1"/>
          <polyline fill="none" stroke="#687b65" strokeWidth="1.5" points={latency.samples.map((n, i) => `${i * 600 / 499},${185 - n / Math.max(...latency.samples) * 170}`).join(' ')}/>
        </svg>
        <p>Request number → · y-axis normalized to the slowest request in this run.</p>
        <p>Simulated throughput: <b>{latency.throughput} requests/s</b>. This is not a provider benchmark or load test of a deployed service.</p>
        <h3>What to notice</h3>
        <p>When arrivals outpace service, queueing amplifies the tail. Compare p99 with p50 as you add workers or cache hits.</p>
      </> : <>
        <div className={'outcome ' + ((lab === 'webhooks' ? webhook.correct : flow.correct) ? 'good' : 'bad')}>
          <small>{lab === 'webhooks' ? 'APPLIED TOTAL · EXPECTED $20' : 'TOOL EFFECTS · EXPECTED 1'}</small>
          <strong>{lab === 'webhooks' ? `$${webhook.total}` : flow.effects}</strong>
          <p>{(lab === 'webhooks' ? webhook.correct : flow.correct) ? 'One intended effect per operation.' : 'The retry repeated an external effect.'}</p>
        </div>
        <ol className="event-trace">{events.map((e, i) => <li key={i}>
          <span>{String(i + 1).padStart(2, '0')}</span>
          <div>
            <b>{e.step}</b>
            <p>{e.detail}</p>
          </div>
          <code>{lab === 'webhooks' ? '$' : ''}{e.effect}</code>
        </li>)}</ol>
        <p className="muted">This sketch assumes an atomic deduplication check. A real implementation needs transaction boundaries, unique constraints, provider guarantees and concurrency tests.</p>
      </>}</section>
    </div>
    <section className="card reflection">
      <label className="field">What changed, and why?<textarea value={store.progress.notes[`lab-${lab}`] || ''} onChange={e => store.update({ notes: { [`lab-${lab}`]: e.target.value }, lastActivity: { kind: 'labs', id: lab, title: 'Your ' + lab + ' experiment' } })} placeholder="My prediction was… The trace showed… I would test…"/>
      </label>
      <small>Autosaved on this browser. A useful case study includes the assumptions and a result that can be reproduced.</small>
    </section>
  </>;
}
