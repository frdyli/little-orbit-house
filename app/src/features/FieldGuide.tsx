import { Dialog } from '../ui';
import { ToolUseCase } from './ToolNotebook';
import { useState } from 'react';
import type { Data, Item } from '../types';
import { freshGrowth, time } from '../lib';
import { readFocus, focusNames, briefing, excerpt, foundation, firstStep, conceptFor, toggleBookmark } from '../domain/briefing';
import { sourceKey, sourceActivity, startEntry } from '../domain/learning';
import { useCaseFor } from '../domain/curation';
import { checkedTime, date, External, type Store } from '../ui';
import './guide.css';

type Props = { data: Data; store: Store };
export function Briefing({ data, store, open }: Props & { open: (item: Item) => void }) {
  const { progress } = store;
  const focus = readFocus(progress.briefingFocus);
  const picks = briefing(data.items, focus);
  const skill = foundation(focus, data.curriculum.concepts, progress);
  const last = time(data.feed.last_success);
  const stale = !last || Date.now() - last > 12 * 3600000;
  const prior = progress.lastActivity;
  return <section className="briefing" aria-label="Personal tech briefing">
    <div className="brief-bar">
      <h2>Your tech briefing</h2>
      <span className={stale ? 'feed-late' : ''}>{stale ? 'Check feed health · ' : 'Updated '}{checkedTime(data.feed.last_success)}</span>
    </div>
    <div className="brief-topics" role="group" aria-label="Briefing focus">
      {Object.entries(focusNames).map(([key,label]) => <button aria-pressed={focus === key} key={key}
        onClick={() => store.update({ briefingFocus: key })}>{label}</button>)}
    </div>
    <div className="brief-columns">
      <div className="brief-list">
        {picks.map(({ item, kind }) => {
          const growth = freshGrowth(item);
          const detail = kind === 'Rising' && growth ? '+' + growth.stars.toLocaleString() + ' stars in ' + growth.hours.toFixed(1) + 'h'
            : kind === 'Practical' ? 'Guided trial' : date(item.published_at || item.created_at);
          return <button key={item.url} className="brief-row" onClick={() => open(item)}>
            <span className="brief-byline"><strong data-kind={kind}>{kind}</strong>{detail} · {item.publisher || item.category}
              {progress.journal[sourceKey(item.url)]?.notes.trim() && ' · Note kept'}</span>
            <b>{item.title}</b>
            <span className="brief-snippet">{kind === 'Practical' ? useCaseFor(item)?.problem : excerpt(item.description)}</span>
            <span className="brief-arrow" aria-hidden="true">↗</span>
          </button>;
        })}
        {!picks.length && <p>No recent matches in this field. Try the full collection or revisit a foundation.</p>}
        <div className="brief-nav">
          <a href={'#discover/focus-' + focus}>Browse {focus === 'all' ? 'all discoveries' : focusNames[focus]} →</a>
          <a href="#discover/saved">Saved & notes</a>
          <a href="#archive">Past weeks</a>
        </div>
      </div>
      {skill && <article className="brief-practice">
        <span className="brief-label">✦ &nbsp; FOUNDATION TO PRACTISE</span>
        <h3>{skill.title}</h3>
        <p>{skill.recall}</p>
        <a className="primary" href={'#studio/' + skill.id}>Learn with an example →</a>
        {prior && <a className="brief-resume" href={'#' + prior.kind + '/' + prior.id}>Continue · {prior.title} ↗</a>}
      </article>}
    </div>
    <details className="brief-method">
      <summary>What gets picked and when?</summary>
      <p>Up to three items match your saved field using titles, categories, publisher names, repository topics and curated trials. Dated releases and posts from 14 days come first, then measured star growth and papers from 30 days. Open spots can feature a guided trial or a repository created in 30 days.</p>
      <p>Rising uses stars per hour over 18–30 hours, measured within the last 36 hours. For this shortlist, uncurated repos need a reported licence and at least one fork. Those signals cannot verify quality or safety. The full garden keeps the broader sample.</p>
      <p>Collection is scheduled every three hours and may run late. This tab checks for published data every five minutes when visible. Your practice suggestion follows your field and recall log.</p>
    </details>
  </section>;
}

