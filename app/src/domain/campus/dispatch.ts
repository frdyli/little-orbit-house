import type { CodeRun, Exercise, Fixture, Result } from './labs';

export const stops = ['Bakery', 'Library', 'Garden'] as const;
export type Stop = typeof stops[number];
export type Address = { version: number; stop: Stop; approved: boolean };
export type Delivery = { initial: Stop; events: Address[]; asOf: number };
export interface DispatchCase extends Fixture {
  input: Delivery;
  expected: Stop;
  why: string;
}

export const policies = {
  arrival: 'Last arrival',
  trusted: 'Last approved',
  version: 'Highest approved version',
} as const;
export type Policy = keyof typeof policies;

// The source allocates unique, increasing versions for one parcel. A retry
// repeats the same version and content. Arrival order has no such guarantee.
export function destination(input: Delivery, policy: Policy = 'version'): Stop {
  const eligible = input.events.filter(e => e.approved && e.version <= input.asOf);
  if (policy === 'arrival') return input.events.at(-1)?.stop ?? input.initial;
  if (policy === 'trusted') return eligible.at(-1)?.stop ?? input.initial;
  return eligible.sort((a, b) => b.version - a.version)[0]?.stop ?? input.initial;
}

// Three event patterns × six address permutations. Stable IDs keep shared
// examples reproducible across days, browsers and future feed refreshes.
export const routeCount = 18;
export function routeNumber(value: unknown): number {
  const num = typeof value === 'string' && /^\d{1,2}$/.test(value) ? Number(value) : value;
  return typeof num === 'number' && Number.isInteger(num) && num >= 1 && num <= routeCount ? num : 1;
}
export const nextRoute = (n: number) => (routeNumber(n) + 6) % routeCount + 1;
export const dispatchId = (n: unknown) => 'dispatch-' + routeNumber(n);
export const labId = (run: Pick<CodeRun, 'exerciseId' | 'route'>) =>
  run.exerciseId === 'dispatch' ? dispatchId(run.route) : run.exerciseId;

export function challengeUrl(n: number, page: string): string {
  const url = new URL(page);
  url.search = '';
  url.hash = 'home/' + dispatchId(n);
  return url.href;
}

export function delivery(n: number): Delivery {
  const index = routeNumber(n) - 1;
  const pattern = index % 3;
  const offset = Math.floor(index / 3) % 3;
  const initial = stops[offset];
  const recent = stops[(offset + (index < 9 ? 1 : 2)) % 3];
  const older = stops.find(s => s !== initial && s !== recent)!;
  const latest = { version: pattern === 1 ? 4 : 2, stop: recent, approved: true };
  const late = { version: 1, stop: older, approved: true };
  const pending = { version: 3, stop: initial, approved: false };
  const events = [
    [latest, late, pending],
    [pending, latest, late],
    [late, latest, pending],
  ][pattern];
  return { initial, events, asOf: 4 };
}

export function dispatchCases(n: number): DispatchCase[] {
  const { initial, events, asOf } = delivery(n);
  const approved = events.filter(e => e.approved).sort((a,b) => a.version - b.version);
  const [old, current] = approved;
  const pending = events.find(e => !e.approved)!;
  function check(name: string, updates: Address[], why: string, cutoff = asOf, start = initial) {
    const input = { initial: start, events: updates, asOf: cutoff };
    return { name, input, expected: destination(input), why };
  }
  return [
    ...events.map((e,i) => {
      const stale = events.slice(0,i).some(prior => prior.approved && prior.version > e.version);
      const why = !e.approved ? 'Pending changes have no authority, even if their version is higher.'
        : stale ? 'An older approved change arrived late. It cannot undo a newer decision.'
        : 'This is the highest approved version seen so far. The parcel can move.';
      return check('Arrival ' + (i + 1), events.slice(0, i + 1), why);
    }),
    check('Old retry', [old, current, old], 'Replaying an earlier delivery must leave the current address intact.'),
    check('Time travel', events, 'At version 1, the later move had not happened yet.', 1),
    check('Pending only', [pending], 'With no approved change, keep the original address.', asOf, old.stop),
    check('No messages', [], 'A new parcel still has a delivery address.', 0, current.stop),
    check('Different parcel', [
      { version: 9, stop: old.stop, approved: true },
      { version: 6, stop: current.stop, approved: true },
      { version: 10, stop: initial, approved: false },
    ], 'Version numbers can skip. Compare versions for this parcel, independent of street names.', 10),
  ];
}

export function dispatchExercise(n: number): Exercise {
  return {
    id: 'dispatch', revision: '1', language: 'javascript', area: 'Workplace',
    title: 'Orbit Post · Mochi’s lost parcel',
    concepts: ['systems', 'testing', 'agents'],
    task: 'Return the stop with the highest approved version at or before asOf. Use initial if none qualify. A retry always repeats the same version and address.',
    setup: '', cases: dispatchCases(n),
    starter: `function solve({ initial, events, asOf }) {
  // This assumes the last message always wins.
  let stop = initial;
  for (const event of events) {
    stop = event.stop;
  }
  return stop;
}`,
    solution: `function solve({ initial, events, asOf }) {
  let stop = initial;
  let newest = 0;
  for (const event of events) {
    if (!event.approved || event.version > asOf) continue;
    if (event.version > newest) {
      newest = event.version;
      stop = event.stop;
    }
  }
  return stop;
}`,
  };
}

// Both runners see the same inputs. The model never receives a user's draft,
// answer key or previous outputs.
export function modelPrompt(cases: DispatchCase[]): string {
  return [
    'For each independent parcel, give its destination as of the requested version.',
    'Messages arrive out of order. Only approved changes count. Use the highest version no greater than asOf, or initial if none qualify.',
    'Return only a JSON array of ' + cases.length + ' stop names in input order. No Markdown.',
    JSON.stringify(cases.map(c => c.input)),
  ].join('\n');
}
export function gradeModel(cases: DispatchCase[], raw: string): Result[] {
  let answers: unknown;
  try { answers = JSON.parse(raw); } catch { answers = null; }
  if (!Array.isArray(answers) || answers.length !== cases.length || !answers.every(a => typeof a === 'string')) {
    throw new Error('Paste a JSON array of exactly ' + cases.length + ' stop names in double quotes.');
  }
  return cases.map(({ name, expected }, i) => ({ name, expected, actual: answers[i], pass: answers[i] === expected }));
}
