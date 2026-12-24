// Independent order review. Node 24.21.0. No writes to the candidate checkout.
// Usage: node review/order/permutations.mjs CHECKOUT census|run [SHARD] [SHARDS]
// JSON on stdout; progress on stderr. Generate inputs with fixtures.mjs.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { readFileSync } from 'node:fs';
import { fixtures, pointerProbes, tieProbes, deepFreeze } from './fixtures.mjs';

const [checkout, mode = 'census', shardText = '0', shardsText = '1'] = process.argv.slice(2);
const shard = Number(shardText), shards = Number(shardsText);
const moduleURL = name => pathToFileURL(resolve(checkout, `dist/contracts/canonical/${name}.js`)).href;
let meter;
globalThis.__orderReviewBudget = {
  start(limit) { assert.equal(meter.starts++, 0); assert.equal(limit, meter.limit); },
  charge(spent, steps) { meter.calls++; meter.last = steps; meter.spent = spent; },
};
const hook = registerHooks({
  load(url, context, next) {
    const loaded = next(url, context);
    if (url !== moduleURL('budget')) return loaded;
    let source = Buffer.from(loaded.source).toString();
    for (const token of ['let spent = 0;', 'spent += steps;']) assert.equal(source.split(token).length, 2);
    source = source.replace('let spent = 0;', 'let spent = 0; globalThis.__orderReviewBudget.start(limit);')
      .replace('spent += steps;', 'spent += steps; globalThis.__orderReviewBudget.charge(spent, steps);');
    return {...loaded, source};
  },
});
const {validateRecordSet, parseRecordSet, RecordValidationError} = await import(moduleURL('index'));
hook.deregister();
const DEFAULT = 10_000_000;
function call(fn, records, limit) {
  meter = {starts:0, calls:0, spent:0, last:0, limit:limit ?? DEFAULT};
  let result, error;
  try { result = fn(records, limit === undefined ? undefined : {workLimit:limit}); }
  catch (caught) { error = caught; }
  assert.equal(meter.starts, 1);
  return {result, error, steps:meter.spent, calls:meter.calls, last:meter.last};
}
function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value !== null && typeof value === 'object') return `{${Object.keys(value).sort().map(k=>`${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
function rng(seed) {
  let s = seed >>> 0;
  return max => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) % max; };
}
export function permutation(size, seed) {
  const result = Array.from({length:size}, (_, i)=>i), pick=rng(seed);
  for (let i=size-1;i>0;i--) { const j=pick(i+1); [result[i],result[j]]=[result[j],result[i]]; }
  return result;
}
function referenceOrder(records) {
  return records.map((_,i)=>i).sort((i,j)=> {
    const a=records[i]?.revisionId, b=records[j]?.revisionId;
    const left=typeof a==='string'?a:'',right=typeof b==='string'?b:'';
    const ka=stable(records[i]),kb=stable(records[j]);
    return left<right?-1:left>right?1:ka<kb?-1:ka>kb?1:0;
  });
}
const representativeCache=new WeakMap();
function representatives(set) {
  let indexes=representativeCache.get(set);
  if(!indexes) {
    const keys=new Map();
    indexes=set.map((r,i)=>{const key=stable(r);if(!keys.has(key))keys.set(key,i);return keys.get(key);});
    representativeCache.set(set,indexes);
  }
  return indexes;
}
function normIssue(issue, order, set, identity=false) {
  function pointer(p) {
    if (p==='') return '';
    assert.match(p, /^\/\d+(?:\/|$)/);
    const m=p.match(/^\/(\d+)(.*)$/), at=Number(m[1]);
    assert.ok(Number.isInteger(at) && at>=0 && at<order.length, p);
    const originalIndex=order[at];
    // Equal JSON records are indistinguishable semantically. Keep an additional
    // identity-sensitive comparison to expose which duplicate object was named.
    const representative=identity?originalIndex:representatives(set)[originalIndex];
    return `/${representative}${m[2]}`;
  }
  return {...issue,path:pointer(issue.path),instancePath:pointer(issue.instancePath)};
}
let totalCalls=0, parseCalls=0, checkedPointers=0, pointerParams=0, callerChecks=0, mutationChecks=0;
function observe(set, order, limit, checkParse=true) {
  const records=deepFreeze(order.map(i=>set[i]));
  const before=JSON.stringify(records);
  const c=call(validateRecordSet,records,limit); totalCalls++;
  if (c.error) throw c.error;
  const result=c.result;
  if (result.valid) { assert.equal(result.value,records); callerChecks++; }
  assert.equal(result.errors.some(e=>e.keyword==='validation-budget-exceeded'), c.steps>(limit??DEFAULT));
  if(c.steps>(limit??DEFAULT))assert.equal(result.valid,false);
  for (const e of result.errors) {
    checkedPointers+=2;
    if (e.params?.pointer!==undefined) pointerParams++;
    // Full params and message are compared unchanged in normalized findings.
    assert.equal(typeof e.message,'string');
    const atPointer=p=>p.slice(1).split('/').reduce((value,key)=>value?.[key.replaceAll('~1','/').replaceAll('~0','~')],records);
    if(['duplicate-id','dangling-reference','wrong-kind','wrong-subject','lineage-cycle','derivation-cycle'].includes(e.keyword)) {
      assert.equal(atPointer(e.path),e.params.id,JSON.stringify(e));
    }
    if(e.keyword==='predecessor-cycle')assert.equal(records[Number(e.path.split('/')[1])].revisionId,e.params.id);
    if(e.params?.pointer!==undefined)assert.equal(atPointer(e.path),e.params.pointer);
  }
  if (checkParse) {
    const parsed=call(parseRecordSet,records,limit); parseCalls++;
    assert.equal(parsed.steps,c.steps); assert.equal(parsed.calls,c.calls);
    if (result.valid) { assert.equal(parsed.error,undefined); assert.equal(parsed.result,records); callerChecks++; }
    else {
      assert.ok(parsed.error instanceof RecordValidationError);
      assert.deepEqual(parsed.error.errors,result.errors);
      assert.equal(parsed.error.message,`RecordSet: ${result.errors.map(e=>`${e.path||'<root>'} [${e.keyword}] ${e.message}`).join('; ')}`);
    }
  }
  assert.equal(JSON.stringify(records),before); mutationChecks++;
  return {
    valid:result.valid,codes:result.errors.map(e=>e.keyword),steps:c.steps,charges:c.calls,
    issues:result.errors.map(e=>normIssue(e,order,set)).sort((a,b)=>stable(a)<stable(b)?-1:stable(a)>stable(b)?1:0),
    identityIssues:result.errors.map(e=>normIssue(e,order,set,true)).sort((a,b)=>stable(a)<stable(b)?-1:stable(a)>stable(b)?1:0),
  };
}
function difference(a,b) {
  const differing=[];
  for (const field of ['valid','codes','steps','charges','issues']) if(stable(a[field])!==stable(b[field])) differing.push(field);
  return differing;
}
const cases=[...fixtures(),...(process.env.ORDER_EXTRA_POINTERS?pointerProbes():[]),...(process.env.ORDER_TIE_PROBES?tieProbes():[])].filter(([name])=>!process.env.ORDER_CASE || new RegExp(process.env.ORDER_CASE).test(name));
const knownCosts=process.env.ORDER_COSTS?JSON.parse(readFileSync(process.env.ORDER_COSTS,'utf8')).rows:[];
const exactPermutations=Number(process.env.ORDER_EXACT_PERMUTATIONS??200);
const parsePermutations=Number(process.env.ORDER_PARSE_PERMUTATIONS??200);
if(mode==='inputs') {
  console.log(JSON.stringify(Object.fromEntries(cases.filter(([name])=>!name.startsWith('parity-'))),null,2));
} else if(mode==='census') {
  const rows=[];
  for(const [name,set] of cases) {
    const sorted=referenceOrder(set),start=performance.now();
    const baseline=observe(set,sorted,undefined);
    const row={name,records:set.length,steps:baseline.steps,valid:baseline.valid,codes:baseline.codes,ms:performance.now()-start};
    // Default exhaustion is recorded without claiming its crossing is exact cost.
    if(baseline.codes.includes('validation-budget-exceeded')) {
      const t=performance.now();
      const large=observe(set,sorted,1_000_000_000);
      row.larger={steps:large.steps,codes:large.codes,ms:performance.now()-t};
    }
    rows.push(row);
    if(!name.startsWith('parity-')) console.error(JSON.stringify(row));
  }
  console.log(JSON.stringify({node:process.version,rows,totalCalls,parseCalls,checkedPointers,pointerParams,callerChecks,mutationChecks},null,2));
} else if(mode==='regressions') {
  const rows=[];
  for(const [name,set] of cases) {
    for(const [order,indexes] of [['original',set.map((_,i)=>i)],['reverse',set.map((_,i)=>i).reverse()],['shuffle1',permutation(set.length,0x9e3779b9^1)]]) {
      const start=performance.now();
      const observed=observe(set,indexes,undefined,false);
      rows.push({name,order,records:set.length,valid:observed.valid,codes:observed.codes,steps:observed.steps,ms:performance.now()-start});
    }
  }
  console.log(JSON.stringify({node:process.version,rows,totalCalls,checkedPointers,pointerParams,callerChecks,mutationChecks},null,2));
} else if(mode==='paths') {
  const rows=[];
  for(const [name,set] of cases) {
    for(const [order,indexes] of [['original',set.map((_,i)=>i)],['reverse',set.map((_,i)=>i).reverse()],['shuffle1',permutation(set.length,0x9e3779b9^1)]]) {
      const observed=observe(set,indexes,undefined);
      rows.push({name,order,records:set.length,codes:observed.codes,steps:observed.steps});
    }
  }
  console.log(JSON.stringify({node:process.version,rows,totalCalls,parseCalls,checkedPointers,pointerParams,callerChecks,mutationChecks},null,2));
} else if(mode==='run') {
  const rows=[],differences=[],identityDifferences=[];
  for(let ci=0;ci<cases.length;ci++) {
    const [name,set]=cases[ci],sorted=referenceOrder(set),start=performance.now();
    const baseline=observe(set,sorted,undefined);
    let exact=baseline.steps;
    if(baseline.codes.includes('validation-budget-exceeded')) {
      const known=knownCosts.find(r=>r.name===name);
      const large=known?.larger ?? observe(set,sorted,1_000_000_000);
      if(large.codes.includes('validation-budget-exceeded'))exact=null;else exact=large.steps;
    }
    const expensive=exact===null||exact>DEFAULT;
    const limits=process.env.ORDER_EXACT_ONLY?
      (assert.ok(exact!==null&&exact>1),[exact-1,exact,exact+1]):
      [undefined,...[...new Set(exact===null?[9999999,10000000,10000001]:[Math.max(1,exact-1),Math.max(1,exact),Math.max(1,exact+1),...(expensive?[9999999,10000000,10000001]:[])])].filter(x=>x!==DEFAULT)];
    const references=limits.map(limit=>observe(set,sorted,limit));
    const diffStart=differences.length,idStart=identityDifferences.length;
    let randomComparisons=0;
    for(let seed=1;seed<=200;seed++) {
      if((seed-1)%shards!==shard)continue;
      const order=permutation(set.length,0x9e3779b9^seed);
      for(let li=0;li<limits.length;li++) {
        if(expensive&&limits[li]>10000001&&seed>exactPermutations)continue;
        const observed=observe(set,order,limits[li],li===0&&seed<=parsePermutations);
        randomComparisons++;
        const fields=difference(references[li],observed);
        if(fields.length)differences.push({name,seed,limit:limits[li]??'default',fields,
          expected:references[li],actual:observed});
        if(stable(references[li].identityIssues)!==stable(observed.identityIssues)) {
          identityDifferences.push({name,seed,limit:limits[li]??'default'});
        }
      }
    }
    const row={name,records:set.length,exact,limits:limits.map(x=>x??'default'),exactPermutations:expensive?exactPermutations:200,parsePermutations,randomComparisons,default:{valid:baseline.valid,codes:baseline.codes,steps:baseline.steps},permutations:Array.from({length:200},(_,i)=>i).filter(i=>i%shards===shard).length,differences:differences.length-diffStart,identityDifferences:identityDifferences.length-idStart,ms:performance.now()-start};
    rows.push(row);console.error(JSON.stringify(row));
    // Flush each completed case so interruption never loses finished evidence.
    console.log(JSON.stringify({kind:'case',row}));
  }
  console.log(JSON.stringify({kind:'summary',node:process.version,shard,shards,totalCalls,parseCalls,checkedPointers,pointerParams,callerChecks,mutationChecks,differences,identityDifferences,rows}));
} else throw Error('mode must be census, run, regressions, paths or inputs');
