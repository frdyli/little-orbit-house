import { useState } from 'react';
import type { Curriculum,LearningEntry } from '../domain/learning';
export function PrerequisiteMap({ curriculum, entries,evidence }: {
  curriculum: Curriculum;
  entries: Record<string, LearningEntry>;
  evidence?:Set<string>;
}) {
  const [id, setId] = useState('docker'); const selected = curriculum.concepts.find(c => c.id === id) || curriculum.concepts[0]; if (!selected)
    return null; const before = selected.prerequisites.map(id => curriculum.concepts.find(c => c.id === id)!).filter(Boolean); const after = curriculum.concepts.filter(c => c.prerequisites.includes(selected.id)); const rows = [before, [selected], after]; return <details className="card space-top" open={evidence?true:undefined}>
      <summary>◎ Explore the foundation dependency map</summary>
      <p>Edges mean “build this foundation before that one.” You may still open any guide. {evidence?'Green marks skills touched by passed code fixtures, not mastery.':'Green reflects your own reported explanations.'}</p>
      <label className="field inline-field">Inspect a concept<select aria-label="Inspect a foundation concept" value={selected.id} onChange={e => setId(e.target.value)}>{curriculum.concepts.map(c => <option value={c.id} key={c.id}>{c.title}</option>)}</select>
      </label>
      <svg className="prerequisite-map" viewBox="0 0 850 280" role="img" aria-label="Selected foundation and its prerequisite relationships">{rows.map((nodes, row) => nodes.slice(0, 5).map((c, i) => {
        const x = 425 + (i - (nodes.length - 1) / 2) * 165, y = 30 + row * 100; return <g key={c.id}>{row !== 1 && <line x1={x} y1={row === 0 ? y + 35 : y} x2="425" y2={row === 0 ? 130 : 165} stroke="#aab99a" strokeWidth="1.5" />}<a href={'#studio/' + c.id} aria-label={'Open ' + c.title}>
          <rect x={x - 76} y={y} width="152" height="40" rx="12" fill={(evidence?evidence.has(c.id):entries[c.id]?.status === 'explained') ? '#bdcfa9' : row === 1 ? '#75886a' : '#e6ecde'} />
          <text x={x} y={y + 24} textAnchor="middle" fontSize="10" fill={row === 1&&!(evidence?evidence.has(c.id):entries[c.id]?.status==='explained') ? 'white' : '#4d6145'}>{c.title.length > 25 ? c.title.slice(0, 24) + '…' : c.title}</text>
        </a>
        </g>;
      }))}</svg>
      <div className="two-grid">
        <div>
          <b>Builds on</b>
          <ul>{before.length ? before.map(c => <li key={c.id}>
            <a href={'#studio/' + c.id}>{c.title}</a>
          </li>) : <li>No prerequisites</li>}</ul>
        </div>
        <div>
          <b>Helps unlock</b>
          <ul>{after.length ? after.map(c => <li key={c.id}>
            <a href={'#studio/' + c.id}>{c.title}</a>
          </li>) : <li>Apply it in your own project.</li>}</ul>
        </div>
      </div>
    </details>;
}
