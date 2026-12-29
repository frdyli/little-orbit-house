import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { briefing, compactItem, collected, conceptFor, fits, firstStep, foundation, readFocus, toggleBookmark, searchSaved } from '../app/src/domain/briefing.ts';
import { sourceActivity, startEntry } from '../app/src/domain/learning.ts';
import { emptyProgress, importProgress, migrateProgress } from '../app/src/domain/progress.ts';

const curriculum = JSON.parse(readFileSync(new URL('../site/data/curriculum.json', import.meta.url)));
const now = Date.parse('2026-12-29T10:00:00Z');
const at = days => new Date(now - days * 86400000).toISOString();
function item(id, resource_type, extra = {}) {
  return { id, title: id, category:'Quant research', description:'Compare two forecasting models',
    url:'https://example.org/' + id, resource_type, published_at:at(1), ...extra };
}
const release = item('release','release', { repo:'org/research' });
const repo = item('repo','repository', { repo:'org/app', stars:10, license:'MIT', forks:2,
  growth_24h:{ stars:6, hours:24, from:at(1), to:at(0) } });
const paper = item('paper','paper');

test('briefings keep distinct recent sources and exclude stale, future and undated announcements', () => {
  const pool = [release,repo,paper,{...repo,id:'same',repo:release.repo, growth_24h:{...repo.growth_24h,stars:201}},
    item('future','announcement',{published_at:at(-1)}), item('unknown','announcement',{published_at:null})];
  assert.deepEqual(briefing(pool,'quant',now).map(x=>x.item.id),['release','repo','paper']);
  assert.deepEqual(briefing(pool,'quant',now + 45*86400000), []);
  assert.deepEqual(briefing([{...repo,license:'NOASSERTION'}, {...repo,forks:0}],'quant',now),[]);
  assert.equal(readFocus('constructor'),'all');
  assert.equal(readFocus('ml'),'ml');
  assert.ok(fits(item('ml','paper',{category:'ML research'}),'ml'));
  assert.ok(!fits(item('AWS','announcement',{category:'Infrastructure'}),'quant'));
});

test('the research path connects publication metadata to a foundation and an experiment', () => {
  const focus=foundation('quant',curriculum.concepts,emptyProgress());
  assert.equal(focus.id,'time-series');
  assert.equal(conceptFor(paper,curriculum.concepts).id,focus.id);
  assert.match(firstStep(paper),/baseline/);
  const patch = {...release, category:'Developer tools', description:'Fix a quadratic lookup'};
  assert.equal(conceptFor(patch,curriculum.concepts).id,'observability');
  assert.match(firstStep(patch),/latency/);
  assert.match(firstStep({...patch,description:'Fixed a missing field'}),/regression test/);
  assert.match(sourceActivity(paper,curriculum).build,/synthetic dataset/);
  assert.match(firstStep({...repo,repo:'scikit-learn/scikit-learn'}),/one-row gap/);
});

test('bookmarks and notes remain searchable after rotation, backup and restore', () => {
  const pin = toggleBookmark(repo,emptyProgress());
  assert.equal(pin.savedSources.repo.title,repo.title);
  assert.deepEqual(toggleBookmark(repo,{...emptyProgress(),...pin}).savedSources,{});
  const entry = {...startEntry(sourceActivity(paper,curriculum)), notes:'Walk forward #实验 #leakage'};
  const progress = { ...emptyProgress(), saved:[repo.id,paper.id], briefingFocus:'quant',
    savedSources:{ [repo.id]:compactItem(repo),[paper.id]:compactItem(paper) }, journal:{ [entry.id]:entry } };
  const saved = importProgress(JSON.stringify(progress),emptyProgress());
  assert.equal(saved.briefingFocus,'quant');
  assert.equal(collected([], saved).length,2);
  assert.equal(searchSaved(collected([],saved),saved,'#实验 leakage').length,1);
  assert.equal(collected([{...repo,title:'Live version'}],saved).find(i=>i.id===repo.id).title,'Live version');
  assert.equal(collected([],{...saved,saved:[]}).length,1);
  const malformed=migrateProgress({...progress,savedSources:{repo:{...repo,url:'javascript:bad'}}});
  assert.deepEqual(malformed.savedSources,{});
});
