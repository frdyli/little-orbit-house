import manifest from '../site/data/world.json' with {type:'json'};
export const DISTRICTS=manifest.districts;
export const EXTRA_DISTRICTS=DISTRICTS.filter(d=>d.portal).map(d=>({...d,name:d.title}));
export const DISTRICT_ALIASES=Object.fromEntries(DISTRICTS.filter(d=>d.spot).map(d=>[d.id,d.spot]));
import town from '../content/town.json' with {type:'json'};
export const ISLANDS=[];
export const BRIDGES=[];
export const BLOCKERS=town.buildings.filter(b=>b.id!=='home').map(b=>({x:b.x,z:b.z,w:b.w,d:b.d}));
BLOCKERS.push({x:17,z:1,w:8,d:6},{x:1,z:16,w:7,d:6},{x:-1,z:8,w:1.6,d:.4});
export const SPOTS=[
{id:'village-board',name:'Village repairs',icon:'🥐',x:-1,z:8,target:{x:-1,z:9.2},action:'board',note:'Meet a neighbour and repair a useful system.'},
{id:'market',name:'Mochi’s market',icon:'🌼',x:17,z:4.1,target:{x:17,z:5.4},action:'market',note:'Functional stations and the home furnishing shop.'},
{id:'decor',name:'Your home & wardrobe',icon:'🏡',x:-16,z:-1.5,target:{x:-16,z:-.5},action:'home',note:'Outfits, furniture layout and bigger rooms.'},
{id:'library',name:'The field-guide nook',icon:'📚',x:-19,z:-15.3,target:{x:-19,z:-14.4},action:'book',track:'swe',note:'Flip the original reliable-software field guide.'},
{id:'desk',name:'Graph study desk',icon:'📖',x:-15,z:-15.3,target:{x:-15,z:-14.4},action:'book',track:'graphs',note:'The field guide to connected ideas.'},
{id:'mail',name:'Discovery post',icon:'✉',x:12,z:7,target:{x:11,z:7},action:'feed',note:'Problem-first tools, source facts and trials.'},
{id:'workshop',name:'The code workshop',icon:'⌘',x:0,z:-1.3,target:{x:0,z:0},action:'workspace',workspace:'lab',note:'Write and execute JavaScript, Python or SQL.'},
{id:'ml',name:'Research reading room',icon:'✦',x:21,z:19,target:{x:21,z:20},action:'book',track:'ml',note:'Foundations for ML experiments.'},
{id:'quant',name:'Park observatory',icon:'⌁',x:6,z:18,target:{x:6,z:19.2},action:'book',track:'quant',note:'Probability, statistics and honest experiments.'},
...town.buildings.filter(b=>!['home','garage'].includes(b.id)).map(b=>({id:b.id,name:b.title,icon:b.id==='textbooks'?'▤':b.id==='school'?'♧':'⌂',x:b.x,z:b.z+b.d/2+.3,target:{x:b.x,z:b.z+b.d/2+1.5},action:b.action,workspace:b.workspace,area:b.area,exercise:b.exercise,note:b.job})),
...EXTRA_DISTRICTS.map((d,i)=>({...d,x:18+(i%3-1)*1.6,z:-10.1,target:{x:18+(i%3-1)*1.6,z:-9},action:'collection',portal:false,reference:true,note:'A reference collection at Orbit Works.'}))
];
export function walkable(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<33.5&&Math.abs(z)<28.5&&!BLOCKERS.some(b=>Math.abs(x-b.x)<b.w/2+.25-1e-7&&Math.abs(z-b.z)<b.d/2+.25-1e-7)}
export function move(position,dx,dz){let {x,z}=position;if(walkable(x+dx,z))x+=dx;if(walkable(x,z+dz))z+=dz;return{x,z}}
export function inputVector(keys,yaw){let f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),r=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);const l=Math.hypot(f,r);if(l){f/=l;r/=l}return{x:-Math.sin(yaw)*f+Math.cos(yaw)*r,z:-Math.cos(yaw)*f-Math.sin(yaw)*r}}
export function pathTo(start,goal){const step=.45,key=(x,z)=>`${x},${z}`,grid=v=>Math.round(v/step);const sx=grid(start.x),sz=grid(start.z),gx=grid(goal.x),gz=grid(goal.z),open=[{x:sx,z:sz,g:0,f:0}],seen=new Map([[key(sx,sz),0]]),parent=new Map();let last;
for(let tries=0;open.length&&tries<40000;tries++){open.sort((a,b)=>b.f-a.f);const n=open.pop();if(Math.hypot(n.x-gx,n.z-gz)<1.5){last=n;break}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=n.x+dx,z=n.z+dz,k=key(x,z),g=n.g+Math.hypot(dx,dz);if(!walkable(x*step,z*step)||!walkable((n.x+dx*.5)*step,(n.z+dz*.5)*step)||(dx&&dz&&(!walkable(x*step,n.z*step)||!walkable(n.x*step,z*step)))||g>=(seen.get(k)??Infinity))continue;seen.set(k,g);parent.set(k,n);open.push({x,z,g,f:g+Math.hypot(x-gx,z-gz)})}}
if(!last)return[];const result=[];while(last.x!==sx||last.z!==sz){result.push({x:last.x*step,z:last.z*step});last=parent.get(key(last.x,last.z));if(!last)return[]}return result.reverse()}
export function nearestSpot(position,max=2.5){return SPOTS.map(s=>({...s,distance:Math.hypot(s.x-position.x,s.z-position.z)})).filter(s=>s.distance<max).sort((a,b)=>a.distance-b.distance)[0]||null}

