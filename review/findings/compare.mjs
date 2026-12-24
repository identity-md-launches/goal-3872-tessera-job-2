// Compare independently produced probe JSON. The F1 and order builds each
// contain exactly one candidate source file over R4; their outputs are scratch.
// Usage: node review/findings/compare.mjs R4.json F1-count.json Order-count.json R5.json
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const [r4, f1, order, r5] = process.argv.slice(2).map((path) => {
  const parsed = JSON.parse(readFileSync(path, "utf8"));
  return Array.isArray(parsed) ? parsed : parsed.rows;
});
assert.ok([r4, f1, order, r5].every((rows) => rows.length === 152));
const metadata = ["fixture", "parameters", "order", "inputSha256", "sets", "records", "limit", "useDefault"];
for (let i = 0; i < r4.length; i++) {
  for (const rows of [f1, order, r5]) {
    for (const key of metadata) assert.deepEqual(rows[i][key], r4[i][key], `row ${i} ${key}`);
  }
}
const steps = (row) => row.stepsToDecision ?? row.decidedStepsSum ?? row.crossing?.requested;
const chargeSignature = (row) => JSON.stringify([row.stepsToDecision, row.crossing, row.decidedStepsSum,
  row.crossings, row.orderedChargesSha256]);
let r4OrderDifferences = 0;
let r5OrderDifferences = 0;
let r5VerdictDifferences = 0;
let additionalExhaustions = 0;
let changedValidity = 0;
let originalDefaultResultMatches = 0;
const defaults = [];
for (let i = 0; i < r4.length; i++) {
  const before = r4[i], after = r5[i];
  if (before.order !== "original") continue;
  const shuffledIndex = r4.findIndex((row) => row.order === "shuffle" && row.fixture === before.fixture &&
    JSON.stringify(row.parameters) === JSON.stringify(before.parameters) && row.limit === before.limit &&
    row.useDefault === before.useDefault);
  assert.ok(shuffledIndex >= 0);
  const beforeShuffled = r4[shuffledIndex], afterShuffled = r5[shuffledIndex];
  assert.equal(afterShuffled.order, "shuffle");
  if (chargeSignature(before) !== chargeSignature(beforeShuffled)) r4OrderDifferences++;
  if (chargeSignature(after) !== chargeSignature(afterShuffled)) r5OrderDifferences++;
  if (after.verdictCodesSha256 !== afterShuffled.verdictCodesSha256) r5VerdictDifferences++;
  if (before.useDefault) {
    defaults.push(i);
    if (before.resultSha256 === after.resultSha256) originalDefaultResultMatches++;
  }
}
for (let i = 0; i < r4.length; i++) {
  const before = r4[i], after = r5[i];
  const hadBudget = "validation-budget-exceeded" in before.issueCodes;
  const hasBudget = "validation-budget-exceeded" in after.issueCodes;
  if (!hadBudget && hasBudget) additionalExhaustions++;
  if (before.valid !== after.valid) changedValidity++;
}
assert.equal(r5OrderDifferences, 0);
assert.equal(r5VerdictDifferences, 0);
const desired = [
  ["diamondChain", { count: 1 }], ["diamondChain", { count: 9 }],
  ["diamondChain", { count: 12 }], ["interlocked", { holes: 6, pigeons: 7 }],
  ["interlocked", { holes: 8, pigeons: 8 }], ["unrelated", { count: 256 }],
  ["boundary", { name: "accepted" }], ["parity", { kind: "lineage", seed: 1 }],
  ["parity", { kind: "derivation", seed: 1 }],
];
const selected = [];
for (const [fixture, parameters] of desired) {
  for (const ordering of ["original", "shuffle"]) {
    const i = r4.findIndex((row) => row.useDefault && row.fixture === fixture &&
      JSON.stringify(row.parameters) === JSON.stringify(parameters) && row.order === ordering);
    assert.ok(i >= 0);
    selected.push({ fixture, parameters, ordering,
      steps: [r4, f1, order, r5].map((rows) => steps(rows[i])),
      crossings: [r4, f1, order, r5].map((rows) => rows[i].crossing?.requested ?? null),
      medianMs: [r4[i].medianMs, r5[i].medianMs],
      issueCodes: [r4[i].issueCodes, r5[i].issueCodes] });
  }
}
console.log(JSON.stringify({ rows: r4.length, defaultPairs: defaults.length,
  r4OrderDifferences, r5OrderDifferences, r5VerdictDifferences,
  originalDefaultResultMatches, additionalExhaustions, changedValidity,
  sumRowMedianMs: [r4, r5].map((rows) => rows.reduce((sum, row) => sum + row.medianMs, 0)),
  selected }, null, 2));
