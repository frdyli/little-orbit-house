import { passed } from '../../domain/campus/labs';
import type { Store } from '../../ui';
export function CodingArtifacts({ store }: {
    store: Store;
}) { const runs = Object.values(store.progress.codeRuns || {}); if (!runs.length)
    return null; return <section className="space-top"><h2>My executable practice</h2><div className="two-grid">{runs.map(r => <article className="card" key={r.id}><span className="pill">{passed(r) ? 'Fixture checked' : 'Still repairing'} · {r.language}</span><h3>{r.title}</h3><p>{r.explanation}</p><a href={'#labs/' + r.exerciseId}>Reopen code and tests →</a><button className="text-button" onClick={() => { store.update({ draft: { title: r.title, problem: 'Practice task: ' + r.title, design: r.explanation, validation: JSON.stringify(r.results, null, 2), results: 'Local ' + r.language + ' fixture results. Scope: these inputs only.', next: 'Build and ship an external project using this idea.' } }); location.hash = 'portfolio'; }}>Draft portfolio case study ↗</button></article>)}</div></section>; }
