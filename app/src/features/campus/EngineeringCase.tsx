import { useState } from 'react';
import { passed } from '../../domain/campus/labs';
import { baseline, caseMarkdown } from '../../domain/campus/caseStudy';
import { labId } from '../../domain/campus/dispatch';
import { ShareParcel } from './OrbitPost';
import type { Store } from '../../ui';

export function EngineeringCase({ store, initial }: { store: Store; initial?: string }) {
  const runs = Object.values(store.progress.codeRuns ?? {}).filter(passed)
    .sort((a,b) => Date.parse(b.at) - Date.parse(a.at));
  const [selected, setSelected] = useState(runs.find(r => r.exerciseId === initial)?.id ?? '');
  const run = runs.find(r => r.id === selected) ?? runs[0];
  if (!run) return <section className="post-brief post-heading">
    <div>
      <span className="eyebrow">PLAYABLE CASE STUDY / ORBIT POST</span>
      <h2>Which message should a system trust?</h2>
      <p>Route a parcel, break a delivery rule and test your repair. Keep a passing run to see your own case study here.</p>
    </div>
    <a href="#home/dispatch-1" className="primary">Play Orbit Post →</a>
  </section>;
  const before = baseline(run);
  return <section className="post-brief" aria-label="Engineering case study">
    <div className="post-heading">
      <span className="eyebrow">PRIVATE PREVIEW / SAVED PRACTICE</span>
      {runs.length > 1 && <select aria-label="Saved exercise" value={run.id} onChange={e => setSelected(e.target.value)}>
        {runs.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
      </select>}
    </div>
    <h2>{run.title}</h2>
    <div className="post-score">
      {before && <span>Last arrival <b>{before.hits}/{before.total}</b> → </span>}
      Saved run <b>{run.results.length}/{run.results.length}</b> tests passed
    </div>
    <p><b>Decision</b> · {run.explanation}</p>
    {run.tradeoff && <p><b>Trade-off</b> · {run.tradeoff}</p>}
    <details key={run.id}>
      <summary>Review the saved code and test results</summary>
      <pre>{run.code}</pre>
      {run.results.map((r,i) => <div key={i}>✓ {r.name} · {JSON.stringify(r.actual)}</div>)}
    </details>
    <p>{run.usedReference && <b>Used the reference implementation. </b>}These results cover the local examples only. The Markdown file includes your saved code and notes. {before && 'The puzzle link shares only the challenge.'}</p>
    <div className="actions">
      <button className="primary" onClick={() => store.download('engineering-case.md', caseMarkdown(run, location.href), 'text/markdown')}>Export engineering case .md</button>
      <a href={'#labs/' + labId(run)}>Reopen in workshop →</a>
      {before && run.route && <ShareParcel route={run.route}/>}
    </div>
  </section>;
}
