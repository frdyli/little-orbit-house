import { useEffect, useState } from 'react';
import type { Data, Item, Track, District } from '../types';
import type { Store } from '../ui';
import { External, Empty, Dialog, Heading, date, checkedTime, number } from '../ui';
const localDay = () => new Date().toLocaleDateString('en-CA');
export function Practice({ data, store }: {
    data: Data;
    store: Store;
}) {
    const today = localDay(), habits = store.progress.habits[today] || {};
    const [reflection, setReflection] = useState(store.progress.notes[`reflection-${today}`] || '');
    return <>
    <Heading eyebrow="THE DAILY DESK" title="A little practice goes a long way.">No broken streaks. No race. Come back for something useful, then go and make something with it.</Heading>
    <div className="two-grid">
      <section className="card">
        <span className="eyebrow">TODAY / {today}</span>
        <h2>Three gentle invitations</h2>{[['discover', 'Discover one thing worth understanding'], ['practice', 'Try one small engineering experiment'], ['explain', 'Explain an idea without looking']].map(([key, label]) => <button key={key} className="habit" data-habit={key} aria-pressed={!!habits[key]} onClick={() => store.update({ habits: { [today]: { ...habits, [key]: !habits[key] } } })}>
          <span>{habits[key] ? '✓' : '○'}</span>{label}</button>)}<p className="muted">A few minutes count. These are private self-reported habits.</p>
      </section>
      <section className="card">
        <h2>Leave a thought for tomorrow.</h2>
        <label className="field">A private thought for today<textarea aria-label="A private thought for today" value={reflection} onChange={e => setReflection(e.target.value)} placeholder="Today I noticed… Next I want to try…"/>
        </label>
        <button className="primary" onClick={() => store.update({ notes: { [`reflection-${today}`]: reflection } })}>Save reflection</button>
      </section>
    </div>
    <section className="card space-top">
      <span className="eyebrow">MAKE THE GARDEN YOURS</span>
      <h2>What catches your curiosity?</h2>
      <p>These topics filter “For you.” They stay in your browser.</p>
      <div className="interest-grid">{data.learning.categories.map(c => <button key={c} aria-pressed={store.progress.interests.includes(c)} onClick={() => store.update({ interests: store.progress.interests.includes(c) ? store.progress.interests.filter(i => i !== c) : [...store.progress.interests, c] })}>{store.progress.interests.includes(c) ? '✓ ' : ''}{c}</button>)}</div>
    </section>
    <section className="card space-top">
      <h2>A good return visit</h2>
      <p>Recall yesterday’s idea before rereading it. Test one variation. Keep the result, including when it fails.</p>
      <div className="actions">
        <a href="#learn">Open your library →</a>
        <a href="#labs">Run a small experiment →</a>
        <button className="text-button" onClick={store.backup}>Export all private progress ↓</button>
      </div>
    </section>
  </>;
}
