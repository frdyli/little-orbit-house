import { EngineeringCase } from './campus/EngineeringCase';
import { useState } from 'react';
import type { Data } from '../types';
import type { Store } from '../ui';
import { External,Heading } from '../ui';
export function Portfolio({ data, store, id }: {
  data: Data;
  store: Store;
  id?: string;
}) {
  const { draft } = store.progress;
  const [saved, setSaved] = useState(false);
  const fields = [['title', 'Project title'], ['problem', 'Problem and intended user'], ['design', 'Design and alternatives'], ['validation', 'How you tested it'], ['results', 'Results, evidence and limitations'], ['next', 'What you would build next']];
  function exportDraft() { const text = '# ' + (draft.title || 'My project') + '\n\n' + fields.slice(1).map(([key, label]) => '## ' + label + '\n\n' + (draft[key] || 'Add your evidence here.')).join('\n\n'); store.download('my-project-case-study.md', text, 'text/markdown'); }
  return <>
    <Heading eyebrow="THE PORTFOLIO SHELF" title="Show what you can explain.">A working demo matters. So do your design choices, your tests and what you learned when things failed.</Heading>
    <EngineeringCase key={id} store={store} initial={id}/>
    <section className="card case-study">
      <span className="eyebrow">CASE STUDY / THIS VERY PROJECT</span>
      <h2>Little Orbit: a discovery-to-learning world</h2>
      <p>
        <b>The problem:</b> a stream of new tools is easy to collect and hard to turn into engineering ability.</p>
      <p>
        <b>The experience:</b> a React and TypeScript learning desk shares public content and browser-local progress with a Three.js exploration world. Worked lessons connect discovery to small experiments and portfolio evidence.</p>
      <p>
        <b>The learning engine:</b> versioned content packs describe foundations, reusable activity templates and world destinations. New feed items open source-derived practice briefs. Monthly archive shards retain discoveries, while weekly boards record observed popularity and growth. Private activity snapshots preserve what you studied.</p>
      <p>
        <a href="https://github.com/frdyli/little-orbit-house/blob/main/docs/architecture-review.md" target="_blank" rel="noreferrer">Read the architecture review and decision records ↗</a>
      </p>
      <div className="architecture">
        <div>
          <b>Public sources</b>
          <small>GitHub APIs · company feeds</small>
        </div>
        <span>→</span>
        <div>
          <b>Scheduled collector</b>
          <small>Python · bounded fetches · history</small>
        </div>
        <span>→</span>
        <div>
          <b>Published snapshots</b>
          <small>JSON · GitHub Pages</small>
        </div>
        <span>↓</span>
        <div>
          <b>Two interfaces</b>
          <small>React learning desk · Three.js world</small>
        </div>
        <span>↔</span>
        <div>
          <b>Private progress</b>
          <small>localStorage · manual export</small>
        </div>
      </div>
      <div className="two-grid">
        <div>
          <h3>Why this design?</h3>
          <ul>
            <li>TypeScript describes shared data contracts; runtime validation rejects malformed snapshots.</li>
            <li>Static hosting keeps browsing fast and API credentials out of the browser.</li>
            <li>Timestamped snapshots support honest popularity and star-growth comparisons.</li>
            <li>Bounded source inspection links clues to a commit without executing repository code.</li>
          </ul>
        </div>
        <div>
          <h3>Tradeoffs to explain</h3>
          <ul>
            <li>Scheduled snapshots introduce delay and cover a sample of sources.</li>
            <li>Local progress does not sync across devices; exported backups are private files.</li>
            <li>No authenticated accounts, multiplayer, server-side model playground or global voting are deployed.</li>
            <li>A database, access controls and a server API are needed before cloud progress or paid tool execution.</li>
          </ul>
        </div>
      </div>
      <div className="actions">
        <External url="https://github.com/frdyli/little-orbit-house">Read the implementation</External>
        <a href="#learn/planning-versus-execution">Trace an actual function →</a>
      </div>
    </section>
    <div className="section-title">
      <div>
        <span className="eyebrow">MAKE SOMETHING OF YOUR OWN</span>
        <h2>A few project seeds</h2>
      </div>
    </div>
    <div className="three-grid">{data.learning.projects.slice(0, 6).map(p => <article className="card" key={p.id}>
      <span className="tile peach">{p.icon}</span>
      <h3>{p.title}</h3>
      <p>{p.description}</p>
      <details>
        <summary>Build steps</summary>
        <ol>{p.steps.map(s => <li key={s}>{s}</li>)}</ol>
      </details>
    </article>)}</div>
    <section className="card draft space-top">
      <span className="eyebrow">YOUR PRIVATE CASE STUDY DRAFT</span>
      <h2>Build the story as you build the project.</h2>{fields.map(([key, label]) => <label className="field" key={key}>{label}{key === 'title' ? <input aria-label={label} value={draft[key] || ''} onChange={e => { store.update({ draft: { [key]: e.target.value } }); setSaved(false); }} /> : <textarea aria-label={label} value={draft[key] || ''} onChange={e => { store.update({ draft: { [key]: e.target.value } }); setSaved(false); }} />}</label>)}<div className="actions">
        <button className="primary" onClick={() => setSaved(true)}>{saved ? 'Draft saved locally ✓' : 'Save private draft'}</button>
        <button className="secondary" onClick={exportDraft}>Export case study .md</button>
      </div>
      <p className="muted">Drafts autosave on this browser. They are not published to your public portfolio.</p>
    </section>
  </>;
}
