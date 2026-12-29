import { lazy,Suspense,useEffect,useRef,useState } from 'react';
import { loadData } from './data';
import { Archive } from './features/Archive';
import { Atlas } from './features/Atlas';
import { Discovery } from './features/Discovery';
import { Home } from './features/Home';
import { Journal } from './features/Journal';
const Campus=lazy(()=>import('./features/campus/Campus').then(m=>({default:m.Campus})));
import { Labs } from './features/Labs';
import { Learning } from './features/Learning';
import { Portfolio } from './features/Portfolio';
import { Practice } from './features/Practice';
import { Roadmap } from './features/Roadmap';
import { Studio } from './features/Studio';
import { useProgress } from './storage';
import type { Data } from './types';
import { Empty,External } from './ui';
const nav = [['home', '⌂', 'Home'], ['discover', '✧', 'Discovery garden'], ['learn', '▤', 'Skill library'], ['library', '▥', 'My textbooks'], ['studio', '♧', 'Learning quests'], ['archive', '↺', 'Archive & weekly'], ['journal', '✎', 'Learning log'], ['labs', '⌘', 'Playgrounds'], ['roadmap', '↝', 'Your roadmap'], ['atlas', '◎', 'World atlas'], ['practice', '❀', 'Daily desk'], ['portfolio', '▧', 'Portfolio shelf']];
export function App() {
  const [data, setData] = useState<Data | null>(null), [loading, setLoading] = useState(false), [route, setRoute] = useState(location.hash.slice(1) || 'home');
  const store = useProgress();
  const checking = useRef(false);
  const checked = useRef(0);
  async function refresh() {
    if (checking.current) return;
    checking.current = true;
    setLoading(true);
    try {
      const next = await loadData();
      setData(previous => {
        if (!previous)
          return next;
        return {
          ...next,
          ...(next.errors.includes('feed') ? { feed: previous.feed, items: previous.items } : {}),
          ...(next.errors.includes('learning') ? { learning: previous.learning } : {}),
          ...(next.errors.includes('lessons') ? { lessons: previous.lessons } : {}),
          ...(next.errors.includes('atlas') ? { atlas: previous.atlas } : {}),
          ...(next.errors.includes('curriculum') ? { curriculum: previous.curriculum } : {})
        };
      });
    }
    finally {
      checking.current = false;
      checked.current = Date.now();
      setLoading(false);
    }
  }
  useEffect(() => {
    void refresh();
    const fn = () => setRoute(location.hash.slice(1) || 'home');
    addEventListener('hashchange', fn);
    const resume = () => {
      if (!document.hidden && Date.now() - checked.current >= 300000) void refresh();
    };
    const timer = setInterval(() => { if (!document.hidden) void refresh(); }, 300000);
    document.addEventListener('visibilitychange', resume);
    return () => {
      removeEventListener('hashchange', fn);
      document.removeEventListener('visibilitychange', resume);
      clearInterval(timer);
    };
  }, []);
  const [page, id] = route.split('/');
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  const embedded=new URLSearchParams(location.search).get('embedded')==='1';
  return <div className={'app-shell '+(embedded?'embedded':'')}>
    {!embedded&&<aside className="sidebar">
      <a href="#home" className="brand">
        <span className="brand-icon">✳</span>
        <div>little orbit<small>A HOME FOR YOUR CURIOSITY</small>
        </div>
      </a>
      <div className="sidebar-label">YOUR LITTLE CORNER</div>
      <nav id="nav" aria-label="Main navigation">{nav.map(([key, icon, name]) => <a key={key} href={'#' + key} aria-current={page === key ? 'page' : undefined}>
        <span>{icon}</span>{name}{key === 'discover' && <i>new</i>}</a>)}</nav>
      <a className="world-door" href="play/">
        <span>☁</span>
        <b>A world to wander</b>
        <small>A town of little things to build.</small>
        <strong>Enter 3D world ↗</strong>
      </a>
      <div className="private-note">◌ Your progress stays in this browser.<button onClick={store.backup}>Export private backup ↓</button>
      </div>
    </aside>}
    <main>
      <div className="topbar">
        <span>✿ Make a little room for wonder.</span>
        <div>
          <span className={'status-dot ' + (data?.feed.last_success ? 'ok' : '')} />
          <button onClick={() => void refresh()} disabled={loading}>{loading ? 'Checking…' : 'Refresh snapshot'}</button>
        </div>
      </div>{store.error && <p role="alert" className="notice">{store.error}</p>}{data?.errors.length ? <p className="notice" role="status">Some collections could not load: {data.errors.join(', ')}. Available collections are shown below.</p> : null}{!data ? <Empty>Opening your little corner of the internet…</Empty> : <Suspense fallback={<Empty>Opening your learning workspace…</Empty>}>{page==='library'?<Campus data={data} store={store} mode="library"/>:page==='campus'?<Campus data={data} store={store} mode={id}/>:page === 'studio' ? <Studio data={data} store={store} id={id} /> : page === 'archive' ? <Archive data={data} store={store} /> : page === 'journal' ? <Journal data={data} store={store} /> : page === 'home' ? <Home data={data} store={store} id={id} /> : page === 'discover' ? <Discovery key={id} data={data} store={store} id={id} /> : page === 'learn' ? <Learning data={data} store={store} id={id} /> : page === 'labs' ? (['workflow','webhooks','latency'].includes(id)?<Labs store={store} initial={id}/>:<Campus data={data} store={store} id={id}/>) : page === 'roadmap' ? <Roadmap data={data} store={store} /> : page === 'atlas' ? <Atlas data={data} /> : page === 'practice' ? <Practice data={data} store={store} /> : page === 'portfolio' || page === 'build' ? <Portfolio data={data} store={store} id={id} /> : <Empty>This path is still growing. <a href="#home">Return home</a>
      </Empty>}</Suspense>}<footer>Made for curious minds, one small discovery at a time. <External url="https://github.com/frdyli/little-orbit-house">See how this home is built</External> · <a href="third-party-notices.txt">Library licences</a>
      </footer>
    </main>
  </div>;
}