export function nextWaypoint(position,path){while(path.length&&Math.hypot(path[0].x-position.x,path[0].z-position.z)<.14){const n=path.shift();position.x=n.x;position.z=n.z}return path[0]||null}

export function placedStations(state,content){
 for(let i=SPOTS.length-1;i>=0;i--)if(SPOTS[i].placed)SPOTS.splice(i,1);
 for(let i=BLOCKERS.length-1;i>=0;i--)if(BLOCKERS[i].placed)BLOCKERS.splice(i,1);
 const occupied=new Set();
 for(const [id,p] of Object.entries(state.placements)){const item=content.items.find(x=>x.id===id),plot=content.plots.find(x=>x.id===p.plotId);if(!item||!plot||occupied.has(plot.id)||!state.purchases.includes(id)||item.action==='accessory')continue;occupied.add(plot.id);SPOTS.push({id:'placed-'+id,name:item.title,icon:item.icon,x:plot.x,z:plot.z,target:{x:plot.x,z:plot.z+1.1},action:'station',station:item.action,placed:true,note:item.description});BLOCKERS.push({x:plot.x,z:plot.z,w:1.1,d:1.1,placed:true});}
}

export function setHomeLayout(t){
 for(let i=SPOTS.length-1;i>=0;i--)if(SPOTS[i].homeFurniture)SPOTS.splice(i,1);
 for(let i=BLOCKERS.length-1;i>=0;i--)if(BLOCKERS[i].homeFurniture)BLOCKERS.splice(i,1);
 for(let i=1;i<=t.level;i++)BLOCKERS.push({x:-22+6+(i-1)*3,z:-9,w:.12,d:2.7,homeFurniture:true});
 const width=8+t.level*3;BLOCKERS.push({x:-22.5+width/2,z:-10.5,w:width,d:.2,homeFurniture:true},{x:-22.5,z:-6.5,w:.2,d:8,homeFurniture:true},{x:-22.5+width,z:-8.5,w:.2,d:4,homeFurniture:true});
 for(const [id,p] of Object.entries(t.layout)){const item=town.items.find(i=>i.id===t.receipts[id]?.sku);if(!item)continue;const rw=p.rotation%180?item.d||1:item.w||1,rd=p.rotation%180?item.w||1:item.d||1;const x=-21.5+p.x+(rw-1)/2,z=(p.surface==='wall'?-10.35:-9.5+p.z+(rd-1)/2);
 if(p.surface==='floor'&&item.id!=='rug')BLOCKERS.push({x,z,w:rw,d:rd,homeFurniture:true});
 const workspace=['lab','library','review','skills'].includes(item.action)?item.action:null;
 SPOTS.push({id:'furniture-'+id,name:item.title,icon:'⌂',x,z,target:{x,z:z+1.3},action:workspace?'workspace':'station',workspace,station:item.action,homeFurniture:true,note:item.job});
 }
}
