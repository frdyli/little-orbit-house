import { useEffect,useState } from 'react';
import { parseItem } from '../data';
import type { ArchiveIndex,WeeklyBoard } from '../domain/learning';
import { sourceActivity,startEntry } from '../domain/learning';
import { safePublicPath } from '../domain/validation';
import type { Data,Item } from '../types';
import type { Store } from '../ui';
import { Empty,External,Heading,date,number } from '../ui';
export function Archive({ data, store }: {
  data: Data;
  store: Store;
}) {
  const [index, setIndex] = useState<ArchiveIndex | null>(null), [mode, setMode] = useState('month'), [key, setKey] = useState(''), [items, setItems] = useState<Item[]>([]), [board, setBoard] = useState<WeeklyBoard | null>(null), [query, setQuery] = useState(''), [ranking, setRanking] = useState('popular'), [error, setError] = useState(''), [loading, setLoading] = useState(false), [limit, setLimit] = useState(24);
  useEffect(() => {
    const controller = new AbortController(); fetch('data/archive/index.json', { cache: 'no-store', signal: controller.signal }).then(r => {
      if (!r.ok)
        throw Error('Archive index could not load.'); return r.json();
    }).then(v => {
      if (!Array.isArray(v.months) || !Array.isArray(v.weeks) || !v.months.every((m: any) => typeof m.key === 'string' && Array.isArray(m.pages) && m.pages.every((p: unknown) => typeof p === 'string' && safePublicPath(p))) || !v.weeks.every((w: any) => typeof w.key === 'string' && typeof w.path === 'string' && safePublicPath(w.path)))
        throw Error('Archive index is invalid.'); setIndex(v); setKey(v.months[0]?.key || '');
    }).catch(e => {
      if (e.name !== 'AbortError')
        setError(e.message);
    }); return () => controller.abort();
  }, []);
  useEffect(() => {
    if (!index || !key)
      return; const controller = new AbortController(); setLoading(true); setError(''); setLimit(24); setItems([]); setBoard(null); const paths = mode === 'month' ? index.months.find(m => m.key === key)?.pages || [] : [index.weeks.find(w => w.key === key)?.path || '']; Promise.all(paths.map(async (path) => {
        if (!safePublicPath(path))
          throw Error('Invalid archive path.'); const r = await fetch(path, { cache: 'no-store', signal: controller.signal }); if (!r.ok)
          throw Error('A retained archive page could not load. Try reloading this page.'); return r.json();
      })).then(values => {
        if (mode === 'month') {
          if (values.some(v => !Array.isArray(v.items)))
            throw Error('Invalid archive page.');
          setItems(values.flatMap(v => v.items).map(parseItem).filter((x): x is Item => !!x));
        }
        else {
          const v = values[0];
          if (!v || !['popular', 'rising', 'newly_discovered', 'releases'].every(k => Array.isArray(v[k])))
            throw Error('Invalid weekly board.');
          for (const field of ['popular', 'rising', 'newly_discovered', 'releases'])
            v[field] = v[field].map((raw: any) => { const parsed = parseItem(raw); return parsed ? { ...parsed, observed_growth: raw.observed_growth && typeof raw.observed_growth.stars === 'number' && typeof raw.observed_growth.hours === 'number' ? raw.observed_growth : undefined } : null; }).filter(Boolean);
          setBoard(v);
        }
      }).catch(e => {
        if (e.name !== 'AbortError')
          setError(e.message);
      }).finally(() => {
        if (!controller.signal.aborted)
          setLoading(false);
      }); return () => controller.abort();
  }, [index, key, mode]);
  function switchMode(value: string) { setMode(value); setKey(value === 'month' ? index?.months[0]?.key || '' : index?.weeks[0]?.key || ''); }
  const sourceItems = mode === 'month' ? items : board ? (board[ranking as keyof WeeklyBoard] as Item[]) || [] : [];
  const filtered = sourceItems.filter(x => query.toLowerCase().split(/\s+/).every(q => `${x.title} ${x.description} ${x.category}`.toLowerCase().includes(q)));
  function study(item: Item) {
    const activity = sourceActivity(item, data.curriculum); if (!store.progress.journal[activity.id])
      store.update({ journal: { [activity.id]: startEntry(activity) } }); location.hash = 'studio/' + encodeURIComponent(activity.id);
  }
  return <>
    <Heading eyebrow="THE RETAINED DISCOVERY ARCHIVE" title="Good discoveries deserve a second visit.">Browse earlier collections and weekly boards. A source leaving the front page does not remove it from the archive.</Heading>
    <div className="stats">
      <div>
        <strong>{index?.total ?? '…'}</strong>
        <span>retained source records</span>
      </div>
      <div>
        <strong>{index?.months.length ?? '…'}</strong>
        <span>monthly collections</span>
      </div>
      <div>
        <strong>{index?.weeks.length ?? '…'}</strong>
        <span>weekly boards</span>
      </div>
      <div>
        <strong>↺</strong>
        <span>revisit and build</span>
      </div>
    </div>
    <div className="tabs">
      <button aria-pressed={mode === 'month'} onClick={() => switchMode('month')}>Monthly archive</button>
      <button aria-pressed={mode === 'week'} onClick={() => switchMode('week')}>Weekly top & recap</button>
    </div>
    <div className="search-row">
      <label className="search">
        <span>⌕</span>
        <input type="search" aria-label="Search retained discoveries" placeholder="Search this selected collection…" value={query} onChange={e => { setQuery(e.target.value); setLimit(24); }} />
      </label>
      <select aria-label="Archive period" value={key} onChange={e => setKey(e.target.value)}>{(mode === 'month' ? index?.months : index?.weeks)?.map(p => <option key={p.key} value={p.key}>{p.key}</option>)}</select>
    </div>{mode === 'week' && <>
      <div className="tabs">{[['popular', 'Popular · current stars'], ['rising', 'Observed weekly growth'], ['newly_discovered', 'First discovered this week'], ['releases', 'Release picks']].map(([key, label]) => <button key={key} onClick={() => setRanking(key)} aria-pressed={ranking === key}>{label}</button>)}</div>
      <p className="notice">{board?.meaning || 'Weekly rankings summarize our observed source sample.'} Earlier weeks remain as recorded when that week ended. Source links may later change.</p>{ranking === 'rising' && <p className="muted">Requires real observations at least 6 hours apart within the selected week. Empty results mean the baseline is still forming or no positive growth was measured.</p>}</>}{error && <p className="notice" role="alert">{error}</p>}{loading ? <Empty>Opening the retained collection…</Empty> : !filtered.length ? <Empty>No retained records match this collection and search yet.</Empty> : <>
        <p className="result-meta">{filtered.length} matches · search is scoped to {key}</p>
        <div className="three-grid">{filtered.slice(0, limit).map((item: any) => <article className="card" key={item.url}>
          <span className="category">{item.category}</span>
          <h3>{item.title}</h3>
          <p className="clamp">{item.description}</p>
          <div className="repo-meta">{typeof item.stars === 'number' && <span>☆ {number(item.stars)} current at observation</span>}{item.observed_growth && <span>+{item.observed_growth.stars} observed / {item.observed_growth.hours}h</span>}</div>
          <small>First retained {date(item.first_observed || item.collected_at)}{item.archived ? ' · repository archived' : ''}</small>
          <div className="card-bottom">
            <button className="text-button" onClick={() => study(item)}>Study this discovery →</button>
            <External url={item.url}>Source</External>
          </div>
        </article>)}</div>{filtered.length > limit && <button className="secondary load-more" onClick={() => setLimit(limit + 24)}>Show 24 more retained discoveries ↓</button>}</>}<section className="source-health">
      <p>Retention began {date(index?.retention_started)}. Items discarded before retention was enabled cannot be reconstructed from the old capped feed. The archive retains public metadata and source excerpts; your study notes and activity snapshots stay in your private log.</p>
    </section>
  </>;
}
