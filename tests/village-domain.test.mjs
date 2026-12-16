import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {emptyVillage,normalizeVillage,runContract,claim,balance,purchase,place,proofKey,proofEntry,dueReview,recall} from '../app/src/domain/village.ts';
import {emptyProgress,importProgress,validEntry} from '../app/src/domain/progress.ts';
import {rankUseful,usefulness,useCaseFor,validTrial} from '../app/src/domain/curation.ts';
import {placedStations,SPOTS,walkable,pathTo} from '../world/model.js';
const content=JSON.parse(readFileSync(new URL('../content/village.json',import.meta.url),'utf8'));
const correct={bakery:{key:'order',write:'atomic'},greenhouse:{storage:'volume',port:'8080'},mailroom:{operation:'stable',authority:'allowlist'},'market-metrics':{grain:'orders',count:'distinct'}};
const answer=c=>({prediction:c.prediction.options[0],config:correct[c.id],transfer:c.transfer.answer,explanation:'I kept the stable business entity at the boundary and tested the failure case; the simulation does not verify real infrastructure.'});
test('each challenge rejects its broken design and checks a changed fixture',()=>{
 for(const c of content.contracts){assert(runContract(c,c.defaults).some(x=>!x.pass),c.id);assert(runContract(c,correct[c.id]).every(x=>x.pass),c.id);assert(runContract(c,correct[c.id],1).every(x=>x.pass),c.id);for(const control of c.controls){const broken={...correct[c.id],[control.key]:control.options.find(o=>o.value!==correct[c.id][control.key]).value};assert([...runContract(c,broken),...runContract(c,broken,1)].some(x=>!x.pass),`${c.id}/${control.key}`)}}
});
test('an incorrect prediction can teach; broken fixtures or transfer answers cannot earn rewards',()=>{
 const c=content.contracts[0],v=emptyVillage();assert.throws(()=>claim(v,c,{...answer(c),config:c.defaults}));assert.throws(()=>claim(v,c,{...answer(c),transfer:'wrong'}));assert.throws(()=>claim(v,c,{...answer(c),explanation:'short'}));assert.throws(()=>claim(v,c,{...answer(c),prediction:''}));const next=claim(v,c,answer(c));assert.equal(balance(next,content),36);
});
test('a checked repair earns once, keeps a snapshot in the shared learning log and survives a catalogue revision',()=>{
 const c=content.contracts[0],v=claim(emptyVillage(),c,answer(c),'2026-12-16T00:00:00Z');const again=claim(v,c,answer(c),'2026-12-17T00:00:00Z');assert.equal(balance(again,content),36);assert.equal(Object.keys(again.proofs).length,1);assert(validEntry(proofEntry(c,v.proofs[proofKey(c)])));assert.equal(balance(v,{...content,contracts:[]}),36);
});
test('market cannot overspend or double-charge; invalid placement and occupied plots reject',()=>{
 let v=emptyVillage();v=purchase(v,'trophy-case',content);assert.equal(balance(v,content),8);assert.equal(balance(purchase(v,'trophy-case',content),content),8);assert.throws(()=>purchase(v,'workbench',content));v=purchase(v,'recall-plant',content);assert.equal(balance(v,content),0);assert.throws(()=>place(v,'workbench','a',0,content));v=place(v,'recall-plant','a',90,content);assert.throws(()=>place(v,'trophy-case','a',0,content));assert.throws(()=>place(v,'recall-plant','moon',0,content));assert.throws(()=>place(v,'recall-plant','b',45,content));assert.equal(place(v,'recall-plant','b',180,content).placements['recall-plant'].rotation,180);
});
test('all six plots preserve walkable station approaches and routes',()=>{
 try {for(const plot of content.plots){let v=purchase(emptyVillage(),'recall-plant',content);v=place(v,'recall-plant',plot.id,0,content);placedStations(v,content);const spot=SPOTS.find(s=>s.placed);assert(!walkable(plot.x,plot.z));assert(walkable(spot.target.x,spot.target.z));assert(pathTo({x:0,z:3},spot.target).length>0,plot.id)}
 }finally{placedStations(emptyVillage(),content)}
});
test('delayed recall is gated by time and correctness, grows once per interval, and never removes a reward',()=>{
 const c=content.contracts[0];let v=claim(emptyVillage(),c,answer(c),'2026-12-16T00:00:00Z');assert.equal(dueReview(v,c).due,'2026-12-17T00:00:00.000Z');assert.throws(()=>recall(v,c,c.transfer.answer,'2026-12-16T23:00:00Z'));assert.throws(()=>recall(v,c,'wrong','2026-12-17T00:00:00Z'));v=recall(v,c,c.transfer.answer,'2026-12-17T00:00:00Z');assert.equal(dueReview(v,c).due,'2026-12-20T00:00:00.000Z');assert.throws(()=>recall(v,c,c.transfer.answer,'2026-12-17T00:01:00Z'));assert.equal(balance(v,content),36);
});
test('backup merges characters, owned items, layouts, proofs and private trial evidence without resetting legacy progress',()=>{
 const c=content.contracts[1];let v=claim(emptyVillage(),c,answer(c));v=purchase(v,'recall-plant',content);v=place(v,'recall-plant','b',270,content);v.profile.species='cat';const trial={url:'https://github.com/duckdb/duckdb',title:'DuckDB',problem:'Overcounted join',result:'Fixture totals agree',constraints:'Embedded analytics',decision:'trial',updatedAt:'2026-12-16T01:00:00Z',snapshot:{}};
 const incoming={...emptyProgress(),village:v,toolTrials:{[trial.url]:trial},journal:{['village:'+c.id]:proofEntry(c,v.proofs[proofKey(c)])}};const current={...emptyProgress(),steps:{'swe-0':true},notes:{x:'keep me'}};
 const restored=importProgress(JSON.stringify(incoming),current);assert.equal(restored.village.profile.species,'cat');assert.equal(restored.village.placements['recall-plant'].rotation,270);assert(restored.steps['swe-0']);assert.equal(restored.notes.x,'keep me');assert.equal(restored.toolTrials[trial.url].result,'Fixture totals agree');assert.equal(balance(restored.village,content),28);
 const twice=importProgress(JSON.stringify(incoming),restored);assert.equal(balance(twice.village,content),28);assert.equal(twice.village.purchases.length,1);
});
test('malformed avatar, rewards and placements are discarded on migration',()=>{
 const v=normalizeVillage({profile:{species:'constructor',coat:'constructor',accessory:'flower-hat'},proofs:{bad:{reward:9000}},purchases:['x','x',5],placements:{bad:{plotId:'a',rotation:0}},reviews:{bad:{at:'no',answer:'x'}}});assert.equal(v.profile.species,'capybara');assert.equal(v.profile.coat,'oat');assert.equal(v.profile.accessory,'');assert.deepEqual(v.purchases,['x']);assert.deepEqual(v.proofs,{});assert.deepEqual(v.placements,{});assert.deepEqual(v.reviews,{});
});
test('usefulness ranks goal fit above raw popularity without fabricating adoption',()=>{
 const duck={id:'d',title:'duckdb',url:'https://github.com/duckdb/duckdb',repo:'duckdb/duckdb',category:'Analytics',resource_type:'repository',description:'SQL',stars:100};const viral={...duck,id:'v',title:'viral',url:'https://github.com/x/viral',repo:'x/viral',stars:99999999};assert.equal(rankUseful([viral,duck],'analytics')[0].id,'d');assert(usefulness(duck,'analytics').score>usefulness(duck,'creative').score);assert(!useCaseFor(viral));assert.match(usefulness(viral,'analytics').reason,/need a trial/);
});
test('new contract revisions retain prior explanations, evidence and source versions',()=>{
 const c=content.contracts[0],v=claim(emptyVillage(),c,answer(c),'2026-12-16T00:00:00Z'),old=proofEntry(c,v.proofs[proofKey(c)]);old.notes='My additional explanation';old.evidence='A separate working test';
 const updated={...c,revision:'2'},next=claim(v,updated,answer(updated),'2026-12-20T00:00:00Z'),entry=proofEntry(updated,next.proofs[proofKey(updated)],old);
 assert(entry.notes.includes('My additional explanation'));assert(entry.evidence.includes('A separate working test'));assert.equal(entry.versions[0].activity.revision,'1');assert.equal(entry.createdAt,old.createdAt);assert.equal(balance(next,content),48);assert(validEntry(entry));
});
test('trial import rejects malformed source facts and credentialed URLs',()=>{
 const t={url:'https://github.com/duckdb/duckdb',title:'DuckDB',problem:'SQL',result:'20',constraints:'local',decision:'trial',updatedAt:'2026-12-16T00:00:00Z',snapshot:{stars:100,license:'MIT'}};
 assert(validTrial(t));assert(!validTrial({...t,snapshot:{license:{unsafe:true}}}));assert(!validTrial({...t,snapshot:{stars:-2}}));assert(!validTrial({...t,url:'https://user:secret@example.com'}));
});
