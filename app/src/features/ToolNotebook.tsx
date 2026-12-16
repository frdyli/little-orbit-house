import { useState } from 'react';
import type { Item } from '../types';
import type { Store } from '../ui';
import { External, date, number } from '../ui';
import { useCaseFor } from '../domain/curation';
import type { ToolTrial } from '../domain/curation';
export function ToolUseCase({ item, store }: {
    item: Item;
    store: Store;
}) {
    const u = useCaseFor(item), prior = store.progress.toolTrials?.[item.url];
    const [draft, setDraft] = useState<ToolTrial>(() => prior || { url: item.url, title: item.title, problem: '', result: '', constraints: '', decision: 'assess', updatedAt: new Date().toISOString(), snapshot: { stars: item.stars, license: item.license, checkedAt: item.checked_at } }), [message, setMessage] = useState('');
    function save() { if (!draft.problem.trim())
        return setMessage('Name your actual problem before deciding.'); if (draft.decision === 'adopt' && !draft.result.trim())
        return setMessage('Keep a trial result before recording personal adoption.'); store.update({ toolTrials: { [item.url]: { ...draft, updatedAt: new Date().toISOString() } } }); setMessage('Private tool decision saved. This is your evaluation, not a corporate approval.'); }
    return <section className="tool-use-case"><div className="eyebrow">PROBLEM → SMALL TRIAL → YOUR DECISION</div><h3>Would this earn a place in your project?</h3>{u ? <>
    <dl className="definitions"><dt>Useful when</dt><dd>{u.problem}</dd><dt>Skip or reconsider when</dt><dd>{u.skip}</dd><dt>A concrete first trial</dt><dd>{u.trial}</dd></dl>
    <p><External url={u.source}>Official capability reference</External> · Editorial trial suggestion; results are not pre-verified.</p><ul>{u.checks.map(c => <li key={c}>{c}</li>)}</ul>
  </> : <p className="notice">This source has metadata and a learning template, but no reviewed use-case brief yet. Popularity alone is not evidence of usefulness.</p>}
    <div className="source-facts"><span>Interest: {typeof item.stars === 'number' ? number(item.stars) + ' GitHub stars' : 'not measured'}</span><span>Users: not measured</span><span>Corporate adoption: not verified</span><span>Licence: {item.license && item.license !== 'NOASSERTION' ? item.license : 'inspect original licence'}</span><span>Last push: {date(item.pushed_at)}</span><span>Snapshot: {date(item.checked_at)}</span></div>
    <details className="trial-notebook" open={!!prior}><summary>My private tool decision notebook{prior ? ' · ' + prior.decision : ''}</summary><p>Assess = worth investigating. Trial = testing. Adopt = works for my recorded use case. Hold = not a fit now. These are personal decisions.</p>
      <label>My actual problem<textarea aria-label="My actual problem" value={draft.problem} onChange={e => setDraft({ ...draft, problem: e.target.value })} rows={2}/></label>
      <label>Trial result or evidence<textarea aria-label="Tool trial result" value={draft.result} onChange={e => setDraft({ ...draft, result: e.target.value })} rows={3} placeholder="Input, result, expected result, time/cost, link to a test…"/></label>
      <label>Constraints and tradeoffs<textarea aria-label="Tool constraints" value={draft.constraints} onChange={e => setDraft({ ...draft, constraints: e.target.value })} rows={2}/></label>
      <label>My decision<select aria-label="My tool decision" value={draft.decision} onChange={e => setDraft({ ...draft, decision: e.target.value as ToolTrial['decision'] })}><option value="assess">Assess</option><option value="trial">Trial</option><option value="adopt">Adopt for this use case</option><option value="hold">Hold</option></select></label>
      <button className="primary" onClick={save}>Save tool decision</button><p role="status">{message}</p>{prior && <small>Saved {date(prior.updatedAt)} · included in your full private backup.</small>}
    </details></section>;
}
export function ToolComparison({ items, store, remove }: {
    items: Item[];
    store: Store;
    remove: (id: string) => void;
}) {
    if (!items.length)
        return null;
    return <section className="comparison card"><div className="eyebrow">UP TO THREE TOOLS / EVIDENCE, NOT A UNIVERSAL SCORE</div><h2>Which fits this job?</h2><div className="table-scroll"><table><thead><tr><th>Decision evidence</th>{items.map(i => <th key={i.url}>{i.title}<button aria-label={'Remove ' + i.title + ' from comparison'} onClick={() => remove(i.url)}>×</button></th>)}</tr></thead><tbody>{[
            ['Problem it helps solve', ...items.map(i => useCaseFor(i)?.problem || 'No editorial use case yet')],
            ['Tradeoff', ...items.map(i => useCaseFor(i)?.skip || 'Needs investigation')],
            ['GitHub interest', ...items.map(i => typeof i.stars === 'number' ? number(i.stars) + ' stars · not users' : 'Not measured')],
            ['Licence in snapshot', ...items.map(i => i.license && i.license !== 'NOASSERTION' ? i.license : 'Inspect original licence')],
            ['Last source push', ...items.map(i => date(i.pushed_at))],
            ['My trial', ...items.map(i => store.progress.toolTrials?.[i.url]?.result || 'No trial evidence kept')],
            ['My decision', ...items.map(i => store.progress.toolTrials?.[i.url]?.decision || 'Not evaluated')]
        ].map(([label, ...cells]) => <tr key={label}><th>{label}</th>{cells.map((cell, n) => <td key={items[n].url}>{cell}</td>)}</tr>)}</tbody></table></div><p>Compare alternatives for the same problem. Different jobs need different tools; stars do not establish user counts or corporate approval.</p></section>;
}
