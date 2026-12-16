import { lazy, Suspense, useState } from 'react';
import { LibraryShelf, useBooks } from './LibraryShelf';
import labContent from '../../../../content/labs.json';
const exercises = labContent.exercises;
const CodeWorkbench = lazy(() => import('./CodeWorkbench').then(m => ({ default: m.CodeWorkbench })));
const PromptBench = lazy(() => import('./CodeWorkbench').then(m => ({ default: m.PromptBench })));
import { completedConcepts, sgtDay, practiceStats } from '../../domain/campus/labs';
import { Heading } from '../../ui';
import type { Store } from '../../ui';
import type { Data } from '../../types';
import { PrerequisiteMap } from '../PrerequisiteMap';
import { Labs } from '../Labs';
export function Campus({ data, store, mode = 'lab', id }: {
    data: Data;
    store: Store;
    mode?: string;
    id?: string;
}) {
    const library = useBooks(), [query, setQuery] = useState('');
    const checked = completedConcepts(store.progress.codeRuns || {}), days = store.progress.practiceDays || [], practice = practiceStats(days);
    return <><Heading eyebrow="YOUR TOWN / LEARN BY MAKING" title={mode === 'library' ? 'Your books have a home.' : mode === 'skills' ? 'Choose a skill. Build some evidence.' : mode === 'review' ? 'A little recall, a stronger foundation.' : mode === 'prompt' ? 'Prompts deserve regression tests.' : 'Write it. Break it. Repair it.'}>Your own material, executable practice and a record you can revisit.</Heading><nav className="campus-tabs" aria-label="Learning workspaces">{[['library', '▤ My textbooks', '#library'], ['lab', '⌘ Code workshop', '#labs'], ['skills', '♧ Skill paths', '#campus/skills'], ['review', '🌱 FSRS recall', '#campus/review'], ['prompt', '✧ Prompt bench', '#campus/prompt'], ['simulations', '◎ Visual simulators', '#campus/simulations']].map(([key, label, href]) => <a className={mode === key ? 'selected' : ''} key={key} href={href}>{label}</a>)}</nav>
 <Suspense fallback={<p>Opening the workshop…</p>}>{mode === 'library' ? <LibraryShelf library={library} store={store}/> : mode === 'review' ? <LibraryShelf library={library} store={store} review/> : mode === 'prompt' ? <PromptBench store={store}/> : mode === 'simulations' ? <Labs store={store} initial={id}/> : mode === 'skills' ? <><section className="card"><h2>Your evidence map</h2><p>{checked.size} skills touched by passed code fixtures · {practice.activeDays} days with recorded practice · {days.includes(sgtDay()) ? 'A little practice kept today.' : 'One small exercise is enough to begin.'}</p><p>{practice.streak} day practice streak · {practice.longest} day longest streak</p><div className="practice-week" aria-label="Last fourteen practice days">{practice.week.map(d => <span key={d.day} className={d.active ? 'active' : ''} title={d.day} aria-label={d.day + (d.active ? ' practiced' : ' no recorded practice')}>{d.day.slice(-2)}</span>)}</div><p>These markers mean a local exercise passed, not mastery. Old notes and self-reported learning remain in your journal.</p><input type="search" aria-label="Search skill paths" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search API, Docker, Python, security, ML…"/></section><PrerequisiteMap curriculum={data.curriculum} entries={store.progress.journal} evidence={checked}/><div className="skill-path-grid">{data.curriculum.concepts.filter(c => `${c.title} ${c.group}`.toLowerCase().includes(query.toLowerCase())).map(c => { const lab = exercises.find(e => e.concepts.includes(c.id)); return <article className={'card ' + (checked.has(c.id) ? 'skill-checked' : '')} key={c.id}><span className="pill">{checked.has(c.id) ? '✓ Fixture evidence kept' : '○ Explore and practise'}</span><h3>{c.title}</h3><p>{c.summary}</p><small>Before this: {c.prerequisites.join(', ') || 'Start here'}</small><div className="actions"><a href={'#studio/' + c.id}>Learn & visualise →</a>{lab ? <a className="primary" href={'#labs/' + lab.id}>Write some code →</a> : <a href={'#studio/' + c.id}>Build an external artifact →</a>}</div></article>; })}</div></> : <CodeWorkbench store={store} initial={id} area={new URLSearchParams(location.search).get('area') || ''}/>}</Suspense></>;
}
