import { labId } from '../../domain/campus/dispatch';
import { passed } from '../../domain/campus/labs';
import type { Store } from '../../ui';

export function CodingArtifacts({ store }: { store: Store }) {
  const runs = Object.values(store.progress.codeRuns || {});
  if (!runs.length) return null;
  return <section className="space-top">
    <h2>My executable practice</h2>
    <div className="two-grid">{runs.map(r => <article className="card" key={r.id}>
      <span className="pill">{passed(r) ? 'Fixture checked' : 'Still repairing'} · {r.language}</span>
      <h3>{r.title}</h3>
      <p>{r.explanation}</p>
      <div className="actions">
        <a href={'#labs/' + labId(r)}>Reopen code and tests →</a>
        <a href={'#portfolio/' + r.exerciseId}>Preview case study ↗</a>
      </div>
      <button className="text-button" onClick={() => {
        const { draft } = store.progress;
        const existing = ['title', 'problem', 'design', 'validation', 'results', 'next'].some(key => draft[key]);
        if (existing && !window.confirm('Replace your private case study draft with this exercise?')) return;
        store.update({ draft: {
          title: r.title, problem: 'Practice task · ' + r.title, design: [r.explanation, r.tradeoff].filter(Boolean).join('\n\n'),
          validation: JSON.stringify(r.results, null, 2), results: 'Local ' + r.language + ' fixture results for these inputs only.',
          next: 'Build and ship an external project using this idea.',
        } });
        location.hash = 'portfolio/' + r.exerciseId;
      }}>Draft portfolio case study ↗</button>
    </article>)}</div>
  </section>;
}
