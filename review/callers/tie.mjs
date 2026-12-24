import assert from "node:assert/strict";
import { id, sample, readJson } from "../../test/scratch/r4/test/support/canonical/index.mjs";

const change = readJson("fixtures/canonical/change/valid/correction.json");
change.assertedAt.sourceId = id("source", 2);
change.scope = "whole-record";
change.targetRevisionId = sample("model").revisionId;
delete change.evidenceRevisionIds;
const twin = Object.fromEntries(Object.entries(change).reverse());
const artifact = { ...sample("artifact"), artifactId: change.sourceId };
const permutations = (items) => items.length ? items.flatMap((item, i) =>
  permutations(items.toSpliced(i, 1)).map(rest => [item, ...rest])) : [[]];

for (const version of process.argv.slice(2)) {
  const api = await import(`../../test/scratch/${version}/dist/contracts/canonical/index.js`);
  const sets = permutations([change, twin, artifact, sample("model")]);
  const counts = {};
  for (const records of sets) {
    assert(records.every(record => api.validateCanonicalRecord(record).valid));
    const result = api.validateRecordSet(records);
    assert(!result.valid);
    assert.throws(() => api.parseRecordSet(records), error => {
      assert(error instanceof api.RecordValidationError);
      assert.deepEqual(error.errors, result.errors);
      return true;
    });
    const codes = result.errors.map(issue => issue.keyword).join(" ");
    counts[codes] = (counts[codes] ?? 0) + 1;
  }
  console.log(version, counts);
  assert.equal(Object.keys(counts).length, version === "fixed" ? 1 : 2);
}
