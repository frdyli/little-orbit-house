import { useState } from 'react';
import { sourceKey } from '../domain/learning';
import { freshGrowth,selectItems,time } from '../lib';
import type { Data,Item } from '../types';
import type { Store } from '../ui';
import { Dialog,Empty,External,Heading,date,number } from '../ui';
import { goals,rankUseful,useCaseFor,usefulness } from '../domain/curation';
import type { Goal } from '../domain/curation';
import { RepoDetail } from './FieldGuide';
import { fits, readFocus, focusNames, collected, searchSaved, compactItem, excerpt } from '../domain/briefing';
import { ToolComparison } from './ToolNotebook';
import { Freshness } from './Home';
const labels: Record<string, string> = { foryou: 'For you', releases: 'New releases', papers: 'Research papers', new: 'New repositories', popular: 'Popular · stars', rising: 'Rising · growth', useful: 'Useful picks', repos: 'All repositories', saved: 'My collection' };
export function Discovery({ data, store, id }: {
  id?: string;
  data: Data;
  store: Store;
}) {
  const [tab, setTab] = useState(id === 'saved' ? 'saved' : id === 'papers' ? 'papers' : 'foryou'), [query, setQuery] = useState(''), [topic, setTopic] = useState(''), [limit, setLimit] = useState(24), [selected, setSelected] = useState<Item | null>(null), [ranking, setRanking] = useState(false);
  const { progress, update } = store;
  const [focus, setFocus] = useState(() => id?.startsWith('focus-') ? readFocus(id.slice(6)) : 'all');
  const [goal,setGoal]=useState<Goal>(focus === 'all' ? 'workplace' : focus),[compared,setCompared]=useState<string[]>([]);
  const compare=(url:string)=>setCompared(prior=>prior.includes(url)?prior.filter(x=>x!==url):prior.length<3?[...prior,url]:prior);
  const savedItems = collected(data.items, progress);
  const pool = tab === 'saved' ? searchSaved(savedItems, progress, query) : data.items.filter(i => fits(i, focus));
  const candidates = selectItems(pool, tab, tab === 'saved' ? '' : query, topic, focus === 'all' ? progress.interests : []);
  function bookmark(item: Item) {
    const remove = progress.saved.includes(item.id);
    const savedSources = { ...progress.savedSources };
    if (remove) delete savedSources[item.id];
    else savedSources[item.id] = compactItem(item);
    update({ saved: remove ? progress.saved.filter(x => x !== item.id) : [...progress.saved, item.id], savedSources });
  }
  const tags = [...new Set(savedItems.flatMap(item => progress.journal[sourceKey(item.url)]?.notes.match(/#[\p{L}\p{N}_-]+/gu) ?? []))].sort();
  const filtered=['foryou','useful'].includes(tab)?rankUseful(candidates,goal):candidates;
  const topics = [...new Set([...data.learning.categories, ...data.items.map(i => i.category), ...savedItems.map(i => i.category)])].sort();
  function changeTab(t: string) {
    if (tab === 'saved' || t === 'saved') { setQuery(''); setTopic(''); }
    setTab(t); setLimit(24);
  }
  return <>
    <Heading eyebrow="THE DISCOVERY GARDEN" title={tab === 'saved' ? 'Your saved sources and notes.' : 'Find something worth trying.'}>
      {tab === 'saved' ? 'Search bookmarks and private notes together. Your notes also live in the learning log.' : 'Choose a field, open an original source and connect it to a foundation. Your notes stay in this browser.'}
    </Heading>
    {tab !== 'saved' && <div className="guide-controls">
      <label>Show field
        <select aria-label="Discovery field" value={focus} onChange={e => {
          setFocus(readFocus(e.target.value)); setLimit(24); setTopic('');
          if (e.target.value !== 'all') setGoal(e.target.value as Goal);
        }}>{Object.entries(focusNames).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select>
      </label>
      {['foryou','useful'].includes(tab) && <label>Rank guided trials for
        <select aria-label="Discovery goal" value={goal} onChange={e => {setGoal(e.target.value as Goal);setLimit(24)}}>
          {Object.entries(goals).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>}
    </div>}
    <ToolComparison items={data.items.filter(i=>compared.includes(i.url))} store={store} remove={compare}/>
    <div className="search-row">
      <label className="search">
        <span>⌕</span>
        <input type="search" aria-label="Search discoveries" placeholder={tab === 'saved' ? 'Search your notes, #tags, tools or papers…' : 'Search agents, latency, design, quant…'} value={query} onChange={e => { setQuery(e.target.value); setLimit(24); }} />
      </label>
      <select aria-label="Filter by topic" value={topic} onChange={e => { setTopic(e.target.value); setLimit(24); }}>
        <option value="">All topics</option>{topics.map(c => <option key={c}>{c}</option>)}</select>
    </div>
    <div className="tabs" aria-label="Discovery views">{Object.entries(labels).map(([key, label]) => <button key={key} aria-pressed={tab === key} onClick={() => changeTab(key)}>{label}{key === 'saved' ? ` (${savedItems.length})` : ''}</button>)}</div>
    {tab === 'saved' && tags.length > 0 && <div className="brief-topics note-tags" role="group" aria-label="Filter by tag">
      {tags.map(tag => <button key={tag} aria-pressed={query === tag} onClick={() => { setQuery(query === tag ? '' : tag); setLimit(24); }}>{tag}</button>)}
    </div>}
    <div className="result-meta">
      <span>{filtered.length} discoveries · {labels[tab]}</span>
      <button className="text-button" onClick={() => setRanking(true)}>How is this ranked? ⓘ</button>
    </div>{tab === 'rising' && <p className="notice">Rising compares actual stars gained per hour over 18–30 hours. Measurements expire after 36 hours.</p>}{tab === 'new' && <p className="notice">Repositories created in the last 30 days. A recent push on an old repository does not make it new.</p>}{!filtered.length ? <Empty>{tab === 'rising' ? 'No measured positive growth matches yet. Try Popular while the history grows.' : 'No discoveries match. Try another topic or search.'}</Empty> : <div id="results" className="three-grid">{filtered.slice(0, limit).map(item => <article className="card discovery-card" key={item.url}>
      <div className="card-top">
        <span className="category">{item.category}</span>
        <button className="save" aria-label={`Save ${item.title}`} data-save={item.id} aria-pressed={progress.saved.includes(item.id)} onClick={() => bookmark(item)}>{progress.saved.includes(item.id) ? '♥' : '♡'}</button>
      </div>
      <div className="resource-type">{item.resource_type || item.kind || 'Curated resource'}{item.curated ? ' · curated' : ''}</div>
      <h3>
        <button className="title-button" onClick={() => setSelected(item)}>{item.title}</button>
      </h3>
      <p className="clamp">{excerpt(item.description)}</p>
      {progress.journal[sourceKey(item.url)]?.notes.trim() && <blockquote className="note-excerpt">✎ {progress.journal[sourceKey(item.url)].notes}</blockquote>}
      {useCaseFor(item)&&item.resource_type==='repository'?<div className="usefulness-brief"><small>EDITORIAL USE-CASE BRIEF</small><p>{usefulness(item,goal).reason}</p></div>:<small className="unreviewed">Source metadata · usefulness needs a trial</small>}
      {progress.toolTrials?.[item.url]&&<span className="pill">My decision: {progress.toolTrials[item.url].decision}</span>}
      <div className="repo-meta">{typeof item.stars === 'number' && <span title={`${item.stars.toLocaleString()} GitHub stars`}>☆ {number(item.stars)}</span>}{item.language && <span>◌ {item.language}</span>}{freshGrowth(item) && item.growth_24h && <span className="positive">+{item.growth_24h.stars} / {item.growth_24h.hours.toFixed(1)}h</span>}</div>
      <small className="date">{item.created_at ? `Created ${date(item.created_at)}` : time(item.published_at) ? `Published ${date(item.published_at)}` : 'Publication date unavailable'}{item.checked_at ? ` · checked ${date(item.checked_at)}` : ''}</small>
      <button className="compare-toggle" aria-pressed={compared.includes(item.url)} disabled={!compared.includes(item.url)&&compared.length>=3} onClick={()=>compare(item.url)}>{compared.includes(item.url)?'✓ In comparison':'＋ Compare this tool'}</button>
      <div className="card-bottom">
        <button className="text-button" onClick={() => setSelected(item)}>{item.resource_type === 'repository' ? 'Look inside the repo' : 'Understand & try it'} →</button>
        <External url={item.url}>Source</External>
      </div>
    </article>)}</div>}{filtered.length > limit && <button className="secondary load-more" onClick={() => setLimit(limit + 24)}>Show 24 more discoveries ↓</button>}<Freshness data={data} />{selected && <RepoDetail data={data} key={selected.url} item={selected} store={store} close={() => setSelected(null)} />} {ranking && <Dialog title="New, popular, useful: different signals." close={() => setRanking(false)}>
      <dl className="definitions">
        <dt>Research papers</dt>
        <dd>Samples from Hugging Face Daily Papers and arXiv quantitative finance. Open the original for version history and limitations.</dd>
        <dt>New releases</dt>
        <dd>Official feeds, company news pages and watched repository releases. Items without a publication date sort after dated items.</dd>
        <dt>New repositories</dt>
        <dd>GitHub creation date within 30 days, from bounded discovery searches. This is a sample of GitHub, not every new repository.</dd>
        <dt>Popular · stars</dt>
        <dd>Current GitHub star count in our snapshot. Stars are votes of interest; they do not measure code quality.</dd>
        <dt>Rising · growth</dt>
        <dd>Observed stars per hour over 18–30 hours. Only measurements ending in the last 36 hours qualify.</dd>
        <dt>Useful picks</dt>
        <dd>Editorial projects with a concrete exercise. Goal-matched use cases rank first, then other curated resources. They are learning ideas, not a security audit or corporate approval.</dd>
        <dt>For you</dt>
        <dd>Filters your locally saved interests, then ranks by goal fit, a written use case, curation and a capped star-interest signal. Old classics can rank ahead of new releases. No behavioral tracking.</dd>
      </dl>
      <p>Private saves do not affect public rankings. Personal interests can be changed at your <a href="#practice" onClick={() => setRanking(false)}>daily desk</a>.</p>
    </Dialog>}</>;
}
