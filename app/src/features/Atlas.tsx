import { useEffect, useState } from 'react';
import type { Data, Item, Track, District } from '../types';
import type { Store } from '../ui';
import { External, Empty, Dialog, Heading, date, checkedTime, number } from '../ui';
const districtRoutes: Record<string, string> = { 'home-commons': 'home', 'release-harbor': 'discover', 'repository-quarter': 'discover', 'foundations-library': 'learn', 'systems-city': 'learn/replay-safe-api', 'performance-valley': 'labs/latency', 'agent-foundry': 'labs/workflow', 'ml-conservatory': 'learn/retrieval-baseline', 'decision-gardens': 'roadmap', 'graph-observatory': 'learn/planning-versus-execution', 'quant-coast': 'roadmap', 'creative-village': 'discover', 'project-yard': 'portfolio', 'architecture-museum': 'portfolio' };
export function Atlas({ data }: {
  data: Data;
}) {
  const [selected, setSelected] = useState<District | null>(null); const districts = data.atlas.districts; return <>
    <Heading eyebrow="THE WORLD ATLAS" title="A bigger world for your ideas.">Fourteen districts connect discoveries to engineering, experiments and projects. Pick a place, then explore on foot.</Heading>
    <div className="atlas-layout">
      <section className="atlas-map" aria-label="Learning district map">
        <div className="map-caption">LITTLE ORBIT ARCHIPELAGO <small>select a district to explore</small>
        </div>
        <svg viewBox="0 0 700 650" aria-label="Fourteen connected learning districts" role="img">
          <defs>
            <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#c4cbbb" />
            </pattern>
          </defs>
          <rect width="700" height="650" fill="url(#dots)" />{data.atlas.connections.map((c, i) => {
            const a = districts.find(d => d.id === c.from), b = districts.find(d => d.id === c.to); if (!a || !b)
              return null; const ai = districts.indexOf(a), bi = districts.indexOf(b); const point = (n: number) => n === 0 ? [350, 325] : [350 + 245 * Math.cos((n - 1) * Math.PI * 2 / 13 - Math.PI / 2), 325 + 245 * Math.sin((n - 1) * Math.PI * 2 / 13 - Math.PI / 2)]; const [x1, y1] = point(ai), [x2, y2] = point(bi); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b7c1ad" strokeDasharray="4 7" />;
          })}{districts.map((d, i) => {
            const angle = (i - 1) * Math.PI * 2 / 13 - Math.PI / 2, x = i === 0 ? 350 : 350 + 245 * Math.cos(angle), y = i === 0 ? 325 : 325 + 245 * Math.sin(angle); return <g key={d.id} role="button" tabIndex={0} aria-label={d.title} onClick={() => setSelected(d)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelected(d);
              }
            }} className={selected?.id === d.id ? 'district selected' : 'district'}>
              <ellipse cx={x} cy={y + 7} rx="49" ry="31" fill="#cfceb9" />
              <ellipse cx={x} cy={y} rx="49" ry="31" fill={['#dce4ce', '#e5dcf0', '#f1dfcc', '#d5e6e3'][i % 4]} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="24" fill="#667759">{['⌂', '⚑', '⌘', '▤', '▥', '⌁', '⚙', '✿', '♧', '◎', '⌁', '✦', '⚒', '▧'][i]}</text>
              <text x={x} y={y + 48} textAnchor="middle" fontSize="11" fill="#47523f">{d.title}</text>
            </g>;
          })}</svg>
        <p>Map connections describe learning relationships. The 3D world uses bridges around home and portals to the outer districts.</p>
      </section>
      <aside className="card atlas-detail">{selected ? <>
        <span className="eyebrow">YOUR NEXT DESTINATION</span>
        <h2>{selected.title}</h2>
        <p>{selected.question}</p>
        <h4>What you can make here</h4>
        <p>{selected.learnerOutput}</p>
        <div className="actions vertical">
          <a className="primary" href={`play/?district=${selected.id}`}>Visit in 3D ↗</a>
          <a className="secondary" href={'#' + (districtRoutes[selected.id] || 'learn')}>Open the learning collection →</a>
        </div>
        <ul>{selected.landmarks.map(l => <li key={l.title}>{l.title}</li>)}</ul>
        <small>The district opens shared lessons, directories or simulations. Specialized interactive exhibits are being built in stages.</small>
      </> : <>
        <span className="tile sage">◎</span>
        <h2>Follow your curiosity.</h2>
        <p>Click an island to see its learning question, a useful output and a way into the world.</p>
        <a className="primary" href="play/">Start at home ↗</a>
      </>}</aside>
    </div>
    <div className="district-directory">{districts.map(d => <button key={d.id} onClick={() => setSelected(d)} aria-pressed={selected?.id === d.id}>{d.title} ↗</button>)}</div>
  </>;
}
