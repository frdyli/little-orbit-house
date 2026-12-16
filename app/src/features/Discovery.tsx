import { useState } from 'react';
import { sourceKey } from '../domain/learning';
import { selectItems,time } from '../lib';
import type { Data,Item } from '../types';
import type { Store } from '../ui';
import { Dialog,Empty,External,Heading,date,number } from '../ui';
import { goals,rankUseful,useCaseFor,usefulness } from '../domain/curation';
import type { Goal } from '../domain/curation';
import { ToolUseCase,ToolComparison } from './ToolNotebook';
import { Freshness } from './Home';
const labels: Record<string, string> = { foryou: 'For you', releases: 'New releases', new: 'New repositories', popular: 'Popular · stars', rising: 'Rising · growth', useful: 'Useful picks', repos: 'All repositories', saved: 'My collection' };
export function Discovery({ data, store }: {
  data: Data;
  store: Store;
}) {
  const [tab, setTab] = useState('foryou'), [query, setQuery] = useState(''), [topic, setTopic] = useState(''), [limit, setLimit] = useState(24), [selected, setSelected] = useState<Item | null>(null), [ranking, setRanking] = useState(false);
  const { progress, update } = store;
  const [goal,setGoal]=useState<Goal>('workplace'),[compared,setCompared]=useState<string[]>([]);
  const compare=(url:string)=>setCompared(prior=>prior.includes(url)?prior.filter(x=>x!==url):prior.length<3?[...prior,url]:prior);
  const candidates = selectItems(data.items, tab === 'saved' ? 'repos-any' : tab, query, topic, progress.interests).filter(i => tab !== 'saved' || progress.saved.includes(i.id));
  const filtered=['foryou','useful'].includes(tab)?rankUseful(candidates,goal):candidates;
  const topics = [...new Set([...data.learning.categories, ...data.items.map(i => i.category)])].sort();
  function changeTab(t: string) { setTab(t); setLimit(24); }
  return <>
    <Heading eyebrow="THE DISCOVERY GARDEN" title="A little new. A little useful.">Start with a problem you want to solve. Compare tools, run a small trial and keep your own decision. News and popularity have separate views.</Heading>
    <section className="goal-selector card"><div><span className="eyebrow">WHAT WOULD HELP YOU THIS WEEK?</span><h2>Useful to you beats simply new.</h2><p>Goal fit and a concrete trial lead the recommendations. Stars are a small interest signal.</p></div><label>My current goal<select aria-label="Discovery goal" value={goal} onChange={e=>{setGoal(e.target.value as Goal);setLimit(24)}}>{Object.entries(goals).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label></section>
    <ToolComparison items={data.items.filter(i=>compared.includes(i.url))} store={store} remove={compare}/>
    <div className="search-row">
      <label className="search">
        <span>⌕</span>
        <input type="search" aria-label="Search discoveries" placeholder="Search agents, latency, design, quant…" value={query} onChange={e => { setQuery(e.target.value); setLimit(24); }} />
      </label>
      <select aria-label="Filter by topic" value={topic} onChange={e => { setTopic(e.target.value); setLimit(24); }}>
        <option value="">All topics</option>{topics.map(c => <option key={c}>{c}</option>)}</select>
    </div>
    <div className="tabs" aria-label="Discovery views">{Object.entries(labels).map(([key, label]) => <button key={key} aria-pressed={tab === key} onClick={() => changeTab(key)}>{label}{key === 'saved' ? ` (${progress.saved.length})` : ''}</button>)}</div>
    <div className="result-meta">
      <span>{filtered.length} discoveries · {labels[tab]}</span>
      <button className="text-button" onClick={() => setRanking(true)}>How is this ranked? ⓘ</button>
    </div>{tab === 'rising' && <p className="notice">Rising uses star growth observed between our own snapshots about 24 hours apart. Repositories appear after that baseline exists; counts are never estimated.</p>}{tab === 'new' && <p className="notice">Repositories created in the last 30 days. A recent push on an old repository does not make it new.</p>}{!filtered.length ? <Empty>{tab === 'rising' ? 'No measured positive growth matches yet. Try Popular while the history grows.' : 'No discoveries match. Try another topic or search.'}</Empty> : <div id="results" className="three-grid">{filtered.slice(0, limit).map(item => <article className="card discovery-card" key={item.url}>
      <div className="card-top">
        <span className="category">{item.category}</span>
        <button className="save" aria-label={`Save ${item.title}`} data-save={item.id} aria-pressed={progress.saved.includes(item.id)} onClick={() => update({ saved: progress.saved.includes(item.id) ? progress.saved.filter(x => x !== item.id) : [...progress.saved, item.id] })}>{progress.saved.includes(item.id) ? '♥' : '♡'}</button>
      </div>
      <div className="resource-type">{item.resource_type || item.kind || 'Curated resource'}{item.curated ? ' · curated' : ''}</div>
      <h3>
        <button className="title-button" onClick={() => setSelected(item)}>{item.title}</button>
      </h3>
      <p className="clamp">{item.description}</p>
      {useCaseFor(item)&&item.resource_type==='repository'?<div className="usefulness-brief"><small>EDITORIAL USE-CASE BRIEF</small><p>{usefulness(item,goal).reason}</p></div>:<small className="unreviewed">Source metadata · usefulness needs a trial</small>}
      {progress.toolTrials?.[item.url]&&<span className="pill">My decision: {progress.toolTrials[item.url].decision}</span>}
      <div className="repo-meta">{typeof item.stars === 'number' && <span title={`${item.stars.toLocaleString()} GitHub stars`}>☆ {number(item.stars)}</span>}{item.language && <span>◌ {item.language}</span>}{item.growth_24h && <span className="positive">+{item.growth_24h.stars} / {item.growth_24h.hours.toFixed(1)}h</span>}</div>
      <small className="date">{item.created_at ? `Created ${date(item.created_at)}` : time(item.published_at) ? `Published ${date(item.published_at)}` : 'Publication date unavailable'}{item.checked_at ? ` · checked ${date(item.checked_at)}` : ''}</small>
      <button className="compare-toggle" aria-pressed={compared.includes(item.url)} disabled={!compared.includes(item.url)&&compared.length>=3} onClick={()=>compare(item.url)}>{compared.includes(item.url)?'✓ In comparison':'＋ Compare this tool'}</button>
      <div className="card-bottom">
        <button className="text-button" onClick={() => setSelected(item)}>{item.resource_type === 'repository' ? 'Look inside the repo' : 'Understand & try it'} →</button>
        <External url={item.url}>Source</External>
      </div>
    </article>)}</div>}{filtered.length > limit && <button className="secondary load-more" onClick={() => setLimit(limit + 24)}>Show 24 more discoveries ↓</button>}<Freshness data={data} />{selected && <RepoDetail key={selected.url} item={selected} store={store} close={() => setSelected(null)} />} {ranking && <Dialog title="New, popular, useful: different signals." close={() => setRanking(false)}>
      <dl className="definitions">
        <dt>New releases</dt>
        <dd>Official feeds, company news pages and watched repository releases. Items without a publication date sort after dated items.</dd>
        <dt>New repositories</dt>
        <dd>GitHub creation date within 30 days, from bounded discovery searches. This is a sample of GitHub, not every new repository.</dd>
        <dt>Popular · stars</dt>
        <dd>Current GitHub star count in our snapshot. Stars are votes of interest; they do not measure code quality.</dd>
        <dt>Rising · growth</dt>
        <dd>Actual star difference across a baseline 18–30 hours old, ordered by observed stars per hour. A 7-day measurement is retained once available.</dd>
        <dt>Useful picks</dt>
        <dd>Editorial projects with a concrete exercise. Goal-matched use cases rank first, then other curated resources. They are learning ideas, not a security audit or corporate approval.</dd>
        <dt>For you</dt>
        <dd>Filters your locally saved interests, then ranks by goal fit, a written use case, curation and a capped star-interest signal. Old classics can rank ahead of new releases. No behavioral tracking.</dd>
      </dl>
      <p>Private saves do not affect public rankings. Personal interests can be changed at your <a href="#practice" onClick={() => setRanking(false)}>daily desk</a>.</p>
    </Dialog>}</>;
}
function RepoDetail({ item, store, close }: {
  item: Item;
  store: Store;
  close: () => void;
}) {
  const i = item.inspection;
  return <Dialog title={item.title} close={close}>
    <span className="pill">{item.category}</span>
    <p>{item.description}</p>
    <ToolUseCase item={item} store={store}/>
    <div className="actions">
      <External url={item.url}>Read original source</External>
      <a className="primary" href={"#studio/" + encodeURIComponent(sourceKey(item.url))} onClick={close}>Start a learning quest →</a>
    </div>{item.date_note && <p className="notice">{item.date_note}</p>}{item.quest && <section>
      <h3>A small thing to build</h3>
      <p>{item.quest}</p>
    </section>}{i ? <>
      <section>
        <div className="eyebrow">AUTOMATED SOURCE CLUES · NOT A CODE REVIEW</div>
        <h3>What the repository declares</h3>
        <p>{i.note}</p>
        <small>Commit {i.commit_sha.slice(0, 10)} · checked {date(i.checked_at)}{i.stale ? ' · cached evidence may be stale' : ''}</small>
        <h4>Pinned source files</h4>
        <ul>{i.files.map(f => <li key={f.path}>
          <External url={f.url}>{f.path}</External>
        </li>)}</ul>
        <h4>Declared dependencies</h4>
        <div className="chip-row">{i.dependencies.length ? i.dependencies.slice(0, 30).map(d => <code key={d}>{d}</code>) : 'No supported manifest dependencies extracted.'}</div>{Object.keys(i.scripts).length > 0 && <>
          <h4>Manifest commands · inspect before running</h4>
          <pre>{Object.entries(i.scripts).slice(0, 10).map(([k, v]) => `${k}: ${v}`).join('\n')}</pre>
        </>}{i.readme_excerpt && <>
          <h4>README excerpt</h4>
          <blockquote>{i.readme_excerpt}</blockquote>
        </>}</section>
    </> : <p className="notice">Source inspection is pending or unavailable for this item. No architecture claims have been generated from its title.</p>}<section className="reading-guide">
      <div className="eyebrow">YOUR DEVELOPER READING GUIDE</div>
      <h3>Go from “I used it” to “I can build a piece of it.”</h3>
      <ol>
        <li>Find the entry point and follow one input to its output.</li>
        <li>Write down the state, external calls and failure boundaries.</li>
        <li>Read one test. Change the input and predict the result.</li>
        <li>Rebuild the smallest useful part in a separate project.</li>
        <li>Explain one tradeoff with code and a reproducible check.</li>
      </ol>
      <p>This is a suggested reading process. The automated clues above do not verify runtime behavior or transitive dependencies.</p>
      <div className="actions">
        <a className="primary" href="#learn/source-backed-discovery" onClick={close}>Learn to inspect evidence →</a>
        <a href="#portfolio" onClick={close}>Capture a case study ↗</a>
      </div>
    </section>
  </Dialog>;
}
