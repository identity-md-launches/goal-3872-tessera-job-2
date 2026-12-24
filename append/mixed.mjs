
test("budget: lineage exhaustion rolls back a completed derivation cycle in a mixed set", () => {
  // Four derivation steps suffice for this genuine two-artifact cycle. Leave
  // ample room for traversal changes, but not the diamond explanation search.
  const workLimit = 1_000;
  const artifacts = structuredClone(derivationSet([
    [[[2, S1, "asserted"]]], [[[1, S1, "asserted"]]],
  ])).filter((record) => record.recordType === "artifact");
  // Both builders start revisions at 1. Keep artifact revisions disjoint from
  // claims, model records and the shared sources; these artifacts have no history.
  artifacts.forEach((record, index) => { record.revisionId = rev(700001 + index); });
  const set = structuredClone([...artifacts, ...diamondChain(6)]);
  const issueRevision = sources[0].revisionId;
  const missingRevision = rev(800001);
  set.find((record) => record.revisionId === issueRevision).previousRevisionId = missingRevision;
  assert.equal(new Set(set.map((record) => record.revisionId)).size, set.length);
  assert.equal(set.filter((record) => record.recordType === "source").length, 2);
  assert.equal(set.some((record) => record.revisionId === missingRevision), false);

  // A deterministic Fisher-Yates permutation moves records across kinds and
  // moves the intentional relationship error away from its original index.
  const shuffled = [...set];
  let state = 0x51a7;
  for (let index = shuffled.length - 1; index > 0; index--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const other = state % (index + 1);
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  assert.notEqual(shuffled.findIndex((record) => record.revisionId === issueRevision),
    set.findIndex((record) => record.revisionId === issueRevision));

  const revisionSorted = [...set].sort((left, right) => left.revisionId < right.revisionId ? -1 : 1);
  for (const records of [deepFreeze(set), deepFreeze(shuffled), deepFreeze(revisionSorted)]) {
    const issuePath = `/${records.findIndex((record) => record.revisionId === issueRevision)}/previousRevisionId`;
    const relationship = (result) => {
      assertIssue(result, issuePath, "dangling-reference");
      assert.equal(result.errors.filter(({ keyword }) => keyword === "dangling-reference").length, 1);
    };
    const codes = (result) => result.errors.map(({ keyword }) => keyword).sort();

    // Sufficient-budget control: only the intentional relationship error and
    // genuine cycle findings exist. In particular, schema validation succeeded
    // for every record and neither builder introduced a duplicate or bad pin.
    const sufficient = validateRecordSet(records, { workLimit: DEFAULT_WORK_LIMIT });
    assert.equal(sufficient.valid, false);
    relationship(sufficient);
    assert.deepEqual(codes(sufficient), ["dangling-reference", "derivation-cycle", "lineage-cycle", "lineage-cycle"]);

    // checkDerivation precedes checkLineage and sees the same artifact/source
    // projections here as in the full set. It finishes and reports its cycle
    // under the SAME limit, excluding exhaustion in derivation as the cause.
    const derivationOnly = records.filter((record) => ["artifact", "source"].includes(record.recordType));
    const derivationResult = validateRecordSet(derivationOnly, { workLimit });
    assert.equal(derivationResult.valid, false);
    assert.deepEqual(codes(derivationResult), ["dangling-reference", "derivation-cycle"]);
    assert.deepEqual(derivationResult, validateRecordSet(derivationOnly, { workLimit: DEFAULT_WORK_LIMIT }));

    // Lineage independently exceeds this limit. Extra grouping charges cannot
    // turn this control into a completed explanation.
    const lineageOnly = records.filter((record) => record.recordType !== "artifact");
    const lineageResult = validateRecordSet(lineageOnly, { workLimit });
    assert.equal(lineageResult.valid, false);
    assert.deepEqual(codes(lineageResult), ["dangling-reference", "validation-budget-exceeded"]);

    const result = validateRecordSet(records, { workLimit });
    assert.equal(result.valid, false);
    relationship(result);
    assert.deepEqual(codes(result), ["dangling-reference", "validation-budget-exceeded"]);
    assert.deepEqual(result.errors.filter(({ keyword }) => keyword === "validation-budget-exceeded")
      .map(({ path, keyword, params }) => ({ path, keyword, params })),
    [{ path: "", keyword: "validation-budget-exceeded", params: { limit: workLimit } }]);
    assert.deepEqual(result.errors.filter(({ keyword }) => keyword === "dangling-reference"),
      sufficient.errors.filter(({ keyword }) => keyword === "dangling-reference"));
  }
});
