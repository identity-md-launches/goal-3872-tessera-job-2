
test("budget: omitted options, {} and { workLimit: undefined } select the same default", () => {
  assert.equal(DEFAULT_WORK_LIMIT, 10_000_000);
  const accepted = unrelated(1);
  const exhausted = diamondChain(12);
  for (const args of [[], [{}], [{ workLimit: undefined }]]) {
    const result = validateRecordSet(accepted, ...args);
    assertValid(result);
    assert.equal(result.value, accepted);
    assert.equal(parseRecordSet(accepted, ...args), accepted);

    const rejected = validateRecordSet(exhausted, ...args);
    assertExceeded(rejected, DEFAULT_WORK_LIMIT);
    assert.throws(() => parseRecordSet(exhausted, ...args), (error) => {
      assert.ok(error instanceof RecordValidationError);
      assert.deepEqual(error.errors, rejected.errors);
      return true;
    });
  }
});
