// Usage: node review/order/summarize.mjs SCRATCH [--partial]
// Preserve only measured results; never include installation/check logs with
// machine-specific paths in the deliverable.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
const scratch=resolve(process.argv[2]);
const partial=process.argv.includes('--partial');
const read=name=>JSON.parse(readFileSync(resolve(scratch,name),'utf8'));
const lines=name=>readFileSync(resolve(scratch,name),'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const last=name=>{const rows=lines(name);assert.equal(rows.at(-1).kind,'summary',name);return rows.at(-1);};
const write=(name,value)=>writeFileSync(new URL(name,import.meta.url),JSON.stringify(value,null,2)+'\n');
const craft=last('crafted.jsonl'),fix=last('fix-crafted.jsonl'),fast=last('fast.jsonl');
const ties=last('ties.jsonl'),tiesFix1=last('ties-fix1.jsonl');
const optionalLast=name=>existsSync(resolve(scratch,name))&&lines(name).at(-1)?.kind==='summary'?last(name):null;
const tiesFix2=optionalLast('ties-fix2.jsonl'),tiesCombined=optionalLast('ties-combined.jsonl');
const combinedCrafted=optionalLast('combined-crafted.jsonl');
if(!partial){assert.ok(tiesFix2);assert.ok(tiesCombined);}
if(tiesFix2)assert.equal(tiesFix2.differences.length,0);
if(tiesCombined)assert.equal(tiesCombined.differences.length,0);
if(combinedCrafted)assert.equal(combinedCrafted.differences.length,0);
if(!partial)assert.ok(combinedCrafted);
const compactProbe=probe=>{
  if(!probe)return null;
  const {differences,identityDifferences,...data}=probe;
  return {...data,differenceCount:differences.length,identityDifferenceCount:identityDifferences.length};
};
write('tie-results.json',{candidate:compactProbe(ties),fix1:compactProbe(tiesFix1),fix2:compactProbe(tiesFix2),combined:compactProbe(tiesCombined)});
const parity=fast.rows.filter(r=>r.name.startsWith('parity-'));
assert.equal(parity.length,1200);
assert.equal(fast.differences.filter(d=>d.name.startsWith('parity-')).length,0);
assert.equal(fix.differences.length,0);
assert.ok(craft.differences.every(d=>d.fields.length===1&&d.fields[0]==='codes'));
assert.ok(ties.differences.every(d=>d.fields.length===1&&d.fields[0]==='codes'));
const differences=[...craft.differences.map(d=>({...d,finding:'O1'})),...ties.differences.map(d=>({...d,finding:'O2'}))]
  .map(({finding,name,seed,limit,fields,expected,actual})=>({finding,name,seed,limit,fields,expectedCodes:expected.codes,actualCodes:actual.codes}));
write('differences.json',{
  reference:'referenceOrder(set) in permutations.mjs; indexes from fixtures.mjs',
  actual:'permutation(set.length, 0x9e3779b9 ^ seed); same function in permutations.mjs',
  meaning:'Every differing sorted/random pair at every tested limit in the crafted and equal-content source-order sweeps. Full normalized issue multisets, verdicts and steps were equal in these pairs; only the unsorted sequence of keywords differed.',
  pairs:differences,
});
write('identity-ties.json',{
  meaning:'Original occurrence labels selected for issues differ among identical-content duplicates. These are not code/verdict/step or JSON-content attribution differences. A repeated reference to the same object also has two occurrence labels.',
  pairs:craft.identityDifferences,
  sourceOrderPairs:ties.identityDifferences,
});
const firstNine=[];
for(let shard=0;shard<6;shard++){
  const rows=lines(`all-${shard}.jsonl`).filter(r=>r.kind==='case').map(r=>r.row);
  for(let n=1;n<=9;n++) {
    const row=rows.find(r=>r.name===`diamond-${n}`);assert.ok(row,`missing diamond ${n} shard ${shard}`);
    firstNine.push({...row,shard});
  }
}
const diamondRows=[];
for(let n=1;n<=9;n++){
  const rows=firstNine.filter(r=>r.name===`diamond-${n}`);
  assert.equal(rows.reduce((s,r)=>s+r.permutations,0),200);
  assert.equal(rows.reduce((s,r)=>s+r.differences,0),0);
  diamondRows.push({...rows[0],shard:undefined,permutations:200,ms:undefined,method:'six completed shards; interrupted after these nine fixtures; later partial work excluded'});
}
const boundedFile=resolve(scratch,'bounded.jsonl');
const boundedLines=existsSync(boundedFile)?lines('bounded.jsonl'):[];
let boundedSummary=boundedLines.findLast(r=>r.kind==='summary');
// Additional runs can finish the remaining cases after a deliberate interruption.
const continuedFile=resolve(scratch,'continued.jsonl');
const continuedLines=existsSync(continuedFile)?lines('continued.jsonl'):[];
const continuedSummary=continuedLines.findLast(r=>r.kind==='summary');
const boundedRows=[...boundedLines,...continuedLines].filter(r=>r.kind==='case').map(r=>r.row);
if(!partial){assert.ok(boundedSummary||continuedSummary,'bounded sweep not completed');assert.equal(boundedRows.length,23);}
const allRows=[...diamondRows,...boundedRows,...parity,...craft.rows];
assert.equal(new Set(allRows.map(r=>r.name)).size,allRows.length);
if(!partial)assert.equal(allRows.length,1249);
write('permutation-cases.json',{
  commit:'0bc39f0d18465e90c2739d388eb79d81f211bcc0',tree:'4d1f89be535e9a598dfa95fe35405c99b060f444',node:'v24.21.0',
  complete:!partial,
  rows:allRows,
});
write('measurements.json',{
  census:read('census.json'),scaling:read('scaling.json'),
  regressions:{r4:read('regressions-r4.json'),f1:read('regressions-f1.json'),r5:read('regressions-r5.json')},
});
const paths=read('path-sanity.json');
const pointerProbes=last('pointers.jsonl');
assert.equal(pointerProbes.differences.length,0);
write('pointer-probe-results.json',pointerProbes);
const exact10=existsSync(resolve(scratch,'exact10.jsonl'))&&lines('exact10.jsonl').at(-1)?.kind==='summary'?last('exact10.jsonl'):null;
if(!partial)assert.ok(exact10,'diamond-10 exact expansion not completed');
if(exact10){assert.equal(exact10.differences.length,0);write('exact10-results.json',exact10);}
const stats=s=>Object.fromEntries(['totalCalls','parseCalls','checkedPointers','pointerParams','callerChecks','mutationChecks'].map(k=>[k,s[k]]));
const comparisons=r=>r.randomComparisons??r.limits.reduce((sum,limit)=>sum+
  ((r.exact===null||r.exact>10000000)&&typeof limit==='number'&&limit>10000001?
    (r.exactPermutations??200):r.permutations),0);
const countRows=rows=>({fixtures:rows.length,draws:rows.reduce((s,r)=>s+r.permutations,0),comparisons:rows.reduce((s,r)=>s+comparisons(r),0),differences:rows.reduce((s,r)=>s+r.differences,0)});
const strictSummary=name=>{
  const log=readFileSync(resolve(scratch,name),'utf8');
  const match=log.match(/\[check\] OK: (\d+) tests passed \((\d+) pass, (\d+) skipped, (\d+) todo\) in (\d+) suite\(s\)/);
  assert.ok(match,name);
  return {tests:Number(match[1]),passed:Number(match[2]),skipped:Number(match[3]),todo:Number(match[4]),suites:Number(match[5]),durationMs:Number(log.match(/duration_ms ([\d.]+)/)?.[1])};
};
const summary={
  reviewedCommit:'0bc39f0d18465e90c2739d388eb79d81f211bcc0',reviewedTree:'4d1f89be535e9a598dfa95fe35405c99b060f444',parent:'727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f',
  strict:strictSummary('strict-check.log'),fixStrict:strictSummary('fix-check.log'),
  fix2Strict:(!partial||tiesFix2)?strictSummary('fix2-check.log'):null,
  combinedStrict:(!partial||tiesCombined)?strictSummary('combined-check.log'):null,
  parity:countRows(parity),crafted:{...countRows(craft.rows),...stats(craft),identityDifferences:craft.identityDifferences.length},
  fixCrafted:{...countRows(fix.rows),...stats(fix),identityDifferences:fix.identityDifferences.length},
  ties:{...countRows(ties.rows),...stats(ties)},
  tiesFix1:{...countRows(tiesFix1.rows),...stats(tiesFix1)},
  tiesFix2:tiesFix2?{...countRows(tiesFix2.rows),...stats(tiesFix2)}:null,
  tiesCombined:tiesCombined?{...countRows(tiesCombined.rows),...stats(tiesCombined)}:null,
  combinedCrafted:combinedCrafted?{...countRows(combinedCrafted.rows),...stats(combinedCrafted)}:null,
  firstNine:countRows(diamondRows),bounded:{...countRows(boundedRows),complete:Boolean(boundedSummary||continuedSummary)},
  pathSanity:{fixtures:paths.rows.length/3,...stats(paths)},
  pointerProbes:{...countRows(pointerProbes.rows),...stats(pointerProbes)},
  exact10:exact10?{...countRows(exact10.rows),...stats(exact10)}:null,
  complete:!partial,fixtures:allRows.length,
  differences:differences.length,
  differenceKinds:Object.fromEntries([...new Set(differences.map(d=>d.name))].map(name=>[name,differences.filter(d=>d.name===name).length])),
};
write('checks.json',summary);
console.log(JSON.stringify(summary,null,2));
