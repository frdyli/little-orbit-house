import * as T from 'three';
import {companion} from './companions.js';
import {villageScene} from './village-scene.js';
import {ISLANDS,BRIDGES,EXTRA_DISTRICTS} from './model.js';

export function createScene(canvas){
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
const scene=new T.Scene();scene.background=new T.Color('#dee9df');scene.fog=new T.Fog('#dee9df',35,85);
const camera=new T.PerspectiveCamera(43,innerWidth/innerHeight,.1,150);camera.position.set(13,17,22);camera.lookAt(0,0,0);
scene.add(new T.HemisphereLight('#fff7df','#8faaa0',2.5));const sun=new T.DirectionalLight('#fff0d3',3.5);sun.position.set(-10,25,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:65});sun.shadow.normalBias=.05;scene.add(sun);
const mats=new Map();const mat=(c,roughness=1)=>{const key=c+roughness;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:c,roughness}));return mats.get(key)};
function mesh(geo,color,x,y,z,parent=scene){const m=new T.Mesh(geo,typeof color==='string'?mat(color):color);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(w,h,d,c,x,y,z,p=scene){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p)}
function sphere(r,c,x,y,z,p=scene,sx=1,sy=1,sz=1){const m=mesh(new T.SphereGeometry(r,16,12),c,x,y,z,p);m.scale.set(sx,sy,sz);return m}
function cyl(rt,rb,h,c,x,y,z,p=scene){return mesh(new T.CylinderGeometry(rt,rb,h,24),c,x,y,z,p)}
function group(x,y,z){const g=new T.Group();g.position.set(x,y,z);scene.add(g);return g}
function label(text,x,y,z){const c=document.createElement('canvas');c.width=640;c.height=100;const ctx=c.getContext('2d');ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.roundRect(7,7,626,86,38);ctx.fill();ctx.font='500 40px system-ui';ctx.textAlign='center';ctx.fillStyle='#38553a';ctx.fillText(text,320,61);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false,toneMapped:false,fog:false}));s.position.set(x,y,z);s.scale.set(3.5,.55,1);scene.add(s);return s}
const walls=[],accents=[],plants=[],butterflies=[],clouds=[];
for(const [i,island] of ISLANDS.entries()){cyl(island.r-.1,island.r,.65,['#b9cd9e','#c7b8d8','#d7c393'][i%3],island.x,-.3,island.z);cyl(island.r,island.r*.68,2.3,'#b2bca0',island.x,-1.75,island.z);cyl(island.r*.67,0,2.6,'#a3b1a0',island.x,-4.1,island.z);cyl(island.r*.95,island.r*.95,.025,['#d6dfb9','#ded4e4','#e6dbb6'][i%3],island.x,.04,island.z);}
for(const b of BRIDGES){const dx=b.bx-b.ax,dz=b.bz-b.az,l=Math.hypot(dx,dz),g=group((b.ax+b.bx)/2,0,(b.az+b.bz)/2);g.rotation.y=Math.atan2(dx,dz);for(let i=0;i<l/.36;i++){box(b.width,.14,.31,'#c5a27c',0,.08,-l/2+i*.36,g)}for(const side of [-1,1]){for(const end of [-l/2,l/2])cyl(.06,.08,.85,'#b69b79',side*(b.width/2-.08),.45,end,g);const rail=cyl(.035,.035,l,'#d9c8a5',side*(b.width/2-.08),.74,0,g);rail.rotation.x=Math.PI/2}}
// An open-front cottage: geometry, lighting, and shadows rather than a flat illustration.
const floor=box(9,.17,7.6,'#d9bca0',-3,.08,-3.2);for(let x=-7.3;x<1.5;x+=.55)box(.025,.02,7.5,'#c7aa8c',x,.18,-3.2);
walls.push(box(9,3.5,.22,'#e6d5c0',-3,1.85,-6.7));walls.push(box(.22,3.5,6.5,'#dac9b2',-7.4,1.85,-3.5));box(9.3,.13,.4,'#ba9978',-3,3.65,-6.7);box(.4,.13,6.8,'#ba9978',-7.4,3.65,-3.5);
// Painted window, sill, curtains, and a small sunlit desk.
box(2.2,1.9,.12,'#f9f2df',-1.3,2.1,-6.5);box(1.95,1.65,.14,'#b7d8d2',-1.3,2.1,-6.4);box(.06,1.7,.18,'#fff7df',-1.3,2.1,-6.3);box(2,.07,.18,'#fff7df',-1.3,2.1,-6.3);box(2.4,.14,.6,'#fff2d6',-1.3,1.15,-6.25);for(const x of [-2.6,0])accents.push(box(.35,2.15,.24,'#b8c4a6',x,2.12,-6.22));
const rug=cyl(2,2,.035,'#c6b4c7',-3,.2,-.8);rug.scale.z=.7;const rug2=cyl(1.74,1.74,.04,'#d8c7d5',-3,.21,-.8);rug2.scale.z=.7;accents.push(rug,rug2);
const desk=group(-3,0,-3.8);box(3.4,.2,1.5,'#ad8564',0,1.25,0,desk);for(const x of [-1.4,1.4])for(const z of [-.52,.52])box(.13,1.25,.13,'#a47b5c',x,.63,z,desk);box(.9,.62,.09,'#e5decb',.4,1.68,-.3,desk);box(.78,.5,.04,'#6d9384',.4,1.7,-.23,desk);box(.12,.25,.12,'#b69c7e',.4,1.39,-.3,desk);box(.45,.05,.3,'#d9c7ab',.4,1.37,-.3,desk);box(.65,.035,.23,'#ded9c1',.4,1.38,.18,desk);cyl(.12,.12,.21,'#e8c7a8',1.2,1.48,.2,desk);
const book=group(-3.7,1.38,-3.5);box(.7,.08,.5,'#8ba27c',0,0,0,book);box(.65,.04,.46,'#fff3cd',0,.055,0,book);const bookHinge=new T.Group();bookHinge.position.set(-.35,.09,0);book.add(bookHinge);box(.7,.035,.5,'#8ba27c',.35,0,0,bookHinge);
desk.userData.spot='desk';book.userData.spot='desk';
// Shelves full of individual books.
const shelf=group(-5.7,0,-5.6);box(2.4,2.8,.13,'#c0a17e',0,1.4,-.3,shelf);for(const y of [.2,1.05,1.9,2.8])box(2.4,.11,.8,'#b59470',0,y,0,shelf);for(const x of [-1.15,1.15])box(.1,2.8,.8,'#b59470',x,1.4,0,shelf);const bookColors=['#a1b58b','#d4ac96','#b5a6c4','#d6c795','#8da6a0'];for(let row=0;row<3;row++)for(let i=0;i<8;i++){const b=box(.18,.45+((i*3+row)%4)*.07,.44,bookColors[(i+row)%5],-.9+i*.25,.5+row*.86,.05,shelf);b.rotation.z=(i%3-1)*.045;box(.11,.025,.015,'#ede6c7',-.9+i*.25,.5+row*.86,.28,shelf)}shelf.userData.spot='library';
// Sofa and embroidered cushion.
box(1.7,.5,2.8,'#b1b997',-6,.55,-.3);accents.push(box(.4,1.15,2.8,'#a5b18d',-6.65,.9,-.3));for(const z of [-1.6,1])box(1.7,.6,.24,'#a5b18d',-6,.95,z);for(const z of [-.95,.35])accents.push(box(1.2,.25,1.1,'#c4c8a5',-5.9,.91,z));sphere(.25,'#e7d1bd',-5.9,1.2,-.85,scene,1,.8,1);
// Project workbench with a tiny robot.
const bench=group(4,0,-6);box(2.5,.18,1.5,'#bf9f7d',0,1,0,bench);for(const x of [-1,1])box(.15,1,.9,'#a78868',x,.5,0,bench);box(.48,.52,.4,'#bbc4b1',-.4,1.36,0,bench);box(.65,.4,.45,'#cbd5bd',-.4,1.8,0,bench);for(const x of [-.57,-.23])sphere(.05,'#5e7769',x,1.84,.24,bench);cyl(.025,.025,.25,'#8f9d87',-.4,2.15,0,bench);sphere(.07,'#e4c789',-.4,2.3,0,bench);box(.65,.08,.55,'#ac98bc',.6,1.16,.1,bench);bench.userData.spot='workshop';
function tree(x,z,s=1){const g=group(x,0,z);g.scale.setScalar(s);cyl(.15,.24,1.7,'#ae8c6d',0,.85,0,g);sphere(1,'#a5bd8e',0,2.35,0,g,1,1.2,1);sphere(.7,'#b4c79b',-.6,2.1,.1,g);sphere(.75,'#b4c79b',.5,2.3,.1,g);g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.userData.occlusionRoot=g;}});plants.push(g);return g}
for(const [x,z,s] of [[-9,-4,1.2],[-9,-7,1],[1,-9,1.15],[7,-7,1.2],[8,-3,.9],[-8,4,.8],[-2,9,1],[1,10,1.1],[19,-8,.8],[21,-5,.8],[-17,13,.8]])tree(x,z,s);
function pot(x,z,s=1,parent=scene,y=0){const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);cyl(.26,.19,.45,'#d1ad8e',0,.23,0,g);cyl(.22,.22,.02,'#80664f',0,.46,0,g);for(let i=0;i<5;i++){const a=i*1.256;sphere(.28,'#8ca77a',Math.sin(a)*.19,.66+(i%2)*.22,Math.cos(a)*.19,g,.6,1.6,.6)}return g}
pot(-6.5,-2.1,1.1);pot(1,-5.4,1.25);pot(-1.25,-.2,.58,desk,1.35);pot(4,-7,1.1);
const wardrobe=group(-6,0,3);box(1.5,1.9,1.1,'#b2bfa0',0,1,0,wardrobe);box(1.3,1.65,.06,'#c2ccae',0,1,.59,wardrobe);for(const x of [-.08,.08])sphere(.035,'#9a805e',x,1,.66,wardrobe);pot(0,0,.75,wardrobe,2);wardrobe.userData.spot='decor';accents.push(wardrobe.children[0],wardrobe.children[1]);
const mail=group(3.5,0,3.5);cyl(.09,.11,1.2,'#b99b76',0,.6,0,mail);box(.9,.65,.7,'#b4a3c7',0,1.5,0,mail);box(.7,.07,.05,'#706a80',0,1.5,.37,mail);box(.08,.65,.08,'#b7937d',.55,1.8,0,mail);box(.34,.23,.04,'#d8ad98',.71,2.03,0,mail);mail.userData.spot='mail';
// Pond, lily pads, stepping stones, and a flower garden.
const pond=cyl(1.9,1.95,.08,'#b2c9bd',5,.05,6);const water=cyl(1.7,1.7,.04,new T.MeshStandardMaterial({color:'#9fc8c1',roughness:.26,metalness:.08}),5,.11,6);for(const [x,z] of [[4.2,6.3],[5.6,5.5]]){cyl(.25,.25,.035,'#9db487',x,.16,z);sphere(.1,'#e8c1c6',x,.25,z)}
for(let i=0;i<25;i++){const a=i*.6,r=2.2+(i%3)*.4;const s=sphere(.17,'#dbd6bd',5+Math.sin(a)*r,.1,6+Math.cos(a)*r);s.scale.y=.5}
for(let i=0;i<35;i++){const x=2+(i%7)*.56,z=-1.8+Math.floor(i/7)*.55;const g=group(x,0,z);cyl(.018,.018,.3,'#9bab79',0,.15,0,g);for(let k=0;k<4;k++){const a=k*Math.PI/2;sphere(.085,['#e4bfbb','#dfcfa0','#c5afd0'][i%3],Math.cos(a)*.085,.35,Math.sin(a)*.085,g)}sphere(.045,'#e9d59d',0,.39,0,g)}
for(let i=0;i<14;i++){const z=2.8-i*.55,x=-.5+Math.sin(i*.4)*.23;const stone=cyl(.28,.32,.04,'#e0d9c1',x,.1,z);stone.scale.z=.7}
// Topic islands get their own objects rather than acting as flat menu tiles.
const ml=group(18,0,-6);cyl(1.2,1.3,.2,'#c7b8d0',0,.15,0,ml);box(1.5,.8,.8,'#a69ab9',0,.65,0,ml);box(1.1,.75,.12,'#e8dfed',0,1.3,0,ml);box(.93,.6,.03,'#8c9b9a',0,1.3,.08,ml);for(let i=0;i<5;i++)sphere(.07,'#e1dfb1',-.35+i*.18,1.3+Math.sin(i)*.15,.13,ml);ml.userData.spot='ml';
const telescope=group(-16,0,11);for(let i=0;i<3;i++){const leg=cyl(.045,.06,1.3,'#a38d70',Math.sin(i*2.094)*.3,.6,Math.cos(i*2.094)*.3,telescope);leg.rotation.z=Math.cos(i*2.094)*.3;leg.rotation.x=Math.sin(i*2.094)*.3}const scope=cyl(.25,.19,1.25,'#a6b5a0',0,1.5,0,telescope);scope.rotation.z=.7;const lens=cyl(.27,.27,.08,'#d9ca9e',-.43,1.98,0,telescope);lens.rotation.z=.7;telescope.userData.spot='quant';
const labels=[label('the little library',-5.7,3.65,-5.6),label('your learning desk',-2.8,2.8,-3.8),label('discovery post',3.5,2.9,3.5),label('project workshop',4,3.1,-6),label('village repairs',1,3,1.2),label('Mochi’s market',7.2,3.5,1.5),label('ML island',18,3.1,-6),label('quant observatory',-16,3.2,11)];
// Lightweight procedural exhibits; portals keep distant districts separate from the home path graph.
for(const [i,d] of EXTRA_DISTRICTS.entries()){
const g=group(d.x,0,d.z),color=bookColors[i%bookColors.length];
cyl(1.9,2,.15,'#e7dfc6',0,.13,-.8,g);for(const x of [-1.5,1.5])cyl(.1,.14,2.4,'#b7aa8a',x,1.3,-.8,g);box(3.5,.2,2.4,color,0,2.6,-.8,g);
if(d.visual==='books'){for(let j=0;j<3;j++){box(.8,.35,.8,bookColors[(j+i)%5],-.9+j*.9,.5+j*.25,-.7,g);box(.65,.08,.72,'#f4efd9',-.9+j*.9,.7+j*.25,-.7,g)}}
else if(d.visual==='bars'){for(let j=0;j<5;j++)cyl(.28,.33,.5+j*.2,color,-1+j*.5,.5+j*.1,-.8,g)}
else {const ring=mesh(new T.TorusGeometry(.75,.08,8,24),color,0,1.35,-.8,g);ring.rotation.y=.35;sphere(.3,'#e0c991',0,1.35,-.8,g)}
g.userData.spot=d.id;tree(d.x+3,d.z-1,.65);pot(d.x-2.7,d.z+.4,.8);labels.push(label(d.name,d.x,3.5,d.z-.8));
const portal=mesh(new T.TorusGeometry(.6,.07,8,24),'#c9bdd8',d.x,.16,d.z+3.3);portal.rotation.x=-Math.PI/2;
}
const avatar=group(0,0,3),pet=companion(avatar),village=villageScene(scene);avatar.rotation.y=Math.PI+.3;
const legs=[];
// A few clouds and butterflies keep the space alive without external assets.
for(let i=0;i<9;i++){const g=group(Math.sin(i*2.4)*28,-5-i%3,Math.cos(i*2.4)*24);for(let j=0;j<3;j++)sphere(1.5,'#edf0e5',j*1.5,0,0,g,1.7,.5,1);clouds.push(g)}
for(let i=0;i<6;i++){const g=group(2+i*.6,1.2,-1+i*.4);for(const sign of [-1,1]){const wing=sphere(.1,i%2?'#c9aacf':'#e1c48f',sign*.1,0,0,g,1.4,.2,1);wing.userData.sign=sign}butterflies.push(g)}
const mark=new T.Mesh(new T.RingGeometry(.25,.33,24),new T.MeshBasicMaterial({color:'#fcf4cf',side:T.DoubleSide,transparent:true,opacity:.8}));mark.rotation.x=-Math.PI/2;mark.position.y=.24;mark.visible=false;scene.add(mark);
// Fade only trees that actually block the companion from the live camera.
const occlusionRay=new T.Raycaster(),lookPoint=new T.Vector3(),lookDirection=new T.Vector3();
function occlude(dt,reduced){lookPoint.copy(avatar.position).y+=.9;lookDirection.subVectors(lookPoint,camera.position);occlusionRay.far=Math.max(0,lookDirection.length()-.2);occlusionRay.set(camera.position,lookDirection.normalize());const blocked=new Set(occlusionRay.intersectObjects(plants,true).map(h=>h.object.userData.occlusionRoot));for(const g of plants)g.traverse(o=>{if(o.isMesh){const desired=blocked.has(g)?.18:1;o.material.opacity=reduced?desired:T.MathUtils.lerp(o.material.opacity,desired,Math.min(1,dt*9));o.material.depthWrite=o.material.opacity>.98;o.castShadow=o.material.opacity>.55;}});}
function theme(name){const colors={sage:['#e6d5c0','#bac6a4'],peach:['#edd1c2','#d7ab9e'],lavender:['#ddd2e7','#b8a4cc']}[name]||['#e6d5c0','#bac6a4'];for(const w of walls)w.material=mat(colors[0]);for(const a of accents)a.material=mat(colors[1])}
function animate(t,speed,reduced){pet.animate(t,speed,reduced);village.animate(t,reduced);bookHinge.rotation.z=T.MathUtils.lerp(bookHinge.rotation.z,Math.hypot(avatar.position.x+3.7,avatar.position.z+3.5)<2.6?-1.1:0,.06);if(!reduced){for(let i=0;i<butterflies.length;i++){const b=butterflies[i];b.position.y=1.1+Math.sin(t*1.5+i)*.4;b.position.x=3+i*.4+Math.sin(t*.5+i)*1.1;for(const w of b.children)w.rotation.z=Math.sin(t*14)*.7*w.userData.sign}for(let i=0;i<clouds.length;i++)clouds[i].position.x+=Math.sin(t*.1+i)*.0007}}
return{renderer,scene,camera,avatar,legs,mark,theme,animate,labels,sun,avatarStyle:pet.style,village,occlude};
}
