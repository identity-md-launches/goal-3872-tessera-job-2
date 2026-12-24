
test("budget: grouping work alone exhausts the budget and never accepts", async () => {
  const { checkLineage } = await import("../dist/contracts/canonical/lineage.js");
  // Fork n has one head in pair n and one, reversed, in pair n + 1. All pairs but the first and last are
  // cyclic, and the forks join them into one group. Grouping drops the shared parents outside every cycle.
  const forks = 6;
  const outside = range(40).map((n) => 2 * forks + 3 + n);
  const set = lineageSet(range(forks).map((n) =>
    [[2 * n + 1, 2 * n + 2, ...outside], [2 * n + 4, 2 * n + 3, ...outside]]));

  // Attribute every charge to the function that makes it. Component search was already counted before grouping was.
  const revisions = new Map(set.map((record) => [record.revisionId, record]));
  const charges = [];
  function run(spend) {
    const errors = [];
    checkLineage(set, revisions, errors, (steps) => {
      const callers = [...new Error().stack.matchAll(/^\s+at (\w+)/gm)].map(([, name]) => name);
      const phase = callers.includes("stronglyConnected") || !callers.includes("cyclicGroups") ? "counted before"
        : callers.includes("groupOf") ? "groupOf" : "grouping";
      spend(steps, phase);
    });
    assert.deepEqual(errors, []);
  }
  let total = 0;
  run((steps, phase) => charges.push({ phase, before: total, after: total += steps }));
  const spentOn = (wanted) => charges.filter(({ phase }) => wanted(phase)).reduce((sum, { before, after }) => sum + after - before, 0);
  const other = spentOn((phase) => phase === "counted before");

  // The last groupOf step does not fit, although everything except grouping does.
  const stop = charges.findLastIndex(({ phase }) => phase === "groupOf");
  assert.notEqual(stop, -1, "groupOf must spend from the budget");
  const limit = charges[stop].before;
  assert.ok(other <= limit, `${other} other steps must fit in ${limit}`);
  assert.equal(charges[stop].after, limit + 1);
  // Grouping is not over, so neither the search nor an explanation has started.
  assert.ok(charges.slice(stop + 1).some(({ phase }) => phase === "grouping"));
  let spent = 0;
  assert.throws(() => run((steps, phase) => {
    spent += steps;
    if (spent > limit) throw new Error(`stopped in ${phase}`);
  }), /^Error: stopped in groupOf$/);
  // The same limit suffices if only the grouping charges are left out.
  spent = 0;
  run((steps, phase) => {
    if (phase === "counted before") spent += steps;
    assert.ok(spent <= limit);
  });
  assert.equal(spent, other);

  // The public check spends exactly the probed steps, so it stops at the same charge.
  assertValid(validateRecordSet(set));
  assertValid(validateRecordSet(set, { workLimit: total }));
  assertExceeded(validateRecordSet(set, { workLimit: total - 1 }), total - 1);
  assertExceeded(validateRecordSet(set, { workLimit: limit }), limit);
  assert.throws(() => parseRecordSet(set, { workLimit: limit }), (error) => {
    assert.ok(error instanceof RecordValidationError);
    assertExceeded({ valid: false, errors: error.errors }, limit);
    return true;
  });
});
