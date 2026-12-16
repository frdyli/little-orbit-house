import { useState } from 'react';
import { learningLogMarkdown,sourceActivity,startEntry } from '../domain/learning';
import { sourceURL } from '../lib';
import type { Data,Item } from '../types';
import type { Store } from '../ui';
import { Dialog,Empty,Heading } from '../ui';
import {CodingArtifacts} from './campus/CodingArtifacts';
import { ToolUseCase } from './ToolNotebook';
export function Journal({ data, store }: {
  data: Data;
  store: Store;
}) {
  const [tab, setTab] = useState('all'), [query, setQuery] = useState(''), [title, setTitle] = useState(''), [url, setUrl] = useState(''), [goal, setGoal] = useState(''), [message, setMessage] = useState('');
  const entries = Object.values(store.progress.journal);
  const [trialItem,setTrialItem]=useState<Item|null>(null);
  const now = Date.now(), due = entries.filter(e => Date.parse(e.review.due) <= now);
  const visible = entries.filter(e => (tab !== 'due' || Date.parse(e.review.due) <= now) && (tab !== 'week' || Date.parse(e.updatedAt) >= now - 7 * 86400000) && `${e.title} ${e.notes} ${e.evidence}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => tab === 'due' ? a.review.due.localeCompare(b.review.due) : b.updatedAt.localeCompare(a.updatedAt));
  function add() {
    if (!title.trim() || sourceURL(url) === '#') {
      setMessage('Add a title and a public HTTPS learning source.');
      return;
    } const item: Item = { id: 'personal', title: title.trim(), url, description: goal.trim() || 'A source you chose for a personal learning goal.', category: 'Personal learning', resource_type: 'resource' }; const activity = sourceActivity(item, data.curriculum); if (!store.progress.journal[activity.id])
      store.update({ journal: { [activity.id]: startEntry(activity) } }); location.hash = 'studio/' + encodeURIComponent(activity.id);
  }
  return <>
    <Heading eyebrow="YOUR PRIVATE LEARNING LOG" title="Keep the work. Revisit the idea.">One home for foundations, new tools and your own learning sources. Turn practice into evidence and a portfolio story.</Heading>
    <CodingArtifacts store={store}/>
    <div className="stats">
      <div>
        <strong>{entries.length}</strong>
        <span>guide & source entries</span>
      </div>
      <div>
        <strong>{due.length}</strong>
        <span>ready for recall</span>
      </div>
      <div>
        <strong>{entries.filter(e => e.status === 'explained').length}</strong>
        <span>self-reported explanations</span>
      </div>
      <div>
        <strong>{entries.reduce((n, e) => n + e.recalls.length, 0)}</strong>
        <span>recall attempts</span>
      </div>
    </div>
    <div className="actions space-top">
      <button className="primary" onClick={() => store.download('orbit-learning-log.md', learningLogMarkdown(entries), 'text/markdown')}>Export learning log .md</button>
      <button className="secondary" onClick={store.backup}>Export full private backup</button>
      <label className="import-label secondary">Merge a backup<input aria-label="Merge a private backup" type="file" accept="application/json,.json" onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f)
          return; try {
            if (f.size > 4000000)
              throw Error('Backup exceeds the 4 MB limit.');
            store.restore(await f.text());
            setMessage('Backup merged. Existing notes and drafts were preserved; newer learning entries win.');
          }
        catch (error) {
          setMessage((error as Error).message);
        } e.target.value = '';
      }} />
      </label>
    </div>
    <p className="muted">Private means browser-local, not a signed-in cloud account. Export a backup to move devices. Imported textbooks have their own library backup on the My textbooks screen. Import merges entries instead of clearing your existing work.</p>{message && <p className="notice" role="status">{message}</p>}<div className="tabs">
      <button aria-pressed={tab === 'all'} onClick={() => setTab('all')}>All learning entries</button>
      <button aria-pressed={tab === 'due'} onClick={() => setTab('due')}>Recall queue ({due.length})</button>
      <button aria-pressed={tab === 'week'} onClick={() => setTab('week')}>My last 7 days</button>
    </div>
    <label className="search">
      <span>⌕</span>
      <input type="search" aria-label="Search my learning log" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a concept, an explanation or an experiment…" />
    </label>{!visible.length ? <Empty>{entries.length ? 'No entries match this view.' : 'Your log starts with one small experiment.'} <a href="#studio">Find a useful foundation →</a>
    </Empty> : <div className="two-grid space-top">{visible.map(e => <article className="card" key={e.id}>
      <span className="category">{e.kind} · {e.status} · revision {e.revision}</span>
      <h3>{e.title}</h3>
      <p className="clamp">{e.notes || e.activity.summary}</p>
      <small>Next recall {new Date(e.review.due).toLocaleDateString('en-SG')} · {e.recalls.length} attempts</small>
      <div className="card-bottom">
        <a href={'#studio/' + encodeURIComponent(e.id)}>Continue learning →</a>
        <button className="text-button" onClick={() => { store.update({ draft: { title: e.title, problem: 'Learning goal: ' + e.activity.build, design: e.notes, validation: e.evidence, results: 'Self-reported status: ' + e.status + '\nSource revision: ' + e.revision, next: e.activity.recall } }); location.hash = 'portfolio'; }}>Draft a case study ↗</button>
      </div>
    </article>)}</div>}
    {Object.keys(store.progress.toolTrials||{}).length>0&&<section className="space-top"><div className="section-title"><div><span className="eyebrow">DECISIONS YOU CAN REVISIT</span><h2>My tool trials</h2></div></div><div className="two-grid">{Object.values(store.progress.toolTrials||{}).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).map(t=><article className="card" key={t.url}><span className="pill">My decision: {t.decision}</span><h3>{t.title}</h3><p>{t.problem}</p><p>{t.result||'Trial evidence is still pending.'}</p><button className="text-button" onClick={()=>setTrialItem(data.items.find(i=>i.url===t.url)||{id:t.url,title:t.title,url:t.url,description:t.problem,category:'My tool trials',stars:t.snapshot.stars,license:t.snapshot.license,checked_at:t.snapshot.checkedAt})}>Revisit my decision →</button></article>)}</div></section>}
    {trialItem&&<Dialog title={trialItem.title} close={()=>setTrialItem(null)}><ToolUseCase item={trialItem} store={store}/></Dialog>}
    <section className="card space-top">
      <span className="eyebrow">YOUR CURIOSITY CAN GO BEYOND THIS CATALOGUE</span>
      <h2>Add your own learning source.</h2>
      <p>A programming language, a technical talk or a hobby guide can use the same explain → build → recall loop. This adds a private entry, not a public source.</p>
      <div className="two-grid">
        <label className="field">Learning title<input aria-label="Learning title" value={title} onChange={e => setTitle(e.target.value)} placeholder="A new language or skill…" />
        </label>
        <label className="field">Learning source URL<input type="url" aria-label="Learning source URL" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://…" />
        </label>
      </div>
      <label className="field">What do you want to be able to do?<textarea value={goal} onChange={e => setGoal(e.target.value)} placeholder="A concrete outcome I can demonstrate…" />
      </label>
      <button className="primary" onClick={add}>Create my private learning quest</button>
    </section>
  </>;
}
