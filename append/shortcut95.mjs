
test("budget: shortcut95 exhausts the default during cycle explanation", async () => {
  const { default: assertions } = await import("./support/canonical/shortcut95.json", { with: { type: "json" } });
  const { checkLineage } = await import("../dist/contracts/canonical/lineage.js");
  const { BudgetExceeded, workBudget } = await import("../dist/contracts/canonical/budget.js");

  // Reconstruction from diamondChain(12). The fixed 1 -> 37 -> 1 shortcut
  // refutes every reading without choosing sides in all twelve diamonds.
  // Explaining 38 -> 1 is different. Every return must use both 39 -> 40
  // and 40 -> 38 of one fork, so even the long diamond routes fail.
  const set = lineageSet(assertions);
  assert.equal(set.length, 95);
  assert.equal(DEFAULT_WORK_LIMIT, 10_000_000);
  const canonical = set.toSorted((a, b) => a.revisionId.localeCompare(b.revisionId));
  assert.deepEqual(set, canonical);

  // No artifacts consume steps before lineage. Inspect the actual crossing
  // before public validation catches it and discards partial cycle reports.
  const revisions = new Map(canonical.map((record) => [record.revisionId, record]));
  assert.throws(() => checkLineage(canonical, revisions, [], workBudget(DEFAULT_WORK_LIMIT)), (error) => {
    assert.ok(error instanceof BudgetExceeded);
    assert.match(error.stack, /\bat cycleThrough \(/);
    return true;
  });
  assertExceeded(validateRecordSet(canonical), DEFAULT_WORK_LIMIT);
  assertExceeded(validateRecordSet(set.toReversed()), DEFAULT_WORK_LIMIT);
});
