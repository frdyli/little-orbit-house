import type { CodeRun } from './labs';
import { challengeUrl, destination, dispatchCases, labId } from './dispatch.ts';

export function baseline(run: CodeRun) {
  if (run.exerciseId !== 'dispatch' || !run.route || run.revision !== '1') return null;
  const cases = dispatchCases(run.route);
  if (cases.length !== run.results.length || cases.some((c,i) =>
    c.name !== run.results[i].name || c.expected !== run.results[i].expected)) return null;
  const hits = cases.filter(c => destination(c.input, 'arrival') === c.expected).length;
  return { hits, total: cases.length, cases };
}

function block(text: string, lang = '') {
  const max = Math.max(2, ...(text.match(/`+/g) || []).map(s => s.length));
  const fence = '`'.repeat(max + 1);
  return fence + lang + '\n' + text + '\n' + fence;
}

export function caseMarkdown(run: CodeRun, page: string) {
  const before = baseline(run);
  const link = new URL(challengeUrl(run.route ?? 1, page));
  if (!before) link.hash = 'labs/' + labId(run);
  const hits = run.results.filter(t => t.pass).length;
  const lines = [
    '# ' + run.title,
    'Practice case study · ' + run.language + ' · revision ' + run.revision + ' · ' + run.at,
    '[Try the public challenge](' + link.href + ')',
    ...(before ? ['## Problem', 'A late, repeated or pending address update can redirect a parcel. The system also needs to answer questions about earlier versions.'] : []),
    '## Decision', run.explanation,
    ...(run.tradeoff ? ['## Trade-off', run.tradeoff] : []),
    '## Evidence',
    ...(before ? ['Last-arrival rule passed ' + before.hits + '/' + before.total + ' cases.'] : []),
    'Saved implementation passed ' + hits + '/' + run.results.length + ' local examples. Other inputs and production behavior remain unverified.',
    '## Implementation',
    ...(run.usedReference ? ['This run used the supplied reference implementation.'] : []),
    block(run.code, run.language),
    '## Test results',
    block(JSON.stringify(run.results.map((result, i) => ({
      name: result.name, input: before?.cases[i].input, expected: result.expected, actual: result.actual, pass: result.pass,
    })), null, 2), 'json'),
  ];
  return lines.join('\n\n') + '\n';
}
