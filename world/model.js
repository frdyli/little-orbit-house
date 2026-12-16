import manifest from '../site/data/world.json' with {type:'json'};
export const DISTRICTS=manifest.districts;
export const EXTRA_DISTRICTS=DISTRICTS.filter(d=>d.portal).map(d=>({...d,name:d.title}));
export const DISTRICT_ALIASES=Object.fromEntries(DISTRICTS.filter(d=>d.spot).map(d=>[d.id,d.spot]));
export const ISLANDS=DISTRICTS.map(d=>({x:d.x,z:d.z,r:d.r}));
export const BRIDGES=[{ax:9,az:-3,bx:15,bz:-5,width:2.1},{ax:-8,az:5.5,bx:-14,bz:9.5,width:2.1}];
export const BLOCKERS=[{x:1,z:1.2,w:1.5,d:.4},{x:7.2,z:1.5,w:2.3,d:1.3},{x:-3,z:-3.8,w:3.4,d:1.5},{x:-5.7,z:-5.6,w:2.3,d:.9},{x:-6,z:-.3,w:1.7,d:2.8},{x:-3,z:-6.7,w:9,d:.4},{x:-7.4,z:-3.5,w:.4,d:6.6},{x:5,z:6,w:3.3,d:3.3},{x:4,z:-6,w:2.5,d:1.5},{x:-6,z:3,w:1.5,d:1.1}];
export const SPOTS=[
{id:'village-board',name:'Village repairs',icon:'🥐',x:1,z:1.2,target:{x:0,z:1.2},action:'board',note:'Predict, repair, test and earn useful furniture.'},
{id:'market',name:'Mochi’s market',icon:'🌼',x:7.2,z:1.5,target:{x:5.65,z:1.5},action:'market',note:'Spend earned seeds on usable stations and accessories.'},
{id:'library',name:'The little library',icon:'📚',x:-5.4,z:-4.4,target:{x:-5.1,z:-4.3},action:'book',track:'swe',note:'Open a book. Turn a page. Learn something.'},
{id:'desk',name:'Your learning desk',icon:'📖',x:-3,z:-3.8,target:{x:-2.8,z:-2.2},action:'book',track:'graphs',note:'A notebook of connected ideas.'},
{id:'mail',name:'Discovery post',icon:'✉',x:3.5,z:3.5,target:{x:2.4,z:3.5},action:'feed',note:'Fresh discoveries from the shared feed.'},
{id:'workshop',name:'The project workshop',icon:'🔨',x:4,z:-6,target:{x:4,z:-4.6},action:'projects',note:'Take a little idea for a spin.'},
{id:'decor',name:'The decor corner',icon:'🪴',x:-6,z:3,target:{x:-4.6,z:3},action:'decor',note:'A room that feels a little more like you.'},
{id:'ml',name:'Machine learning island',icon:'✦',x:18,z:-6,target:{x:17,z:-5.3},action:'book',track:'ml',note:'Experiments grow here.'},
{id:'quant',name:'The quant observatory',icon:'⌁',x:-16,z:11,target:{x:-15,z:10},action:'book',track:'quant',note:'Patterns, probabilities, and honest experiments.'},
...EXTRA_DISTRICTS.map(d=>({...d,target:{x:d.x,z:d.z+1.8},action:'collection',portal:true,note:'Portal to a learning district. Open its collection or experiment.'}))
];
function segmentDistance(x,z,b){const dx=b.bx-b.ax,dz=b.bz-b.az,t=Math.max(0,Math.min(1,((x-b.ax)*dx+(z-b.az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-b.ax-t*dx,z-b.az-t*dz)}
export function walkable(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&(ISLANDS.some(i=>Math.hypot(x-i.x,z-i.z)<i.r-.35)||BRIDGES.some(b=>segmentDistance(x,z,b)<b.width/2-.18))&&!BLOCKERS.some(b=>Math.abs(x-b.x)<b.w/2+.25-1e-7&&Math.abs(z-b.z)<b.d/2+.25-1e-7)}
export function move(position,dx,dz){let {x,z}=position;if(walkable(x+dx,z))x+=dx;if(walkable(x,z+dz))z+=dz;return{x,z}}
export function inputVector(keys,yaw){let f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),r=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);const l=Math.hypot(f,r);if(l){f/=l;r/=l}return{x:-Math.sin(yaw)*f+Math.cos(yaw)*r,z:-Math.cos(yaw)*f-Math.sin(yaw)*r}}
export function pathTo(start,goal){const step=.45,key=(x,z)=>`${x},${z}`,grid=v=>Math.round(v/step);const sx=grid(start.x),sz=grid(start.z),gx=grid(goal.x),gz=grid(goal.z),open=[{x:sx,z:sz,g:0,f:0}],seen=new Map([[key(sx,sz),0]]),parent=new Map();let last;
for(let tries=0;open.length&&tries<18000;tries++){open.sort((a,b)=>b.f-a.f);const n=open.pop();if(Math.hypot(n.x-gx,n.z-gz)<1.5){last=n;break}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=n.x+dx,z=n.z+dz,k=key(x,z),g=n.g+Math.hypot(dx,dz);if(Math.abs(x)>54||Math.abs(z)>40||!walkable(x*step,z*step)||!walkable((n.x+dx*.5)*step,(n.z+dz*.5)*step)||(dx&&dz&&(!walkable(x*step,n.z*step)||!walkable(n.x*step,z*step)))||g>=(seen.get(k)??Infinity))continue;seen.set(k,g);parent.set(k,n);open.push({x,z,g,f:g+Math.hypot(x-gx,z-gz)})}}
if(!last)return[];const result=[];while(last.x!==sx||last.z!==sz){result.push({x:last.x*step,z:last.z*step});last=parent.get(key(last.x,last.z));if(!last)return[]}return result.reverse()}
export function nearestSpot(position,max=2.5){return SPOTS.map(s=>({...s,distance:Math.hypot(s.x-position.x,s.z-position.z)})).filter(s=>s.distance<max).sort((a,b)=>a.distance-b.distance)[0]||null}

export function nextWaypoint(position,path){while(path.length&&Math.hypot(path[0].x-position.x,path[0].z-position.z)<.14){const n=path.shift();position.x=n.x;position.z=n.z}return path[0]||null}

export function placedStations(state,content){
 for(let i=SPOTS.length-1;i>=0;i--)if(SPOTS[i].placed)SPOTS.splice(i,1);
 for(let i=BLOCKERS.length-1;i>=0;i--)if(BLOCKERS[i].placed)BLOCKERS.splice(i,1);
 const occupied=new Set();
 for(const [id,p] of Object.entries(state.placements)){const item=content.items.find(x=>x.id===id),plot=content.plots.find(x=>x.id===p.plotId);if(!item||!plot||occupied.has(plot.id)||!state.purchases.includes(id)||item.action==='accessory')continue;occupied.add(plot.id);SPOTS.push({id:'placed-'+id,name:item.title,icon:item.icon,x:plot.x,z:plot.z,target:{x:plot.x,z:plot.z+1.1},action:'station',station:item.action,placed:true,note:item.description});BLOCKERS.push({x:plot.x,z:plot.z,w:1.1,d:1.1,placed:true});}
}
