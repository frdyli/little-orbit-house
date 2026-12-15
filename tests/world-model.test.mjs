import test from 'node:test';import assert from 'node:assert/strict';import {walkable,move,inputVector,pathTo,SPOTS} from '../world/model.js';
test('island edges and furniture stop the player',()=>{assert(walkable(0,3));assert(!walkable(0,20));assert(!walkable(-3,-3.8));const p=move({x:0,z:11.6},0,1);assert.equal(p.z,11.6)});
test('diagonal movement is normalized and camera-relative',()=>{const v=inputVector(new Set(['KeyW','KeyD']),0);assert(Math.abs(Math.hypot(v.x,v.z)-1)<1e-9);const f=inputVector(new Set(['KeyW']),Math.PI/2);assert(f.x<-.99)});
test('every destination has a valid path from the spawn',()=>{for(const s of SPOTS){assert(walkable(s.target.x,s.target.z),s.id);const path=pathTo({x:0,z:3},s.target);assert(path.length>0,s.id);assert(path.every(p=>walkable(p.x,p.z)),s.id)}});
