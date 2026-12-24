import assert from "node:assert/strict";
import { id,sample,readJson,deepFreeze } from "../../test/scratch/r4/test/support/canonical/index.mjs";
const endpoint=n=>({kind:"model-version",modelVersionId:id("model-version",n)});
const claim=readJson("fixtures/canonical/lineage-assertion/valid/fork.json");
const cycle=deepFreeze([
  ...[1,2].map(n=>({...claim,revisionId:id("revision",n+20),lineageAssertionId:id("lineage-assertion",n),
    child:endpoint(n),parents:[endpoint(3-n)]})),
  ...[1,2].map(n=>({...sample("model-version"),modelVersionId:endpoint(n).modelVersionId,
    revisionId:id("revision",n+30),modelId:"unresolved"})),
  {...sample("source"),sourceId:claim.sourceId}
]);
const mixed=deepFreeze([...cycle,...readJson("fixtures/canonical/sets/invalid/predecessor-cycle.json"),
  {...sample("model"),revisionId:id("revision",70),previousRevisionId:id("revision",71)}]);
for (const version of ["r4","r5"]) {
  const api=await import(`../../test/scratch/${version}/dist/contracts/canonical/index.js`);
  for (const records of [cycle,cycle.toReversed(),mixed,mixed.toReversed()]) {
    const limited=records.length>5;
    const options=limited?{workLimit:1}:{};
    const {errors}=api.validateRecordSet(records,options);
    assert.throws(()=>api.parseRecordSet(records,options),error=>{
      assert(error instanceof api.RecordValidationError);
      assert.deepEqual(error.errors,errors);
      return true;
    });
    for(const issue of errors) {
      assert.equal(issue.path,issue.instancePath);
      if(!issue.path) continue;
      const record=records[Number(issue.path.split("/")[1])];
      if(issue.keyword==="lineage-cycle") assert.equal(issue.params.id,record.parents[0].modelVersionId);
      else assert(record.previousRevisionId);
    }
    if(limited) assert.deepEqual(errors.map(e=>e.keyword),["dangling-reference","validation-budget-exceeded",...Array(3).fill("predecessor-cycle")]);
    else assert.equal(errors[0].keyword,"lineage-cycle");
    console.log(version,errors.map(e=>e.keyword+e.path).join(" "),limited?"":errors[0].params.id);
  }
}
