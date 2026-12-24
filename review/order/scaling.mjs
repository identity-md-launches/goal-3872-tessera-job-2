// Usage: node review/order/scaling.mjs CHECKOUT
// Count canonical sorting/key-building in memory, then time clean processes.
// Counts are source-level observations, NOT additional budget charges.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { spawnSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { id, sample } from './fixtures.mjs';

const checkout=resolve(process.argv[2]);
const clean=process.argv[3]==='clean';
const url=name=>pathToFileURL(resolve(checkout,`dist/contracts/canonical/${name}.js`)).href;
let stats;
globalThis.__orderSort={
  revision(){stats.revisionComparisons++;},
  visit(v){stats.contentNodes++;if(typeof v==='string')stats.contentStringUnits+=v.length;},
  key(s){stats.rootKeys++;stats.keyUnits+=s.length;return s;},
  keyCompare(a,b){
    stats.keyComparisons++;
    let i=0;while(i<a.length&&i<b.length&&a.charCodeAt(i)===b.charCodeAt(i))i++;
    stats.commonPrefixUnits+=i;
    return a<b?-1:a>b?1:0;
  },
  charge(steps){stats.steps+=steps;},
};
const hook=clean?null:registerHooks({load(moduleURL,context,next){
  const loaded=next(moduleURL,context);
  if(moduleURL!==url('record-set')&&moduleURL!==url('budget'))return loaded;
  let source=Buffer.from(loaded.source).toString();
  const replacements=moduleURL===url('budget')?
    [['spent += steps;','spent += steps; globalThis.__orderSort.charge(steps);']]:[
      ['function contentKey(value) {','function contentKey(value) { globalThis.__orderSort.visit(value);'],
      ['key = contentKey(records[index])','key = globalThis.__orderSort.key(contentKey(records[index]))'],
      ['compareText(records[left].revisionId, records[right].revisionId)','(globalThis.__orderSort.revision(), compareText(records[left].revisionId, records[right].revisionId))'],
      ['compareText(keyOf(left), keyOf(right))','globalThis.__orderSort.keyCompare(keyOf(left), keyOf(right))'],
    ];
  for(const [from,to] of replacements){assert.equal(source.split(from).length,2,from);source=source.replace(from,to);}
  return {...loaded,source};
}});
const {validateRecordSet,parseRecordSet}=await import(url('index'));
hook?.deregister();
function shuffled(items){
  let s=0x12345678;const result=items.slice();
  for(let i=result.length-1;i>0;i--){s^=s<<13;s^=s>>>17;s^=s<<5;const j=(s>>>0)%(i+1);[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
function* inputs(){
  for(const n of [1024,2048,4096,8192,16384,32768,65536]) {
    const records=shuffled(Array.from({length:n},(_,i)=>({...sampleBase,modelId:id('model',i+1),revisionId:id('revision',i+1)})));
    yield {name:'valid-unique-revisions',n,records};
  }
  for(const n of [16,32,64,128]) {
    const prefix='a'.repeat(262144);
    // Revisions and subjects are identical; the first differing text is at the
    // END of name, so cached content keys also have a long common prefix.
    const records=shuffled(Array.from({length:n},(_,i)=>({...sampleBase,name:prefix+String(i).padStart(8,'0')})));
    yield {name:'duplicate-revision-long-prefix',n,records};
  }
}
const sampleBase=sample('model');
const rows=[];
for(const {name,n,records} of inputs()){
  stats={revisionComparisons:0,contentNodes:0,contentStringUnits:0,rootKeys:0,keyUnits:0,keyComparisons:0,commonPrefixUnits:0,steps:0};
  const before=JSON.stringify(records),bytes=Buffer.byteLength(before);
  let result;
  const times=[];
  for(let run=0;run<(clean?4:1);run++){
    const start=performance.now();result=validateRecordSet(records,{workLimit:1});times.push(performance.now()-start);
  }
  assert.equal(JSON.stringify(records),before);
  const recordedStats={...stats};
  if(name==='valid-unique-revisions'){
    assert.equal(result.valid,true);assert.equal(result.value,records);assert.equal(parseRecordSet(records,{workLimit:1}),records);
    if(!clean){assert.equal(stats.rootKeys,0);assert.equal(stats.steps,0);}
  } else {
    assert.equal(result.valid,false);assert.equal(result.errors.length,2*(n-1));
    assert.ok(result.errors.every(e=>e.keyword==='duplicate-id'));
  }
  rows.push({name,n,bytes,valid:result.valid,issues:result.errors.length,...(clean?{samplesMs:times.slice(1),medianMs:times.slice(1).sort((a,b)=>a-b)[1]}:recordedStats)});
}
if(clean)console.log(JSON.stringify(rows));
else{
  const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),checkout,'clean'],{encoding:'utf8',maxBuffer:2e6});
  assert.equal(child.status,0,child.stderr);
  console.log(JSON.stringify({node:process.version,counted:rows,clean:JSON.parse(child.stdout),method:'Three timed samples after one warmup; workLimit=1; clean process has no hooks. Source counters observe revision comparisons, key calls and UTF-16 lengths. commonPrefixUnits is a structural proxy, not a CPU instruction count.'},null,2));
}
