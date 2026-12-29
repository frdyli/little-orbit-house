import { stops, type Stop } from '../../domain/campus/dispatch';

const tracks: Record<Stop, string> = {
  Bakery: 'M285 318 C219 328 124 312 110 241',
  Library: 'M310 323 C437 269 231 245 310 163',
  Garden: 'M337 325 C465 340 542 303 510 244',
};

// Deliberately drawn as a scalable street map. The HTML labels double as
// keyboard-accessible targets, so no canvas hit testing is required.
export function ParcelMap({ active, onPick }: { active?: Stop; onPick?: (stop: Stop) => void }) {
  return <div className="parcel-map">
    <svg viewBox="0 0 620 390" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id="post-sky" x2="0" y2="1">
          <stop stopColor="#bce4ec"/><stop offset=".53" stopColor="#ffedc7"/>
        </linearGradient>
        <linearGradient id="post-lawn" x2=".15" y2="1">
          <stop stopColor="#d6e9a9"/><stop offset="1" stopColor="#98cd98"/>
        </linearGradient>
        <g id="post-tree">
          <ellipse cy="30" rx="26" ry="7" fill="#679971" opacity=".35"/>
          <path d="M0 28V-7" stroke="#98664d" strokeWidth="9"/>
          <path d="M-23 -6Q-23 -21 -13 -29Q-9 -45 3 -44Q17 -44 21 -23Q35 10 7 14Q-21 18 -23 -6" fill="#539571"/>
          <path d="M-21 -6Q-23 -21 -13 -29Q-9 -45 3 -44Q11 -43 13 -31Q20 -3 1 3Q-17 9 -21 -6" fill="#74b681"/>
          <path d="M-13 -18l4 -6M-3 -12l3 -4" stroke="#acd589" strokeWidth="4"/>
        </g>
        <g id="post-flower">
          <path d="M0 0v9l5 -4" stroke="#54865c" strokeWidth="2"/>
          {[0,72,144,216,288].map(a => <ellipse key={a} cy="-3.6" rx="2.6" ry="3.8" transform={'rotate('+a+')'} fill="currentColor"/>)}
          <circle r="3" fill="#ffbe54"/>
        </g>
        <g id="post-cloud" fill="#fffdf2">
          <path d="M0 0q-5 -11 17 -12Q29 -44 52 -24Q73 -30 80 -11Q101 -10 96 0Z"/>
        </g>
        <g id="post-window" stroke="#fff3cc" strokeWidth="4">
          <rect x="-11" y="-17" width="22" height="36" rx="9" fill="#607d87"/>
          <path d="M-10 0H10M0 -15V16"/>
        </g>
      </defs>
      <path fill="url(#post-sky)" d="M0 0H620V390H0Z"/>
      <circle cx="519" cy="60" r="54" fill="#fff6cb" opacity=".55"/>
      <circle cx="519" cy="60" r="41" fill="#ffdc83"/>
      <use href="#post-cloud" x="12" y="57"/><use href="#post-cloud" transform="translate(154 80) scale(.72)"/>
      <use href="#post-cloud" x="536" y="76"/><use href="#post-cloud" transform="translate(377 42) scale(.65)"/>
      <path d="M200 47q7 -5 13 3q1 -9 11 -10M173 32q5 -3 10 2q2 -7 8 -7" stroke="#6c9294" strokeWidth="3"/>
      <path d="M0 126Q85 73 194 143Q256 100 389 129Q538 57 620 131V300H0" fill="#a7d6b4"/>
      <path d="M0 167Q78 99 177 163Q217 94 411 147Q558 111 620 145V290H0" fill="#82bb94"/>
      <path d="M0 191Q125 178 215 144Q315 99 430 153T620 175V390H0Z" fill="url(#post-lawn)"/>
      <path d="M0 261Q95 292 216 224Q281 194 402 238Q541 284 620 243V390H0" fill="#c5df97"/>
      <path d="M0 316Q128 277 232 337T620 309V390H0" fill="#acd28c"/>
      {stops.map(stop => <g key={stop}>
        <path d={tracks[stop]} stroke="#e5c587" strokeWidth="32"/>
        <path d={tracks[stop]} stroke="#ffe7af" strokeWidth="28"/>
        <path className={active === stop ? 'parcel-trail' : ''} d={tracks[stop]} stroke={active === stop ? '#d35436' : '#c99560'} strokeWidth={active === stop ? 6 : 3} strokeDasharray="4 11"/>
      </g>)}
      {[[23,181,.84],[194,169,1],[225,133,.59],[385,132,.65],[408,161,.88],[593,170,1.3],[617,218,.91],[51,222,.7],[188,229,.7],[238,181,.87],[369,177,.76],[424,221,.67]].map(([x,y,s]) =>
        <use href="#post-tree" key={x} transform={`translate(${x} ${y}) scale(${s})`}/>)}

      {/* Striped awning and a loaf on the bakery roof. */}
      <g transform="translate(110 207)">
        <ellipse cy="36" rx="74" ry="12" fill="#79a773" opacity=".6"/>
        <rect x="-55" y="-36" width="110" height="71" rx="6" fill="#ffe2ad" stroke="#a76750" strokeWidth="3"/>
        <path d="M-63 -29L-40 -66H41L63 -29Z" fill="#cd6253" stroke="#aa5747" strokeWidth="4"/>
        <path d="M-45 -51H46M-55 -39H54" stroke="#f58866" strokeWidth="4"/>
        <g transform="translate(0 -61) rotate(-11)" strokeWidth="3">
          <rect x="-24" y="-12" width="48" height="24" rx="12" fill="#fbb65d" stroke="#995543"/>
          <path d="M-13 -9l4 7m6 -8l4 7m6 -7l4 7" stroke="#fff1ae"/>
        </g>
        <rect x="-12" y="-10" width="25" height="44" rx="5" fill="#995d42"/>
        <circle cx="7" cy="17" r="2" fill="#ffca69"/>
        {[-33,33].map(x => <use key={x} href="#post-window" x={x} y="6"/>)}
        {Array.from({length:9},(_,i) => <path key={i} d={`M${i*14-63} -29h14v13q-7 11 -14 0Z`} fill={i%2 ? '#ffedcc' : '#ec7865'}/>)}
        <path d="M-15 36h30" stroke="#fff4dc" strokeWidth="5"/>
      </g>

      {/* Library portico with an open book on the pediment. */}
      <g transform="translate(310 132)">
        <ellipse cy="32" rx="67" ry="10" fill="#7ea56e"/>
        <rect x="-49" y="-28" width="98" height="58" fill="#d6b9c4" stroke="#826585" strokeWidth="3"/>
        <path d="M-13 29V3a13 13 0 0 1 26 0v26" fill="#765774"/>
        <path d="M0 0v28" stroke="#a387a9" strokeWidth="2"/>
        {[-33,33].map(x => <use key={x} href="#post-window" x={x} y="3"/>)}
        {[-48,-18,18,48].map(x => <path key={x} d={`M${x} -24v51`} stroke="#fff0ca" strokeWidth="8"/>)}
        <path d="M-60 -23L0 -61L60 -23Z" fill="#ad8ac3" stroke="#755e8a" strokeWidth="5"/>
        <path d="M-55 -20h110M-52 29h104M-57 35h114" stroke="#ffeed7" strokeWidth="6"/>
        <path d="M0 -30l-14 -4v-13l14 4l14 -4v13Z" fill="#fff8d8"/>
        <path d="M0 -43v12" stroke="#a984b6" strokeWidth="2"/>
      </g>

      {/* Flower garden and white picket fence. */}
      <g transform="translate(510 214)">
        <ellipse cy="12" rx="71" ry="25" fill="#6eaa6d"/>
        <path d="M0 12V-49M-22 -28L0 -9L25 -33" stroke="#9c6952" strokeWidth="11"/>
        <path d="M-44 -27Q-62 -50 -33 -63Q-33 -86 -9 -81Q6 -98 24 -76Q48 -77 47 -55Q68 -29 38 -26Q22 -5 5 -20Q-16 -5 -27 -22Z" fill="#e68a8d"/>
        <path d="M-46 -34Q-57 -52 -33 -63Q-33 -86 -9 -81Q6 -98 24 -76Q48 -77 47 -55Q50 -42 37 -43Q24 -28 3 -41Q-11 -27 -24 -39Q-39 -25 -46 -34" fill="#ffb1af"/>
        <path d="M-20 -64l6 -4M11 -61l4 -4M-33 -49l5 -4" stroke="#ffe0d0" strokeWidth="5"/>
        {[-52,-35,-20,20,35,52].map((x,i) => <use key={x} href="#post-flower" color={i%2?'#ffda6d':'#ffd8e7'} x={x} y={i%2?-3:5}/>)}
        {[-1,1].map(k => <g key={k} transform={`scale(${k} 1)`} stroke="#fffbda" strokeWidth="7">
          <path d="M16 19h48M22 10v18M40 9v18M58 7v17"/>
        </g>)}
      </g>
      {[[59,280],[43,296],[77,299],[186,265],[231,250],[384,262],[411,286],[568,275],[581,290],[134,345],[161,352],[480,352],[504,339],[213,367],[345,211],[87,330]].map(([x,y],i) =>
        <use key={x} href="#post-flower" color={['#fff7d0','#ff9889','#ffda64'][i%3]} transform={`translate(${x} ${y}) scale(${i%2 ? 1.1 : .84})`}/>)}
      <use href="#post-tree" transform="translate(9 352) scale(1.6)"/><use href="#post-tree" transform="translate(596 366) scale(1.8)"/>
      <use href="#post-tree" transform="translate(51 383) scale(1.13)"/>
      <path d="M0 385Q94 348 222 390H402Q508 355 620 371V390H0" fill="#81b275"/>

      {/* Mochi, town postie. */}
      <g transform="translate(308 304)">
        <ellipse cy="62" rx="83" ry="12" fill="#68975e" opacity=".46"/>
        <g className="postie" stroke="#70432f" strokeWidth="4">
          <path d="M-38 12Q-66 67 -24 62L-14 55Q23 63 32 60Q51 52 35 14Z" fill="#c58954"/>
          <rect x="22" y="3" width="42" height="49" rx="8" fill="#bf5244" transform="rotate(10 40 30)"/>
          <path d="M-34 14Q0 35 38 18L45 44Q22 58 -36 42Z" fill="#447a78"/>
          <path d="M-32 16L28 49" stroke="#f9c97c" strokeWidth="6"/>
          <circle cx="-40" cy="-40" r="13" fill="#bb7e49"/>
          <circle cx="39" cy="-41" r="13" fill="#bb7e49"/>
          <path d="M-51 -13Q-51 -58 -1 -55Q45 -56 52 -8Q65 36 0 32Q-69 34 -51 -13Z" fill="#e7aa6b"/>
          <path d="M-48 -7Q-46 27 3 24Q42 24 51 0Q52 32 0 30Q-57 32 -48 -7" fill="#d59358" stroke="none"/>
          <ellipse cy="7" rx="22" ry="18" fill="#b7764c" stroke="none"/>
          <path d="M-30 -8v4M30 -8v4" strokeWidth="7"/>
          <path d="M-6 1Q0 -3 6 1Q0 9 -6 1" fill="#62402e"/>
          <path d="M0 5v4m-8 3q5 4 8 -3q4 7 9 3" strokeWidth="2.6"/>
          <path d="M-40 4h9M31 4h9" stroke="#f08d77" strokeWidth="7"/>
          <g transform="rotate(-9 0 -50)">
            <path d="M-34 -48Q-44 -69 -6 -76Q35 -78 34 -49Z" fill="#438683"/>
            <path d="M-32 -50Q-2 -57 36 -49Q29 -35 -22 -39Q-33 -40 -32 -50Z" fill="#32605f"/>
            <rect x="-13" y="-69" width="23" height="14" rx="2" fill="#ffdf97" stroke="none"/>
            <path d="M-12 -68L-2 -60L9 -68" stroke="#b88150" strokeWidth="2"/>
          </g>
          <g transform="rotate(-8 0 45)">
            <rect x="-41" y="25" width="58" height="36" rx="5" fill="#fff3cb" strokeWidth="3"/>
            <path d="M-39 29L-13 48L15 28" stroke="#c28c60" strokeWidth="3"/>
            <path d="M-13 49q-13 -9 -5 -13q4 -1 5 3q3 -6 8 -2q5 4 -8 12" fill="#e1665b" stroke="none"/>
          </g>
          <ellipse cx="-42" cy="48" rx="10" ry="8" fill="#dfa063"/>
          <ellipse cx="19" cy="42" rx="10" ry="8" fill="#dfa063"/>
        </g>
      </g>
    </svg>
    {stops.map(stop => {
      const className = 'map-pin pin-' + stop + (active === stop ? ' is-here' : '');
      return onPick
        ? <button type="button" key={stop} className={className} aria-pressed={active === stop} onClick={() => onPick(stop)}>{stop}</button>
        : <span className={className} key={stop}>{stop}</span>;
    })}
  </div>;
}
