import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const here=dirname(fileURLToPath(import.meta.url));
const root=process.env.ARCHIVE_TEST_ROOT||resolve(here,'../../public/second-hand-archive');
const read=p=>readFileSync(resolve(root,p),'utf8');
const html=read('index.html'), archive=read('archive.js'), code=read('identity.js'), css=read('identity.css');
const manifest=JSON.parse(read('identity-manifest.json'));
test('10 supplied faces and 8 curated campaign encodings retain source lineage and byte hashes',()=>{
 assert.equal(manifest.faces.length,10);assert.equal(manifest.campaign.length,8);
 assert.equal(new Set(manifest.faces.map(a=>a.id)).size,10);
 for(const p of [...manifest.faces,...manifest.campaign]){const b=readFileSync(resolve(root,p.path));assert.equal(b.length,p.bytes,p.path);assert.equal(createHash('sha256').update(b).digest('hex'),p.sha256);assert.match(p.source_sha256,/^[a-f0-9]{64}$/);assert.match(p.path,/^assets\/(faces|campaign)\/.+\.webp$/);assert.equal(b.toString('ascii',8,12),'WEBP')}
 assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/touch-action:pan-y/);assert.match(html,/id="identity"/);
});
test('face selection, pairs, mirror, keyboard, swipe, dossier, campaign modal and Piper exclusion',()=>{
 const events={};let doc;
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.listeners={};this.classList={toggle:(name,state)=>{this.attrs[name]=state}};this.style={setProperty:(key,value)=>{this.attrs[key]=value}};this.dataset={};this.hidden=false}
  append(...args){for(const child of args){this.children.push(child);child.parent=this}} replaceChildren(){this.children=[]}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this)}
  setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)} fire(k,event={}){for(const fn of this.listeners[k]||[])fn({target:this,preventDefault(){},...event})}
  click(){this.fire('click')} focus(){doc.activeElement=this} scrollIntoView(){this.scrolled=true}
  showModal(){this.open=true}close(){this.open=false;this.fire('close')}querySelector(tag){return this.children.find(c=>c.tag===tag)}
  play(){return Promise.resolve()}pause(){}
  getBoundingClientRect(){return {left:0,top:0,width:400,height:400}}
 }
 const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);const elements=Object.fromEntries(ids.map(id=>[id,new El(id)]));
 const cards=manifest.campaign.map(p=>{const b=new El('button');b.dataset={src:p.path,title:p.title};return b});
 doc={getElementById:id=>elements[id],createElement:tag=>new El(tag),querySelectorAll:()=>cards,body:new El('body'),activeElement:null,addEventListener:(k,fn)=>(events[k]??=[]).push(fn),dispatchEvent:e=>{for(const fn of events[e.type]||[])fn(e)}};
 class CustomEvent{constructor(type,opts){this.type=type;this.detail=opts.detail}}
 const window={document:doc,HTMLElement:El,CustomEvent,setTimeout:fn=>fn(),window:{matchMedia:()=>({matches:false})}};
 vm.createContext(window);vm.runInContext(archive,window);vm.runInContext(code,window);
 const e=elements;
 assert.equal(e.identitySelector.children.length,10);assert.equal(e.identityName.textContent,'Thoreau');assert.equal(e.identityFace.children[0].src,'assets/faces/thoreau.webp');
 const find=name=>e.identitySelector.children.find(b=>b.attrs['aria-label']==='Inspect '+name);
 for(const p of manifest.faces){const b=e.identitySelector.children.find(b=>b.children[0].children[0].src===p.path);assert.ok(b,p.id);b.click();assert.equal(e.identityFace.children.at(-1).src,p.path);assert.equal(e.identity.dataset.face,p.id);assert.equal(b.attrs['aria-pressed'],'true')}
 find('Beni').click();assert.equal(e.characterName.textContent,'BENI');
 e.identityPartner.click();assert.equal(e.identityName.textContent,'Dark Beni');assert.equal(e.classification.textContent,'CAMPAIGN VARIANT');
 e.identityMirror.click();assert.equal(e.identity.dataset.reality,'mirror');assert.equal(e.identityName.textContent,'Beni');assert.equal(e.identityMirror.attrs['aria-pressed'],'true');
 e.identityMirror.click();assert.equal(e.identity.dataset.reality,'original');assert.equal(e.identityName.textContent,'Dark Beni');
 find('Scarface REAU').click();e.identityPartner.click();assert.equal(e.identityName.textContent,'The Filter');assert.equal(e.classification.textContent,'PENDING AUTHORITY');
 e.identityOpen.click();assert.equal(e.dossier.scrolled,true);assert.equal(doc.activeElement,e.dossier);
 e.identitySelector.fire('keydown',{key:'Home'});assert.equal(e.identityName.textContent,'Thoreau');e.identitySelector.fire('keydown',{key:'ArrowRight'});assert.equal(e.identityName.textContent,'Beni');
 e.identityWindow.fire('pointerdown',{pointerType:'touch',clientX:250,clientY:160});e.identityWindow.fire('pointerup',{pointerType:'touch',clientX:120,clientY:165});assert.equal(e.identityName.textContent,'Dark Beni');
 e.roster.children[4].click();assert.equal(e.identityName.textContent,'The Mimic');
 e.roster.children[8].click();assert.equal(e.characterName.textContent,'THE PIPER');assert.equal(e.identityName.textContent,'The Mimic');assert.equal(e.identitySelector.children.length,10);
 cards[0].click();assert.equal(e.viewer.open,true);assert.equal(e.viewerBody.children[0].src,manifest.campaign[0].path);e.closeDialog.click();assert.equal(doc.activeElement,cards[0]);
});
