import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const here=dirname(fileURLToPath(import.meta.url));
const root=process.env.ARCHIVE_TEST_ROOT||resolve(here,'../../public/second-hand-archive');
const read=p=>readFileSync(resolve(root,p),'utf8');
const manifest=JSON.parse(read('asset-manifest.json'));
const html=read('index.html'), code=read('archive.js'), css=read('archive.css');
test('all source assets and thumbnails match the recorded hashes',()=>{
 assert.equal(manifest.original_assets.length,29); assert.equal(manifest.derivatives.length,7);
 for(const entry of [...manifest.original_assets,...manifest.derivatives]){
  const file=readFileSync(resolve(root,entry.path));assert.equal(file.length,entry.bytes,entry.path);
  assert.equal(createHash('sha256').update(file).digest('hex'),entry.sha256,entry.path);
 }
});
test('preview has reduced motion, native viewer and intentional audio opt-in',()=>{
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(html,/<dialog id="viewer"/);assert.match(html,/<audio id="ambience" loop preload="none"/);
 assert.doesNotMatch(html,/<audio[^>]+autoplay/);
 assert.ok(existsSync(resolve(root,'../assets/audio/cue_00.wav'))||process.env.ARCHIVE_TEST_ROOT,'room ambience exists at site-relative path');
});
test('archive logic selects 11 characters, 7 clips, mirror and alternate forms',async()=>{
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.listeners={};this.classList={toggle:(name,state)=>{this.attrs[name]=state}};this.hidden=false}
  append(...args){this.children.push(...args)} replaceChildren(){this.children=[]}
  setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]}
  addEventListener(k,fn){this.listeners[k]=fn} click(){return this.listeners.click?.({target:this})}
  focus(){doc.activeElement=this} scrollIntoView(){} showModal(){this.open=true}
  close(){this.open=false;this.listeners.close?.()} querySelector(tag){return this.children.find(c=>c.tag===tag)}
  play(){return Promise.resolve()} pause(){}
 }
 const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);const elements=Object.fromEntries(ids.map(id=>[id,new El(id)]));
 const doc={getElementById:id=>elements[id],createElement:tag=>new El(tag),body:new El('body'),activeElement:null};
 const window={document:doc,HTMLElement:El};vm.runInNewContext(code,window);
 assert.equal(elements.roster.children.length,11);assert.equal(elements.screeningGrid.children.length,7);
 assert.equal(elements.characterName.textContent,'THOREAU');
 elements.mirror.click();assert.equal(elements.reality.textContent,'REALITY 02');assert.equal(elements.other.attrs['aria-hidden'],'false');
 elements.roster.children[1].click();assert.equal(elements.characterName.textContent,'BENI');
 elements.counterpart.click();assert.equal(elements.characterName.textContent,'DARK BENI');assert.equal(elements.classification.textContent,'CAMPAIGN VARIANT');
 elements.counterpart.click();elements.authority.click();assert.equal(elements.viewer.open,true);assert.equal(elements.viewerBody.children[0].src,'assets/authority-beni.jpeg');
 elements.closeDialog.click();assert.equal(elements.viewer.open,false);assert.equal(doc.activeElement,elements.authority);
 elements.motion.click();assert.equal(elements.viewerBody.children[0].src,'assets/door-beni.mp4');assert.equal(elements.viewerBody.children[0].muted,true);elements.closeDialog.click();
 await elements.sound.click();assert.equal(elements.soundState.textContent,'ON');await elements.sound.click();assert.equal(elements.soundState.textContent,'OFF');
 for(const button of elements.roster.children){button.click();assert.ok(existsSync(resolve(root,elements.feature.src)),elements.feature.src)}
 for(const button of elements.screeningGrid.children){button.click();const video=elements.viewerBody.children[0];assert.ok(existsSync(resolve(root,video.src)),video.src);elements.closeDialog.click()}
});
