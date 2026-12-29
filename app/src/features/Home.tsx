import { OrbitPost } from './campus/OrbitPost';
import { nextRoute, routeNumber } from '../domain/campus/dispatch';
import {townContent} from '../domain/town';
import { selectItems,time } from '../lib';
import type { Data } from '../types';
import type { Store } from '../ui';
import { External,Heading,checkedTime } from '../ui';
export function Home({ data, store, id }: {
  data: Data;
  store: Store;
  id?: string;
}) {
  const { progress } = store;
  const previous = progress.codeRuns?.dispatch?.route;
  const route = id?.startsWith('dispatch-') ? routeNumber(id.slice(9)) : previous ? nextRoute(previous) : 1;
  const completed = Object.values(progress.lessons).filter(Boolean).length;
  const latest = selectItems(data.items, 'releases', '', '', progress.interests);
  const picks = (latest.length ? latest : selectItems(data.items, 'foryou', '', '', progress.interests)).slice(0, 3);
  return <>
    <div className="post-welcome">
      <Heading eyebrow="LITTLE ORBIT / TOWN SQUARE" title="Hello, curious human.">Play a quick puzzle, repair the code, then keep a story you can show.</Heading>
      <a className="primary" href="play/">Walk into your 3D town ↗</a>
    </div>
    <OrbitPost key={route} route={route}/>
    <div className="post-shortcuts">
      <a href="#studio">Open learning quests →</a>
      <a href="#library">Bring my own textbook ⤴</a>
      <a href="#journal">My recall queue ↗</a>
    </div>
    <div className="stats">
      <div>
        <strong>{data.items.length}</strong>
        <span>things to discover</span>
      </div>
      <div>
        <strong>{data.lessons.length}</strong>
        <span>worked lessons</span>
      </div>
      <div>
        <strong>{townContent.buildings.length+2}</strong>
        <span>places around town</span>
      </div>
      <div>
        <strong>{completed}</strong>
        <span>lessons you tried</span>
      </div>
    </div>
    <div className="section-title">
      <div>
        <span className="eyebrow">KEEP THE MOMENTUM, GENTLY</span>
        <h2>Your next little step</h2>
      </div>
      <a href="#roadmap">See your roadmap ↗</a>
    </div>
    <div className="three-grid">
      <a className="card path-card" href={progress.lastActivity ? `#${progress.lastActivity.kind}/${progress.lastActivity.id}` : '#learn/replay-safe-api'}>
        <span className="tile sage">▤</span>
        <small>LEARN SOMETHING USEFUL</small>
        <h3>{progress.lastActivity?.title || 'Build an API that survives a retry'}</h3>
        <p>A worked example, a failure to spot, and a little experiment.</p>
        <b>{progress.lastActivity ? 'Continue exploring' : 'Open your first lesson'} →</b>
      </a>
      <a className="card path-card" href="#labs/workflow">
        <span className="tile lilac">⌘</span>
        <small>TRY AN IDEA, SEE IT HAPPEN</small>
        <h3>Can your agent survive a crash?</h3>
        <p>Replay a tool action and see what happens to its side effects.</p>
        <b>Open the playground →</b>
      </a>
      <a className="card path-card" href="#portfolio">
        <span className="tile peach">▧</span>
        <small>TURN CURIOSITY INTO EVIDENCE</small>
        <h3>Build your portfolio, bit by bit</h3>
        <p>Capture a decision, an experiment, and what you learned.</p>
        <b>Visit your project shelf →</b>
      </a>
    </div>
    <div className="section-title">
      <div>
        <span className="eyebrow">FRESH FROM THE GARDEN</span>
        <h2>A few things to wonder about</h2>
      </div>
      <a href="#discover">Browse the garden ↗</a>
    </div>
    <div className="three-grid">{picks.map(item => <article className="card" key={item.url}>
      <span className="pill">{item.category}</span>
      <h3>{item.title}</h3>
      <p className="clamp">{item.description}</p>
      <External url={item.url}>Explore source</External>
    </article>)}</div>
    <Freshness data={data} />
  </>;
}
export function Freshness({ data }: {
  data: Data;
}) {
  return <details className="source-health">
    <summary>◌ Feed health · last successful collection {checkedTime(data.feed.last_success)} · {data.feed.sources.filter(s => s.status === 'ok').length}/{data.feed.sources.length} sources healthy</summary>
    <p>The collector is scheduled every 3 hours. GitHub may delay scheduled runs. This page rechecks the published snapshot every 5 minutes while visible. “Refresh snapshot” reads the latest publication; it does not start a crawl.</p>
    <p>Source dates and observed star counts are evidence of recency and popularity. They do not establish quality, safety or workplace approval.</p>
    <div className="health-list">{time(data.feed.last_success) < Date.now() - 12 * 3600000 && <p className="notice">This snapshot is over 12 hours old. Check failed sources or the latest publishing run.</p>}{data.feed.sources.map((s, i) => <div key={i}>
      <b>{s.status === 'ok' ? '✓' : '!'} {s.name}</b>
      <small>{s.status === 'ok' ? `${s.items ?? 0} items collected` : s.error || s.status}</small>
    </div>)}</div>
  </details>;
}
