import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../public/second-hand-archive');
const html=readFileSync(resolve(root,'index.html'),'utf8');
const manifest=JSON.parse(readFileSync(resolve(root,'brand-manifest.json')));
test('all eight official mark files retain provenance and matching web bytes',()=>{
 assert.equal(manifest.assets.length,8);
 assert.equal(new Set(manifest.assets.map(a=>a.sourceSHA256)).size,8);
 for(const a of manifest.assets){
  const b=readFileSync(resolve(root,a.asset));
  assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);
  assert.equal(b.length,a.bytes);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.ok(html.includes(a.asset));assert.match(a.sourceSHA256,/^[0-9a-f]{64}$/);
 }
});
test('founder title replaces temporary heading and marks retain gallery semantics',()=>{
 assert.match(html,/<h1[^>]*id="v3-title"[^>]*><img src="assets\/brand\/second-hand-primary\.webp" alt="LIKENESS : SECOND HAND — An Unraveling by Thoreau"/);
 assert.match(html,/<header class="topbar">[\s\S]*?src="assets\/brand\/ovs-primary\.webp"/);
 assert.equal([...html.matchAll(/data-kind="brand"/g)].length,8);
 assert.match(html,/Other studio titles[\s\S]*?the-thirty\.webp[\s\S]*?the-vigil\.webp/);
 assert.match(readFileSync(resolve(root,'identity.js'),'utf8'),/Founder-supplied official artwork/);
 assert.match(readFileSync(resolve(root,'brand-v4.css'),'utf8'),/prefers-reduced-motion/);
});
