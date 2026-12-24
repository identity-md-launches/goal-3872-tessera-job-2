// Exact minimal reproduction of finding 1. No fixtures or test helpers required.
// Usage: node review/order/repro-1.mjs CHECKOUT [--fixed]
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const {validateRecordSet,parseRecordSet,RecordValidationError}=await import(pathToFileURL(resolve(process.argv[2],'dist/contracts/canonical/index.js')));
const a={schemaVersion:'1',recordType:'model',modelId:'urn:tessera:model:00000001-0000-4000-8000-000000000001',revisionId:'urn:tessera:revision:00000001-0000-4000-8000-000000000001',name:42};
const b={schemaVersion:'1',recordType:'model',modelId:'urn:tessera:model:00000002-0000-4000-8000-000000000002',revisionId:'urn:tessera:revision:00000002-0000-4000-8000-000000000002'};
const rows=[];
for(const records of [[a,b],[b,a]]){
  for(const options of [undefined,{workLimit:1}]){
    const result=validateRecordSet(records,options);
    assert.equal(result.valid,false);
    assert.throws(()=>parseRecordSet(records,options),e=>e instanceof RecordValidationError&&JSON.stringify(e.errors)===JSON.stringify(result.errors));
    rows.push({order:records[0]===a?'AB':'BA',limit:options?.workLimit??'default',codes:result.errors.map(e=>e.keyword),errors:result.errors});
  }
}
if(process.argv.includes('--fixed'))assert.deepEqual(rows.map(r=>r.codes),Array(4).fill(['required','type']));
else assert.deepEqual(rows.map(r=>r.codes),[['type','required'],['type','required'],['required','type'],['required','type']]);
console.log(JSON.stringify({input:[a,b],rows},null,2));
