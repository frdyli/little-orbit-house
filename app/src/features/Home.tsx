import { useState } from 'react';
import type { Data, Item } from '../types';
import type { Store } from '../ui';
import { Heading, checkedTime } from '../ui';
import { time } from '../lib';
import { Briefing, RepoDetail } from './FieldGuide';
import { OrbitPost } from './campus/OrbitPost';
import { nextRoute, routeNumber } from '../domain/campus/dispatch';

export function Home({ data, store, id }: { data: Data; store: Store; id?: string }) {
  const [selected, setSelected] = useState<Item | null>(null);
  const previous = store.progress.codeRuns?.dispatch?.route;
  const shared = id?.startsWith('dispatch-');
  const route = shared ? routeNumber(id?.slice(9)) : previous ? nextRoute(previous) : 1;
  const puzzle = <OrbitPost key={route} route={route}/>;
  return <>
    <div className="post-welcome">
      <Heading eyebrow="LITTLE ORBIT / TOWN SQUARE" title="Hello, curious human.">
        {shared ? 'Help Mochi deliver a parcel, then test the code behind the route.' : 'Find a useful tool, understand the idea behind it and try it yourself.'}
      </Heading>
      <a className="primary" href="play/">Walk into your 3D town ↗</a>
    </div>
    {shared && puzzle}
    <Briefing data={data} store={store} open={setSelected}/>
    {!shared && puzzle}
    <div className="post-shortcuts">
      <a href="#studio">Learning quests →</a>
      <a href="#library">Bring my own textbook ⤴</a>
      <a href="#journal">My recall queue ↗</a>
      <a href="#portfolio">Portfolio evidence →</a>
    </div>
    {selected && <RepoDetail key={selected.url} item={selected} data={data} store={store} close={() => setSelected(null)}/>}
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
