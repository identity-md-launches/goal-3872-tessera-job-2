import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const root=process.cwd();
const { sample,id }=await import(pathToFileURL(resolve(root,'test/scratch/package/r4/test/support/canonical/index.mjs')));
const resolved=sample('model-version');
const second={...sample('model'),modelId:id('model',9),revisionId:id('revision',9)};
const fork={...resolved,revisionId:id('revision',10),previousRevisionId:resolved.revisionId,modelId:second.modelId};
const set=[resolved,fork,second,sample('model')];
const outcomes={input:set};
for(const label of ['r4','candidate']) {
  const {validateRecordSet}=await import(pathToFileURL(resolve(root,'test/scratch/package',label,'dist/contracts/canonical/index.js')));
  outcomes[label]={};
  for(const [order,input] of [['forward',set],['reverse',set.toReversed()]]) {
    const result=validateRecordSet(input);
    assert.equal(result.valid,false);
    const issues=result.errors.filter(e=>e.keyword==='ambiguous-model');
    const expected=order==='forward'?'/1/modelId':label==='r4'?'/3/modelId':'/2/modelId';
    assert.deepEqual(issues.map(e=>e.path),[expected]);
    outcomes[label][order]={issues,recordAtIssue:input[Number(expected.split('/')[1])]};
  }
}
writeFileSync(resolve(root,'review/package/conformance-path.json'),JSON.stringify(outcomes,null,2)+'\n');
console.log('PASS: R4 forward /1, reverse /3; R5 forward /1, reverse /2. Same ambiguous-model code.');
