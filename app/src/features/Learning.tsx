import { useEffect, useState } from 'react';
import type { Data, Item, Track, District } from '../types';
import type { Store } from '../ui';
import { External, Empty, Dialog, Heading, date, checkedTime, number } from '../ui';
export function Learning({ data, store, id }: {
    data: Data;
    store: Store;
    id?: string;
}) {
    const lesson = data.lessons.find(l => l.id === id);
    const [reveal, setReveal] = useState(false);
    useEffect(() => {
        setReveal(false);
        if (lesson)
            store.update({ lastActivity: { kind: 'learn', id: lesson.id, title: lesson.title } });
    }, [id]);
    if (lesson)
        return <>
      <a className="back-link" href="#learn">← All lessons & tracks</a>
      <Heading eyebrow={`${lesson.topic.toUpperCase()} / ABOUT ${lesson.minutes} MINUTES`} title={lesson.title}>{lesson.outcome}</Heading>
      <div className="lesson-layout">
        <article className="lesson-body">
          <section>
            <h2>The idea</h2>
            <p>{lesson.explanation}</p>
            <small>Before you start: {lesson.prerequisites.join(' · ')}</small>
          </section>
          <section>
            <span className="eyebrow">FOLLOW ONE CONCRETE EXAMPLE</span>
            <h2>A worked example</h2>
            <h4>Input</h4>
            <p>{lesson.example.input}</p>
            <pre>
              <code>{lesson.example.code}</code>
            </pre>
            <h4>Expected result</h4>
            <p>{lesson.example.output}</p>
            <h4>Why this design?</h4>
            <p>{lesson.example.why}</p>
          </section>
          <section className="prediction">
            <span className="eyebrow">PAUSE & PREDICT</span>
            <h3>{lesson.prediction.question}</h3>
            <button className="secondary" onClick={() => setReveal(!reveal)} aria-expanded={reveal}>{reveal ? 'Hide explanation' : 'Reveal explanation'}</button>{reveal && <p role="status">{lesson.prediction.answer}</p>}</section>
          <section>
            <h2>Where it breaks</h2>
            <p>{lesson.failure}</p>
            <h3>Your tiny build</h3>
            <p>{lesson.exercise}</p>
            <a className="primary" href={["replay-safe-api", "durable-agent-effects", "tail-latency"].includes(lesson.id) ? `#labs/${lesson.lab}` : "#studio"}>Explore related practice ↗</a>
          </section>
          <section>
            <h2>Check your understanding</h2>
            <p>{lesson.recall}</p>
            <ul>{lesson.rubric.map(r => <li key={r}>{r}</li>)}</ul>
            <label className="field">Your evidence or explanation<textarea aria-label="Your evidence or explanation" placeholder="A result, a test, or an explanation in your own words…" value={store.progress.notes[lesson.id] || ''} onChange={e => store.update({ notes: { [lesson.id]: e.target.value } })}/>
            </label>
            <label className="check">
              <input type="checkbox" checked={!!store.progress.lessons[lesson.id]} onChange={e => store.update({ lessons: { [lesson.id]: e.target.checked } })}/>I tried the exercise and checked the result</label>
            <small>Self-reported practice, saved privately on this browser.</small>
          </section>
          <section>
            <h2>Go to the source</h2>
            <ul>{lesson.sources.map(s => <li key={s.url}>
              <External url={s.url}>{s.label}</External>
            </li>)}</ul>
          </section>
        </article>
        <aside className="lesson-aside card">
          <span className="tile sage">▤</span>
          <h3>Learn it. Try it. Explain it.</h3>
          <p>Leave one piece of evidence, then recall the idea without looking.</p>
          <a href="#roadmap">Find your next step →</a>
          <hr />
          <p>Your notes are private. Use the backup button to keep a copy.</p>
        </aside>
      </div>
    </>;
    return <>
    <Heading eyebrow="THE SKILL LIBRARY" title="Open an idea. Make it yours.">Worked examples first. A little experiment next. Evidence of what you can actually explain.</Heading>
    <section className="card next-step"><div><h2>Start with foundations. Keep growing with the feed.</h2><p>Docker, AWS, Terraform and languages have guided practice packs. Every current discovery can open a source-derived quest.</p></div><a className="primary" href="#studio">Open learning quests →</a></section><div className="section-title"><h2>Editorial worked examples</h2></div><div className="three-grid">{data.lessons.map(l => <a className="card lesson-card" key={l.id} href={`#learn/${l.id}`}>
      <span className="category">{l.topic}</span>
      <h3>{l.title}</h3>
      <p>{l.outcome}</p>
      <div className="card-bottom">
        <span>{l.minutes} min · worked example</span>
        <b>{store.progress.lessons[l.id] ? '✓ Tried' : 'Open lesson →'}</b>
      </div>
    </a>)}</div>
    <div className="section-title">
      <div>
        <span className="eyebrow">BIGGER PATHS, SMALL STEPS</span>
        <h2>Your learning tracks</h2>
      </div>
      <a href="#roadmap">See a guided route ↗</a>
    </div>
    <p className="muted">Track checklists record your own practice, including progress from the 3D books. They are learning prompts, not completed courses.</p>
    <div className="two-grid">{data.learning.tracks.map(t => <TrackCard key={t.id} track={t} store={store}/>)}</div>
  </>;
}
function TrackCard({ track, store }: {
    track: Track;
    store: Store;
}) {
    return <section className="card track">
    <div className="eyebrow">{track.icon} {track.subtitle}</div>
    <h3>{track.title}</h3>{track.steps.map((step, i) => <label className="check" key={i}>
      <input type="checkbox" data-step={`${track.id}-${i}`} checked={!!store.progress.steps[`${track.id}-${i}`]} onChange={e => store.update({ steps: { [`${track.id}-${i}`]: e.target.checked } })}/>
      <span>{step}</span>
    </label>)}</section>;
}
