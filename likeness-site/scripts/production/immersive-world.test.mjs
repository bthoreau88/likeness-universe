import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../public/second-hand-archive');
const read=name=>readFileSync(resolve(root,name),'utf8');
const logic=read('threshold-logic.js'),model=read('world-profile-v5.js'),runtime=read('world-v5.js');
const html=read('index.html');
const pure={};vm.createContext(pure);vm.runInContext(logic,pure);vm.runInContext(model,pure);
const P=pure.LknWorldProfiles;
test('ten exact identities each have original, different finite responsive field geometry',()=>{
 assert.deepEqual(Array.from(Object.keys(P.profiles)),Array.from(pure.LknThreshold.FACE_IDS));
 for(const id of Object.keys(P.profiles)){
  const prof=P.profile(id);assert.ok(prof.action&&prof.color&&prof.light.length===3);
  for(const reality of [false,true])for(const strength of [0,.5,1]){
   const lines=P.field(id,strength,.35,-.2,.7,reality);
   assert.ok(lines.length>=2);
   for(const line of lines){assert.ok(line.points.length>=2);assert.ok(line.alpha>=0&&line.alpha<=1);for(const point of line.points)assert.ok(point.every(Number.isFinite),id)}
  }
 }
 assert.equal(new Set(Object.keys(P.profiles).map(id=>JSON.stringify(P.field(id,.6,.2,.1,.3,false)))).size,10);
 for(const id of Object.keys(P.profiles)){
  const p=P.profile(id);assert.equal(P.pulseAt(-1,p.duration),0);assert.equal(P.pulseAt(p.duration,p.duration),0);
  assert.ok(P.pulseAt(p.duration/2,p.duration)>.99);assert.equal(P.pulseAt(100,p.duration,true),0);
  if(p.pair)assert.equal(P.profile(p.pair).pair,id);
 }
});
test('Mimic samples an actual 420 ms delayed pointer, including interpolation and empty history',()=>{
 const history=[{t:0,x:0,y:0},{t:100,x:.5,y:.3},{t:200,x:1,y:.6},{t:600,x:-1,y:0}];
 assert.deepEqual(Array.from(P.echoAt([],600)),[0,0]);
 assert.deepEqual(Array.from(P.echoAt(history,520)),[.5,.3]);
 const mid=P.echoAt(history,570);assert.ok(Math.abs(mid[0]-.75)<1e-9&&Math.abs(mid[1]-.45)<1e-9);
 assert.deepEqual(Array.from(P.echoAt(history,1020)),[-1,0]);
});
function setup(reduced=false){
 let clock=1000,raf=null,observer,draws=0;
 const events={};
 class El{
  constructor(id){this.id=id;this.events={};this.attrs={};this.dataset={};this.children=[];this.hidden=false;this.src='assets/faces/thoreau.webp';this.style={setProperty:(k,v)=>this.attrs[k]=v,getPropertyValue:k=>this.attrs[k]||''};}
  addEventListener(k,f){(this.events[k]??=[]).push(f)} fire(k,e={}){for(const f of this.events[k]||[])f(e)}
  click(){this.fire('click')}getAttribute(k){return this.attrs[k]}
  setAttribute(k,v){this.attrs[k]=v}
  getBoundingClientRect(){return {left:0,top:0,width:500,height:400}}
  getContext(){return {clearRect(){},beginPath(){},moveTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y))},lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y))},closePath(){},stroke(){draws++}}}
 }
 const elements=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El(m[1])]));
 const R=elements['playable-threshold'];R.dataset={face:'thoreau',reality:'original',play:'false'};
 const I=elements.identity;I.dataset={face:'thoreau',reality:'original'};
 const doc={hidden:false,getElementById:id=>elements[id],addEventListener:(k,f)=>(events[k]??=[]).push(f)};
 function dispatch(k){for(const f of events[k]||[])f()}
 const W={matchMedia:()=>({matches:reduced,addEventListener(){}}),addEventListener(){}};
 const ctx={document:doc,window:W,devicePixelRatio:1,performance:{now:()=>clock},requestAnimationFrame:fn=>(raf=fn,1),cancelAnimationFrame:()=>raf=null,MutationObserver:class{constructor(fn){observer=fn}observe(){}}};
 vm.createContext(ctx);vm.runInContext(logic,ctx);vm.runInContext(model,ctx);
 const select=id=>{R.dataset.face=I.dataset.face=id;elements.thresholdFaceImg.src='assets/faces/'+id+'.webp';observer?.()};
 elements.identitySelector.children=W.LknThreshold.FACE_IDS.map(id=>({click:()=>select(id)}));
 elements.mirror.attrs['aria-pressed']='false';elements.mirror.addEventListener('click',()=>{const reality=R.dataset.reality==='original'?'mirror':'original';R.dataset.reality=I.dataset.reality=reality;elements.mirror.attrs['aria-pressed']=String(reality==='mirror');const partner=P.profile(R.dataset.face).pair;if(partner)select(partner);observer?.()});
 vm.runInContext(runtime,ctx);
 function tick(t){clock=t;const fn=raf;raf=null;fn?.(t)}
 return {elements,R,I,W,select,tick,dispatch,setClock:t=>clock=t,draws:()=>draws};
}
test('live canvas reacts to selection, aperture, paired identity and finite shader pulse',()=>{
 const a=setup();const e=a.elements;a.tick(1000);assert.ok(a.draws()>0);
 a.select('teller');assert.equal(a.R.dataset.world,'resonance');assert.equal(e.worldActivate.hidden,false);assert.equal(e.worldActivate.textContent,'Resonate ↗');
 a.setClock(1050);e.worldActivate.click();a.tick(1900);assert.equal(a.R.dataset.signal,'active');assert.ok(a.W.LknWorld.sample(1900).amount>.8);a.tick(3000);assert.equal(a.R.dataset.signal,'idle');
 a.select('beni');e.worldPair.click();assert.equal(a.R.dataset.face,'dark-beni');assert.equal(a.R.dataset.reality,'mirror');assert.equal(a.I.dataset.world,'inverse');
 e.worldPair.click();assert.equal(a.R.dataset.face,'beni');assert.equal(a.R.dataset.reality,'original');
 a.select('mimic');e.thresholdStage.fire('pointermove',{pointerType:'mouse',clientX:250,clientY:200});a.setClock(3500);e.thresholdStage.fire('pointermove',{pointerType:'mouse',clientX:500,clientY:200});a.tick(3500);
 assert.equal(e.thresholdFaceImg.attrs['--face-x'],'10px');assert.equal(e.thresholdEcho.attrs['--echo-x'],'0px');a.tick(3920);assert.equal(e.thresholdEcho.attrs['--echo-x'],'10px');
 a.dispatch('lkn:aperture');assert.equal(a.R.dataset.signal,'active');assert.equal(a.W.LknWorld.sample(4400).profile.name,'The Mimic');
});
test('reduced motion supports a static held signal instead of inaccessible animation',()=>{
 const a=setup(true);a.select('adept');a.elements.identityActivate.click();a.tick(1500);
 assert.equal(a.R.dataset.signal,'held');assert.equal(a.W.LknWorld.sample(1500).amount,.65);
 a.elements.identityActivate.click();a.tick(1700);
 assert.equal(a.R.dataset.signal,'idle');assert.equal(a.W.LknWorld.sample(1700).amount,0);
});
test('actual HTML and WebGL player share field state and preserve official title',()=>{
 assert.match(html,/id="worldField"[^>]*aria-hidden="true"/);assert.match(html,/id="identityField"[^>]*aria-hidden="true"/);assert.match(html,/id="worldPair"/);
 const gl=read('threshold-v3.js');assert.match(gl,/window\.LknWorld\?\.sample\(now\)/);assert.match(gl,/uSignal/);assert.match(gl,/lkn:aperture/);assert.match(gl,/\.inert=true/);
 assert.match(read('world-v5.css'),/prefers-reduced-motion:reduce/);
});
