import { useState } from 'react';
import { challengeUrl, delivery, destination, dispatchId, nextRoute, type Delivery, type Stop } from '../../domain/campus/dispatch';
import { ParcelMap } from './ParcelMap';
import './post.css';

export function ShareParcel({ route }: { route: number }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = challengeUrl(route, location.href);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
    } catch { setState('manual'); }
  }
  return <div className="post-share">
    <button type="button" onClick={copy} title="Only the puzzle number is shared">
      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/>
      </svg>
      <span aria-live="polite">{state === 'copied' ? 'Puzzle link copied ✓' : 'Copy puzzle link'}</span>
    </button>
    {state === 'manual' && <input readOnly aria-label="Puzzle link" value={url} onFocus={e => e.target.select()}/>}
  </div>;
}

export function Messages({ input }: { input: Delivery }) {
  return <ol className="post-events" aria-label="Messages in arrival order">
    {input.events.length === 0 && <li>No updates received</li>}
    {input.events.map((event, i) => <li key={i}>
      <small>{i + 1}</small><code>v{event.version}</code><b>{event.stop}</b>
      <span className={!event.approved || event.version > input.asOf ? 'pending' : ''}>
        {!event.approved ? '◷ Pending' : event.version > input.asOf ? 'After cutoff' : '✓ Approved'}
      </span>
    </li>)}
  </ol>;
}

export function OrbitPost({ route }: { route: number }) {
  const [choice, setChoice] = useState<Stop>();
  const input = delivery(route);
  const target = destination(input);
  const correct = choice === target;
  const chosenVersion = input.events.find(e => e.stop === choice);
  const version = input.events.find(e => e.stop === target)!.version;
  return <section className="post-card" aria-label="Orbit Post puzzle">
    <div className="post-desk">
      <div className="post-kicker"><span>✉ &nbsp; Orbit Post</span> Parcel {String(route).padStart(2,'0')}</div>
      <h2>Where should Mochi go?</h2>
      <p>Three address changes arrived in this order. Pick the stop on the map with the <b>highest approved version</b>.</p>
      <Messages input={input}/>
      <div className={'post-hint ' + (correct ? 'right' : choice ? 'retry' : '')} aria-live="polite">
        {!choice ? 'Tap a place to send the parcel.' : correct
          ? 'Delivered! The ' + target + ' wins at v' + version + '. Arrival order can be misleading.'
          : !chosenVersion?.approved ? 'Still pending! Only an approved change can redirect Mochi.'
          : 'That change is approved, but v' + version + ' is newer. Try again.'}
      </div>
      <div className="actions">
        <a className="primary" href={'#labs/' + dispatchId(route)}>{correct ? 'Fix the delivery code →' : 'Debug with code →'}</a>
        {correct ? <a href={'#home/' + dispatchId(nextRoute(route))}>Next parcel ↻</a> : <ShareParcel route={route}/>}
      </div>
    </div>
    <ParcelMap active={choice} onPick={setChoice}/>
  </section>;
}
