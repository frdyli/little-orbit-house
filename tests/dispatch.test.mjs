import test from 'node:test';
import assert from 'node:assert/strict';
import {
  delivery, destination, dispatchCases, dispatchExercise, routeCount, routeNumber,
  challengeUrl, nextRoute, gradeModel, modelPrompt,
} from '../app/src/domain/campus/dispatch.ts';
import { baseline, caseMarkdown } from '../app/src/domain/campus/caseStudy.ts';

test('parcel links are stable, bounded and omit private search and hash data', () => {
  assert.equal(challengeUrl(6, 'https://example.org/house/?area=test&embedded=1#private'), 'https://example.org/house/#home/dispatch-6');
  for (const bad of [0, -1, 19, '6notes', '3/secret', true, null, {}, NaN, 1.5]) assert.equal(routeNumber(bad), 1);
  const inputs = new Set();
  let route = 1;
  for (let i = 0; i < routeCount; i++) {
    inputs.add(JSON.stringify(delivery(route)));
    route = nextRoute(route);
  }
  assert.equal(inputs.size, routeCount);
  assert.equal(route, 1);
});

test('all routes catch late messages, invalid updates and retries, with a passing single-pass solution', () => {
  for (let n = 1; n <= routeCount; n++) {
    const e = dispatchExercise(n);
    assert.equal(e.cases.length, 8);
    const solve = new Function(e.solution + '\nreturn solve;')();
    const broken = new Function(e.starter + '\nreturn solve;')();
    assert.notEqual(broken(delivery(n)), destination(delivery(n)));
    assert.ok(e.cases.some(c => destination(c.input, 'trusted') !== c.expected));
    for (const c of e.cases) {
      assert.equal(solve(c.input), c.expected);
      assert.equal(broken(c.input), destination(c.input, 'arrival'));
      assert.equal(solve({ ...c.input, events: [...c.input.events].reverse() }), c.expected);
    }
  }
});

test('model comparison checks one independent response per case and exports only synthetic inputs', () => {
  const cases = dispatchCases(1);
  const answers = ['Library','Library','Library','Library','Garden','Garden','Library','Garden'];
  assert.ok(gradeModel(cases, JSON.stringify(answers)).every(x => x.pass));
  assert.equal(gradeModel(cases, JSON.stringify(answers.reverse())).filter(x => x.pass).length, 2);
  for (const invalid of ['invalid', '{}', '[]', JSON.stringify(Array(8).fill(null))]) assert.throws(() => gradeModel(cases, invalid));
  assert.deepEqual(JSON.parse(modelPrompt(cases).split('\n').at(-1)), cases.map(c => c.input));
});

test('engineering export binds the saved route and excludes unrelated drafts', () => {
  const e = dispatchExercise(1);
  const run = { exerciseId: e.id, revision:e.revision, route:1, title:e.title, language:e.language,
    at:'2026-12-29', code:e.solution, usedReference:true, explanation:'Use versions.', tradeoff:'Store more history.',
    results:e.cases.map(c => ({ name:c.name, expected:c.expected, actual:c.expected, pass:true })) };
  assert.equal(baseline(run).hits, 2);
  assert.equal(baseline({...run,revision:'2'}),null);
  const md = caseMarkdown(run,'https://example.org/?token=private#draft');
  for (const text of ['2/8','8/8','Use versions.', 'Store more history.', 'reference implementation', '#home/dispatch-1']) assert.ok(md.includes(text));
  assert.ok(!md.includes('token'));
});
