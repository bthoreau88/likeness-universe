import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../public/second-hand-archive');
const html=readFileSync(resolve(root,'index.html'),'utf8');
const code=readFileSync(resolve(root,'cinematic-v4.js'),'utf8');
const manifest=JSON.parse(readFileSync(resolve(root,'cinematic-manifest.json')));
const sha=b=>createHash('sha256').update(b).digest('hex');
test('exactly three local silent H.264 web plates and posters, no remote dependency',()=>{
 assert.equal(manifest.assets.length,3);
 for(const a of manifest.assets){
  const v=readFileSync(resolve(root,a.video)),p=readFileSync(resolve(root,a.poster));
  assert.equal(v.toString('ascii',4,8),'ftyp');assert.equal(sha(v),a.videoSHA256);assert.equal(sha(p),a.posterSHA256);assert.equal(v.length,a.videoBytes);
  assert.equal(a.audio,false);assert.match(html,new RegExp(a.video.replace('.','\\.')));assert.ok(html.includes(a.poster));
 }
 assert.equal(manifest.assets.filter(a=>a.role==='hero-original-and-screening').length,1);
 assert.match(html,/<video class="threshold-cinematic"[^>]*muted playsinline preload="none"/);
});
test('reduced-motion user has no autoplay; explicit film stops on mirror, play-mode or visibility change',async()=>{
 class Mock {
  constructor(){this.events={};this.attrs={};this.hidden=false;this.dataset={};this.playCount=0;this.pauseCount=0;}
  addEventListener(type,fn){this.events[type]=fn;}
  setAttribute(k,v){this.attrs[k]=v;}
  getAttribute(k){return k==='src'?this.src:this.attrs[k];}
  play(){this.playCount++;return Promise.resolve();}
  pause(){this.pauseCount++;}
  emit(type){this.events[type]?.({});}
 }
 const threshold=new Mock(),film=new Mock(),toggle=new Mock(),doc=new Mock();
 threshold.dataset={play:'false',reality:'original'};
 const byId={'playable-threshold':threshold,thresholdFilm:film,thresholdFilmToggle:toggle};
 doc.getElementById=id=>byId[id];doc.querySelectorAll=()=>[];
 let mutation;
 const context={document:doc,window:{matchMedia:()=>({matches:true,addEventListener(){}})},navigator:{},MutationObserver:class{constructor(cb){mutation=cb}observe(){}}};
 vm.createContext(context);vm.runInContext(code,context);
 assert.equal(film.playCount,0);assert.equal(toggle.hidden,false);
 toggle.emit('click');await new Promise(resolve=>setImmediate(resolve));
 assert.equal(film.playCount,1);assert.equal(threshold.dataset.film,'playing');
 threshold.dataset.reality='mirror';mutation();
 assert.equal(threshold.dataset.film,'still');assert.equal(toggle.hidden,true);
 threshold.dataset.reality='original';mutation();
 toggle.emit('click');await new Promise(resolve=>setImmediate(resolve));
 threshold.dataset.play='true';mutation();assert.equal(toggle.hidden,true);assert.equal(threshold.dataset.film,'still');
});
