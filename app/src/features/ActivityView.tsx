import { useEffect,useState } from 'react';
import type { Activity,Curriculum,LearningEntry } from '../domain/learning';
import { reviewEntry,startEntry } from '../domain/learning';
import type { Store } from '../ui';
import { External,Heading } from '../ui';
export function ConceptFlow({ activity }: {
  activity: Activity;
}) {
  const [step, setStep] = useState(0); useEffect(() => setStep(0), [activity.id]); const steps = activity.recipe.steps; return <section className="card flow-exhibit">
    <div className="eyebrow">{activity.recipe.kind === 'dependencies' ? 'MANIFEST RELATIONSHIPS · NOT A VERIFIED CALL GRAPH' : 'INTERACTIVE CONCEPT MODEL'}</div>
    <h2>{activity.recipe.kind === 'dependencies' ? 'What does this repository declare?' : 'Walk through the idea.'}</h2>
    <label className="field inline-field">Inspect a stage or dependency<select aria-label="Inspect an activity stage" value={step} onChange={e=>setStep(+e.target.value)}>{steps.map((s,i)=><option value={i} key={i}>{i+1}. {s.label}</option>)}</select></label><svg viewBox={'0 0 650 '+((activity.recipe.kind==='dependencies'?90:30)+Math.ceil(steps.length/4)*65)} role="img" aria-label="Interactive activity concept visualization">{activity.recipe.kind === 'dependencies' && <g>
      <rect x="240" y="5" width="170" height="35" rx="10" fill="#d2dfc4" />
      <text x="325" y="27" textAnchor="middle" fontSize="11" fill="#536a48">Repository manifest</text>
    </g>}{steps.map((s, i) => {
      const perRow = 4, row = Math.floor(i / perRow), col = i % perRow, x = 20 + col * 160, y = (activity.recipe.kind === 'dependencies' ? 80 : 25) + row * 65; return <g key={i} role="button" tabIndex={0} aria-label={`Inspect ${s.label}`} onClick={() => setStep(i)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setStep(i);
        }
      }}>{activity.recipe.kind === 'dependencies' && <line x1="325" y1="40" x2={x + 61} y2={y} stroke="#afbea1" />}{activity.recipe.kind !== 'dependencies' && col > 0 && <path d={`M ${x - 36} ${y + 21} h 30`} stroke="#a0b58b" strokeWidth="2" />}<rect x={x} y={y} width="122" height="43" rx="12" fill={i === step ? '#708563' : '#e4eadb'} />
        <text x={x + 61} y={y + 25} textAnchor="middle" fontSize="11" fill={i === step ? 'white' : '#52684a'}>{s.label.length > 18 ? s.label.slice(0, 17) + '…' : s.label}</text>
      </g>;
    })}</svg>
    <div className="flow-inspector" aria-live="polite">
      <b>{step + 1}. {steps[step]?.label}</b>
      <p>{steps[step]?.detail}</p>
    </div>
    <div className="actions">
      <button className="secondary" onClick={() => setStep(Math.max(0, step - 1))} disabled={!step}>← Previous stage</button>
      <button className="primary" onClick={() => setStep(Math.min(steps.length - 1, step + 1))} disabled={step === steps.length - 1}>Next stage →</button>
    </div>
    <p className="muted">The diagram is generated from the activity data. It does not execute repository code, provision cloud resources or make model calls.</p>
  </section>;
}
export function ActivityView({ activity, curriculum, store }: {
  activity: Activity;
  curriculum: Curriculum;
  store: Store;
}) {
  const [tab, setTab] = useState('understand'), [answer, setAnswer] = useState(''), [revealed, setRevealed] = useState(false), [message, setMessage] = useState('');
  const entry = store.progress.journal[activity.id];
  const displayed = entry?.activity || activity;
  const changed = !!entry && entry.revision !== activity.revision;
  useEffect(() => { setTab('understand'); setAnswer(''); setRevealed(false); setMessage(''); }, [activity.id]);
  function save(patch: Partial<LearningEntry> = {}) { const base = store.progress.journal[activity.id] || startEntry(activity); store.update({ journal: { [activity.id]: { ...base, ...patch, updatedAt: new Date().toISOString() } }, lastActivity: { kind: 'studio', id: encodeURIComponent(activity.id), title: activity.title } }); }
  function rate(rating: 'again' | 'good' | 'easy') {
    try {
      const base = store.progress.journal[activity.id] || startEntry(activity);
      const next = reviewEntry(base, rating, answer, curriculum.review_intervals_days);
      save(next);
      setMessage('Recall saved. Next review: ' + new Date(next.review.due).toLocaleDateString('en-SG'));
      setAnswer('');
      setRevealed(false);
    }
    catch (error) {
      setMessage(String((error as Error).message));
    }
  }
  return <>
    <a className="back-link" href="#studio">← All foundations & fresh quests</a>
    <Heading eyebrow={displayed.kind === 'foundation' ? 'FOUNDATION PRACTICE GUIDE' : 'SOURCE-DERIVED LEARNING BRIEF'} title={displayed.title}>{displayed.provenance}</Heading>
    <div className="activity-toolbar">
      <span className="pill">revision {displayed.revision}</span>{entry ? <a href="#journal">In your private learning log ↗</a> : <button className="primary" onClick={() => save()}>Add to my learning log</button>}</div>{changed && <p className="notice">The source or guide has changed. Your log keeps the version you studied. <button className="text-button" onClick={() => save({ activity, revision: activity.revision, status: 'exploring', review: { due: new Date().toISOString(), interval: 0, repetitions: 0 }, versions: [...(entry?.versions || []), { at: new Date().toISOString(), activity: displayed }] })}>Adopt the current activity version</button>
      </p>}<div className="tabs" aria-label="Activity sections">{[['understand', 'Understand'], ['visualise', 'Visualise'], ['build', 'Build & explain'], ['recall', 'Recall & retain']].map(([key, label]) => <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</div>
    {tab === 'understand' && <div className="lesson-layout">
      <article className="lesson-body">
        <section>
          {entry?.notes.trim() && <div className="study-trial">
            <span className="brief-label">MY PRIVATE NOTE</span>
            <p style={{whiteSpace:'pre-wrap', overflowWrap:'anywhere'}}>{entry.notes}</p>
            <button className="text-button" onClick={() => setTab('build')}>Edit note & build →</button>
          </div>}
          <h2>The idea to investigate</h2>
          <p>{displayed.summary}</p>{displayed.source && <>
            <h3>Source excerpt</h3>
            <blockquote>{displayed.source.description}</blockquote>
            <small>{displayed.source.inspection?.commit_sha ? 'Pinned source clues at ' + displayed.source.inspection.commit_sha.slice(0, 10) : 'No pinned code inspection available. Verify the original source before making architecture claims.'}</small>
          </>}{entry?.versions?.length ? <details className="space-top">
            <summary>Earlier activity versions ({entry.versions.length})</summary>{entry.versions.map((v, i) => <section key={i}>
              <small>Revision {v.activity.revision} · retained {new Date(v.at).toLocaleDateString("en-SG")}</small>
              <p>{v.activity.summary}</p>
              <ul>{v.activity.sources.map(s => <li key={s.url}>
                <External url={s.url}>{s.label}</External>
              </li>)}</ul>
            </section>)}</details> : null}{displayed.example && <>
              <h3>A small worked sketch</h3>
              <pre>
                <code>{displayed.example}</code>
              </pre>
            </>}</section>
        <section>
          <h2>Your source trail</h2>
          <ul>{displayed.sources.map(s => <li key={s.url}>
            <External url={s.url}>{s.label}</External>
          </li>)}</ul>
          <p>Keep documented facts separate from an interpretation or a result you have not tested.</p>
        </section>
      </article>
      <aside className="card">
        <h3>{displayed.kind === 'foundation' ? 'Prerequisites' : 'Related foundations'}</h3>{displayed.concepts.length ? displayed.concepts.map(id => { const c = curriculum.concepts.find(x => x.id === id); return c ? <a className="list-link" href={'#studio/' + id} key={id}>{c.title} →</a> : null; }) : <p>Start with the programming and terminal guides if you are new to development.</p>}<a href="#studio">Browse the foundation map →</a>
      </aside>
    </div>}
    {tab === 'visualise' && <ConceptFlow activity={displayed} />}
    {tab === 'build' && <div className="two-grid">
      <section className="card">
        <h2>Make the smallest useful thing.</h2>
        <p>{displayed.build}</p>
        <ul>{displayed.checks.map(c => <li key={c}>{c}</li>)}</ul>
        <label className="field">Explain it in your own words<textarea aria-label="Explain it in your own words" value={entry?.notes || ''} onChange={e => save({ notes: e.target.value })} placeholder="Input → state → output. I chose this because… It fails when…" />
        </label>
        <label className="field">Evidence, result or project link<textarea aria-label="Evidence, result or project link" value={entry?.evidence || ''} onChange={e => save({ evidence: e.target.value })} placeholder="A test result, a link to your small repository, or a trace with assumptions…" />
        </label>
      </section>
      <section className="card">
        <h2>A record of practice.</h2>
        <p>Your status is self-reported. An explanation and evidence make the record useful when you return to it or write a portfolio case study.</p>
        <label className="field">Practice status<select aria-label="Practice status" value={entry?.status || 'exploring'} onChange={e => {
          const status = e.target.value as LearningEntry['status']; if (status === 'explained' && (!entry?.notes.trim() || !entry?.evidence.trim())) {
            setMessage('Add an explanation and evidence before marking this explained.');
            return;
          } save({ status }); setMessage('Practice status saved.');
        }}>
          <option value="exploring">Exploring</option>
          <option value="built">Built or tested an example</option>
          <option value="explained">Explained with evidence</option>
        </select>
        </label>
        <a className="primary" href="#journal">Open my learning log →</a>
        <p className="muted">Cloud tutorials and code exercises run on your own machine or provider account. This website stores the explanation, visualization and evidence.</p>
      </section>
    </div>}
    {tab === 'recall' && displayed.id.startsWith('village:') && <section className="card recall-card"><span className="eyebrow">YOUR CHECKED VILLAGE REVIEW</span><h2>Return to the recall garden.</h2><p>Your repair, delayed transfer check and growing sprout share one review schedule. Keep the explanation and evidence here, and do the checked review in your village.</p><a className="primary" href="play/?activity=recall">Open my recall garden →</a>{entry&&<p>Next review: {new Date(entry.review.due).toLocaleDateString('en-SG')}</p>}</section>}
    {tab === 'recall' && !displayed.id.startsWith('village:') && <section className="card recall-card">
      <span className="eyebrow">TRY TO RETRIEVE IT BEFORE REREADING</span>
      <h2>{displayed.recall}</h2>
      <label className="field">Your recall answer<textarea aria-label="Your recall answer" value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Write what you remember before revealing the source…" />
      </label>
      <button className="secondary" onClick={() => setRevealed(!revealed)} aria-expanded={revealed}>{revealed ? 'Hide source reminder' : 'Reveal source reminder'}</button>{revealed && <div className="reading-guide space-top">
        <p>{displayed.summary}</p>
        <ul>{displayed.checks.map(c => <li key={c}>{c}</li>)}</ul>
      </div>}<div className="actions space-top">
        <button onClick={() => rate('again')}>Again · 1 day</button>
        <button onClick={() => rate('good')}>Recalled with effort</button>
        <button onClick={() => rate('easy')}>Recalled easily</button>
      </div>
      <p className="muted">This is a simple configurable review schedule, not a validated model of your mastery. Ratings and recall answers stay private.</p>{entry && <small>Next review: {new Date(entry.review.due).toLocaleDateString('en-SG')} · {entry.recalls.length} recall attempts recorded</small>}</section>}{message && <p role="status" className="notice">{message}</p>}</>;
}
