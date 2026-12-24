import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
const root=process.cwd();
const report={};
const all=[];
for (const label of ['r4','candidate']) {
  const checkout=resolve(root,'test/scratch/package',label);
  const source=readFileSync(resolve(checkout,'test/canonical-lineage-budget.test.mjs'),'utf8');
  const support=await import(pathToFileURL(resolve(root,'test/scratch/package/r4/test/support/canonical/index.mjs')));
  const inputs=[];
  const prefix=source.slice(0,source.indexOf('test("budget: the 95-record'))
    .replace(/^import .*;\n/gm,'');
  vm.runInNewContext(prefix,{
    ...support,
    createHash,
    assert:{equal(){},deepEqual(){}},
    test(name, fn) { if(name==='R3 parity: generated lineage and derivation sets') fn(); },
    validateRecordSet(set) { inputs.push(set);return {valid:true,errors:[]}; },
  });
  assert.equal(inputs.length,1200);
  const literals=[...source.matchAll(/"([a-f0-9]{16})"/g)].map(m=>m[1]);
  all.push(JSON.stringify(inputs));
  report[label]={pairs:inputs.length/2,inputsSha256:createHash('sha256').update(all.at(-1)).digest('hex'),goldenLiterals:literals};
}
assert.equal(all[0],all[1]);
assert.deepEqual(report.r4.goldenLiterals, report.candidate.goldenLiterals);
report.exactOrderedInputsEqual=true;
report.allNineGoldenLiteralsUnchanged=true;
writeFileSync(resolve(root,'review/package/test-source-audit.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
