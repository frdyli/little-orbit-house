import { useEffect, useState } from 'react';
import type { Data, Item, Track, District } from '../types';
import type { Store } from '../ui';
import { External, Empty, Dialog, Heading, date, checkedTime, number } from '../ui';
export function Roadmap({ data, store }: {
    data: Data;
    store: Store;
}) {
    const [selected, setSelected] = useState('swe');
    const track = data.learning.tracks.find(t => t.id === selected) || data.learning.tracks[0];
    if (!track)
        return <Empty>Learning routes are temporarily unavailable.</Empty>;
    const lessonIds = data.curriculum.trackLessons[track.id] || ['source-backed-discovery'];
    const done = track.steps.filter((_, i) => store.progress.steps[`${track.id}-${i}`]).length;
    return <>
      <Heading eyebrow="A ROUTE, NOT A RACE" title="Where do you want to grow?">Start with workplace engineering. Wander into ML, graphs or quant. Leave an artifact at each stop.</Heading>
      <section className="card next-step"><div><h2>A foundation route with prerequisites.</h2><p>The learning-quest map recommends your next foundation from the content graph and your own practice evidence.</p></div><a className="primary" href="#studio">Open the junior SWE route →</a></section><label className="field inline-field space-top">Choose a track<select value={selected} onChange={e => setSelected(e.target.value)}>{data.learning.tracks.map(t => <option value={t.id} key={t.id}>{t.icon} {t.title}</option>)}</select>
      </label>
      <div className="roadmap-layout">
        <section>
          <div className="section-title">
            <h2>{track.title}</h2>
            <span>{done}/{track.steps.length} tried</span>
          </div>
          <div className="roadmap">{track.steps.map((step, i) => <article className={'roadmap-step ' + (store.progress.steps[`${track.id}-${i}`] ? 'done' : '')} key={i}>
            <div className="step-number">{store.progress.steps[`${track.id}-${i}`] ? '✓' : i + 1}</div>
            <div>
              <span className="eyebrow">{i === 0 ? 'BEGIN HERE' : `THEN TRY ${i + 1}`}</span>
              <h3>{step}</h3>
              <p>Deliverable: a small working example, a failing case and a short explanation of your design.</p>
              <label className="check">
                <input type="checkbox" checked={!!store.progress.steps[`${track.id}-${i}`]} onChange={e => store.update({ steps: { [`${track.id}-${i}`]: e.target.checked } })}/>I practiced this and kept evidence</label>
            </div>
          </article>)}</div>
        </section>
        <aside>
          <section className="card">
            <span className="tile lilac">↝</span>
            <h3>Related worked lessons</h3>
            <p>These support parts of this track. The checklist extends beyond the six authored lessons currently available.</p>{lessonIds.map(id => { const l = data.lessons.find(x => x.id === id); return l ? <a className="list-link" key={id} href={`#learn/${id}`}>{l.title} →</a> : null; })}</section>
          <section className="card space-top">
            <h3>Turn the route into a project</h3>
            <p>For your SWE portfolio: build a replay-safe API, add a queue, trace one failure and measure latency under a stated workload.</p>
            <a href="#portfolio">Draft the case study →</a>
          </section>
        </aside>
      </div>
    </>;
}