export function StudySource({ item, data, store, close }: Props & { item: Item; close: () => void }) {
  const key = sourceKey(item.url);
  const current = store.progress.journal[key];
  const concept = conceptFor(item, data.curriculum.concepts);
  const brief = useCaseFor(item);
  const paper = item.resource_type === 'paper';
  const [showName, setShowName] = useState(false);
  const source = item.publisher || new URL(item.url).hostname;
  function write(notes: string) {
    const base = current ?? startEntry(sourceActivity(item, data.curriculum));
    store.update({ journal: { [key]: { ...base, notes, updatedAt: new Date().toISOString() } } });
  }
  function begin() {
    if (!current) write('');
    close();
  }
  const practice = concept?.id === 'time-series' || concept?.id === 'ml-baselines' ? ['split','Check for time leakage']
    : concept?.id === 'agents' || concept?.id === 'systems' ? ['dispatch-1','Test out-of-order updates']
    : concept?.id === 'observability' ? ['latency','Explore tail latency']
    : concept?.id === 'sql' ? ['sql-revenue','Debug a SQL total']
    : concept?.id === 'api-reliability' ? ['dedupe','Handle a retry'] : undefined;
  return <div className="study-source">
    <div className="brief-byline">{source} · {item.resource_type || item.kind || 'Source'} · {item.published_at ? date(item.published_at) : 'Date unconfirmed'}</div>
    {paper && <p className="notice">Preprint. Check the paper version, methods and evidence before relying on the authors’ conclusions.</p>}
    <p>{excerpt(item.description) || item.title}</p>
    <div className="actions">
      <External url={item.url}>{paper ? 'Read original paper' : 'Read original source'}</External>
      {brief && <External url={brief.source}>Official guide</External>}
      <button className="guide-bookmark" aria-pressed={store.progress.saved.includes(item.id)}
        onClick={() => store.update(toggleBookmark(item, store.progress))}>
        {store.progress.saved.includes(item.id) ? '♥ Bookmarked' : '♡ Bookmark'}
      </button>
      {item.inspection?.files.filter(f => /readme/i.test(f.path)).slice(0,1).map(f => <External key={f.url} url={f.url}>Pinned README</External>)}
    </div>
    <div className="study-trial">
      <span className="brief-label">SUGGESTED FIRST EXPERIMENT</span>
      {brief && item.resource_type === 'repository' && <h3>{brief.problem}</h3>}
      <p>{firstStep(item)}</p>
      {concept && <details>
        <summary>Related foundation · {concept.title}</summary>
        <p>{concept.summary}</p>
        <div className="actions">
          <a href={'#studio/' + concept.id} onClick={close}>Practise the concept →</a>
          {concept.resources[0] && <External url={concept.resources[0].url}>Foundation reference</External>}
        </div>
      </details>}
      <div className="actions">
        <a className="primary" href={'#studio/' + encodeURIComponent(key)} onClick={begin}>Start a learning quest →</a>
        {practice && <a href={'#labs/' + practice[0]} onClick={close}>{practice[1]} →</a>}
      </div>
    </div>
    <label className="field">My private note
      <textarea aria-label="My private discovery note" rows={3} placeholder="What changed? When would I use it? Add #project or #research to find it later."
        value={current?.notes ?? ''} onChange={e => { write(e.target.value); setShowName(true); }}/>
    </label>
    <div className="brief-nav">
      <small>{store.error ? 'In memory · export a backup' : showName ? 'Saved in this browser ✓' : 'Notes autosave in your learning log.'}</small>
      <a href="#discover/saved" onClick={close}>Search saved notes →</a>
    </div>
    {current && current.activity.revision !== sourceActivity(item, data.curriculum).revision &&
      <p>The source has changed. Your learning quest keeps the version you studied.</p>}
  </div>;
}

export function RepoDetail({ item, data, store, close }: Props & {
  item: Item;
  close: () => void;
}) {
  const i = item.inspection;
  return <Dialog title={item.title} close={close}>
    <span className="pill">{item.category}</span>
    <StudySource item={item} data={data} store={store} close={close}/>
    {(item.resource_type === 'repository' || item.repo || !!store.progress.toolTrials?.[item.url]) && <ToolUseCase item={item} store={store}/>}
    {item.date_note && <p className="notice">{item.date_note}</p>}{item.quest && <section>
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
    </> : item.resource_type === 'repository' && <p className="notice">Source inspection is pending or unavailable.</p>}<section className="reading-guide">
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
