// Run after building the Mathematics scope. Isolated temporary learner data; no production writes.
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
const root=path.resolve(import.meta.dirname,'..');
const data=fs.mkdtempSync(path.join(os.tmpdir(),'psle-smoke-'));
let srv,base,state;const errors=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const freePort=()=>new Promise((resolve,reject)=>{const s=net.createServer();s.on('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
async function json(url,body){const r=await fetch(base+url,body===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});assert.equal(r.status,200,url);return r.json();}
async function answer(value){const r=await json('/api/answer',{answer:value,rev:state.rev,itemId:state.item.id});state=r.state;return r;}
before(async()=>{
 const tax=JSON.parse(fs.readFileSync(path.join(root,'public/tax.json'),'utf8'));assert.equal(tax.scope,'mathematics','Run the default Mathematics build first');
 const port=await freePort();base='http://127.0.0.1:'+port;
 srv=spawn(process.execPath,['server/index.mjs'],{cwd:root,env:{...process.env,PSLE_ALL_SUBJECTS:'0',DATA_DIR:data,HOST:'127.0.0.1',PORT:String(port),LEARNER_NAME:'PSLE Test Learner',LEARNER_AGE:'11',LEARNER_GRADE:'Primary 5'},stdio:['ignore','ignore','pipe']});
 srv.stderr.on('data',b=>errors.push(String(b)));
 for(let i=0;i<100;i++){try{if((await fetch(base+'/healthz')).ok)return;}catch{}if(srv.exitCode!==null)break;await pause(100);}
 throw Error('Server failed to start: '+errors.join(''));
});
after(async()=>{if(srv&&srv.exitCode===null){const done=new Promise(r=>srv.once('exit',r));srv.kill();await Promise.race([done,pause(4000)]);}fs.rmSync(data,{recursive:true,force:true});});
test('serves actual student HTML, renderer, vendor and Mathematics taxonomy',async()=>{
 const html=await (await fetch(base+'/')).text();assert.match(html,/id="answer-numerator"/);assert.match(html,/id="answer-denominator"/);assert.match(html,/id="answer-whole"/);assert.match(html,/psle-math\.js/);
 for(const p of ['/app.js','/app.css','/psle-math.js','/vendor/ui.js']){const r=await fetch(base+p);assert.equal(r.status,200,p);assert.ok((await r.text()).length>0);}
 const tax=await json('/tax.json');assert.equal(tax.scope,'mathematics');assert.ok(tax.topics.length>100);assert.ok(tax.topics.every(t=>t.subject==='Mathematics'));const ids=new Set(tax.topics.map(t=>t.id));assert.ok(tax.deps.every(([a,b])=>ids.has(a)&&ids.has(b)));assert.equal(new Set(tax.topics.map(t=>t.domain)).size,12);
});
test('first question, exact equivalent fraction, bonus format retry and progress',async()=>{
 state=await json('/api/state');assert.match(state.item.q,/pizza/i);assert.equal(state.item.topic.subject,'Mathematics');assert.equal(state.item.answerInput.preferred,'fraction');assert.ok(!Object.hasOwn(state.item,'answer'));
 const wrong=await answer('5/8');assert.equal(wrong.correct,false);
 const right=await answer('6/16');assert.equal(right.correct,true);assert.ok(state.points>0);assert.equal(state.item.answerInput.preferred,'text');
 const nudge=await answer('3/8');assert.equal(nudge.formNudge,true);assert.equal(nudge.retry,true);
 const bonus=await answer('0.375');assert.equal(bonus.correct,true);
 assert.ok(fs.existsSync(path.join(data,'progress.json')));
});
test('map and parent report contain Mathematics only',async()=>{
 const tax=await json('/tax.json'),map=await json('/api/map');assert.equal(map.codes.length,tax.topics.length);assert.deepEqual(Object.keys(map.progress.by),['Mathematics']);
 const r=await fetch(base+'/parent');assert.equal(r.status,200);const html=await r.text();assert.match(html,/PSLE Test Learner/);
 const d=JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/)[1]);assert.deepEqual(d.subjects.map(s=>s.name),['Mathematics']);
 const market=await json('/api/market');assert.ok(market.path.offers.every(o=>o.subject==='Mathematics'));
});
test('non-Mathematics topic cannot be explored by API',async()=>{
 state=await json('/api/state');const all=JSON.parse(fs.readFileSync(path.join(root,'data/marble/topics.json'),'utf8')).topics;
 const id=all.find(t=>t.subject!=='Mathematics').id;
 const r=await fetch(base+'/api/explore',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({topicId:id,rev:state.rev})});assert.equal(r.status,400);assert.match((await r.json()).error,/unknown topic/);
});
