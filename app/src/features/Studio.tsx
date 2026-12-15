import { useState } from 'react';
import { conceptActivity,readyConcepts,sourceActivity,sourceKey } from '../domain/learning';
import type { Data } from '../types';
import type { Store } from '../ui';
import { Empty,Heading } from '../ui';
import { ActivityView } from './ActivityView';
import { PrerequisiteMap } from './PrerequisiteMap';
export function Studio({ data, store, id }: {
  data: Data;
  store: Store;
  id?: string;
}) {
  let key = ''; try {
    key = decodeURIComponent(id || '');
  }
    catch { } const { curriculum } = data; const concept = curriculum.concepts.find(c => c.id === key); const source = data.items.find(i => sourceKey(i.url) === key); const saved = store.progress.journal[key]; const activity = concept ? conceptActivity(concept) : source ? sourceActivity(source, curriculum) : saved?.activity; const [query, setQuery] = useState(''), [group, setGroup] = useState('all'); if (activity)
    return <ActivityView key={activity.id} activity={activity} curriculum={curriculum} store={store} />; if (id)
    return <Empty>This activity is not in the current snapshot or your log. Open the archive to find its source. <a href="#archive">Browse retained discoveries →</a>
    </Empty>; const eligible = readyConcepts(curriculum, store.progress.journal); const matches = (text: string) => query.toLowerCase().split(/\s+/).every(q => text.toLowerCase().includes(q)); const concepts = curriculum.concepts.filter(c => (group === 'all' || c.group === group) && matches(c.title + ' ' + c.summary + ' ' + c.terms.join(' '))); const fresh = data.items.filter(i => matches(i.title + ' ' + i.category + ' ' + i.description)).sort((a, b) => Date.parse(b.published_at || b.collected_at || '') - Date.parse(a.published_at || a.collected_at || '')); return <>
      <Heading eyebrow="ONE LEARNING HOME · FOUNDATIONS + NEW DISCOVERIES" title="Grow roots. Follow new branches.">Start with the fundamentals, then turn any discovery into a source-linked investigation, a small build and a recall practice.</Heading>
      <section className="card next-step">
        <div>
          <span className="eyebrow">A JUNIOR SWE'S NEXT USEFUL STEP</span>
          <h2>{eligible[0]?.title || 'Revisit a guide and explain it again.'}</h2>
          <p>Recommendations follow prerequisites and your self-reported evidence. You can open any guide whenever you want.</p>
        </div>
        <a className="primary" href={'#studio/' + (eligible[0]?.id || 'javascript')}>Open next foundation →</a>
      </section>
      <PrerequisiteMap curriculum={curriculum} entries={store.progress.journal} />
      <div className="search-row space-top">
        <label className="search">
          <span>⌕</span>
          <input type="search" aria-label="Search learning activities" placeholder="Docker, AWS, Terraform, TypeScript, agents…" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <select aria-label="Foundation group" value={group} onChange={e => setGroup(e.target.value)}>
          <option value="all">All foundation groups</option>{[...new Set(curriculum.concepts.map(c => c.group))].map(g => <option key={g}>{g}</option>)}</select>
      </div>
      <div className="section-title">
        <h2>Foundations you can build on</h2>
        <span>{concepts.length} practice guides</span>
      </div>
      <div className="three-grid">{concepts.map(c => <a className="card lesson-card" key={c.id} href={'#studio/' + c.id}>
        <span className="category">{c.group}</span>
        <h3>{c.title}</h3>
        <p className="clamp">{c.summary}</p>
        <small>{c.prerequisites.length ? 'Builds on: ' + c.prerequisites.map(p => curriculum.concepts.find(x => x.id === p)?.title).join(', ') : 'No prerequisites'}</small>
        <div className="card-bottom">
          <span>Explain · visualise · build · recall</span>
          <b>{store.progress.journal[c.id]?.status || 'Start →'}</b>
        </div>
      </a>)}</div>
      <div className="section-title">
        <div>
          <span className="eyebrow">GENERATED FROM THE LIVE CATALOGUE</span>
          <h2>Fresh learning quests</h2>
        </div>
        <a href="#archive">Find older discoveries →</a>
      </div>
      <p className="muted">These briefs are assembled automatically from source metadata and reusable practice templates. They are investigations, not a claim that we tested a tool or verified its architecture.</p>
      <div className="three-grid">{fresh.slice(0, 24).map(item => {
        const activity = sourceActivity(item, curriculum); return <a className="card lesson-card" key={activity.id} href={'#studio/' + encodeURIComponent(activity.id)}>
          <span className="category">{item.category}</span>
          <h3>{item.title}</h3>
          <p className="clamp">{item.description}</p>
          <div className="card-bottom">
            <span>Source-derived · unreviewed</span>
            <b>Open quest →</b>
          </div>
        </a>;
      })}</div>
      <p className="space-top">
        <a href="#discover">Search the full current catalogue →</a> · <a href="#learn">Open the deeper editorial examples →</a>
      </p>
    </>;
}
