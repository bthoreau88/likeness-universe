import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../public/second-hand-archive');
const asset=name=>readFileSync(resolve(root,'assets/threshold',name));
const meta=JSON.parse(asset('threshold-meta.json'));const sha=b=>createHash('sha256').update(b).digest('hex');
const ctx={};vm.createContext(ctx);vm.runInContext(readFileSync(resolve(root,'threshold-logic.js'),'utf8'),ctx);
const L=ctx.LknThreshold;
test('actual Blender web geometry is complete, finite and independently hash-verified',()=>{
 const compressed=asset('threshold-mesh.f32.gz'),plain=gunzipSync(compressed);assert.equal(sha(compressed),meta.compressedSHA256);assert.equal(sha(plain),meta.meshSHA256);
 assert.equal(plain.length,meta.triangles*3*meta.stride*4);assert.equal(meta.meshObjects,146);assert.equal(meta.triangles,14904);
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity,zmin=Infinity,zmax=-Infinity;
 for(let i=0;i<plain.length;i+=40){const v=Array.from({length:10},(_,j)=>plain.readFloatLE(i+j*4));assert.ok(v.every(Number.isFinite));xmin=Math.min(xmin,v[0]);xmax=Math.max(xmax,v[0]);ymin=Math.min(ymin,v[1]);ymax=Math.max(ymax,v[1]);zmin=Math.min(zmin,v[2]);zmax=Math.max(zmax,v[2]);assert.ok(Math.abs(Math.hypot(...v.slice(3,6))-1)<.002)}
 assert.ok(xmin<-2.5&&xmax>2.5&&ymin<-5&&ymax>5&&zmin<0&&zmax>=2.9);
 for(const f of ['threshold-original.jpg','threshold-mirror.jpg'])assert.equal(asset(f).readUInt16BE(0),0xffd8);
 for(const f of ['bebas-neue','space-grotesk','cormorant-italic'])assert.equal(asset('fonts/'+f+'.woff').toString('ascii',0,4),'wOFF');
});
test('playable movement stays within authored bounds; aperture reach and identity pairing behave',()=>{
 assert.deepEqual({...L.bounds},meta.bounds);assert.deepEqual({...L.portal},meta.portal);
 let p=L.start();assert.equal(L.near(p),false);
 for(let i=0;i<20;i++)p=L.move(p,1,0,.4);
 assert.ok(p.y<=meta.bounds.ymax);assert.equal(L.near(p),true);
 for(let i=0;i<20;i++)p=L.move(p,0,1,.4);
 assert.equal(p.x,meta.bounds.xmax);
 for(let i=0;i<30;i++)p=L.move(p,-1,-1,.4);
 assert.equal(p.x,meta.bounds.xmin);assert.equal(p.y,meta.bounds.ymin);assert.equal(L.near(p),false);
 assert.equal(L.cycle('thoreau',-1),'filter');assert.equal(L.cycle('filter',1),'thoreau');assert.equal(L.alt('beni'),'dark-beni');assert.equal(L.alt('filter'),'scarface');
 assert.equal(L.look(L.start(),0,1000).pitch,.48);
});
test('web player remains optional, keyboard/touch accessible and linked to face archive',()=>{
 const html=readFileSync(resolve(root,'index.html'),'utf8');const js=readFileSync(resolve(root,'threshold-v3.js'),'utf8');const style=readFileSync(resolve(root,'threshold-v3.css'),'utf8');
 assert.match(html,/<canvas[^>]+tabindex="0"/);assert.match(html,/id="thresholdControls" hidden/);assert.match(html,/id="thresholdInteract" disabled/);assert.match(html,/id="thresholdGameStatus" role="status"/);
 assert.equal([...html.matchAll(/<h1\b/g)].length,1);
 assert.match(js,/webglcontextlost/);assert.match(js,/DecompressionStream\('gzip'\)/);assert.match(js,/archive:select/);assert.match(js,/logic\.near\(pose\)/);assert.match(style,/prefers-reduced-motion/);
});
