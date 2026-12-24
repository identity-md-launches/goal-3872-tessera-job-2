// Independent, read-only reproduction against a built Tessera checkout.
// Usage: node review/findings/reproduce.mjs test/scratch/tessera
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(process.argv[2] ?? "");
const load = (path) => import(pathToFileURL(resolve(root, path)).href);
const fixture = (kind) => JSON.parse(readFileSync(resolve(root, `fixtures/canonical/${kind}/valid/minimal.json`), "utf8"));
const { validateRecordSet, parseRecordSet, DEFAULT_WORK_LIMIT, RecordValidationError } =
  await load("dist/contracts/canonical/index.js");
const { checkLineage } = await load("dist/contracts/canonical/lineage.js");
const { workBudget, BudgetExceeded } = await load("dist/contracts/canonical/budget.js");
const id = (kind, n) => `urn:tessera:${kind}:${String(n).padStart(8, "0")}-0000-4000-8000-${String(n).padStart(12, "0")}`;
const rev = (n) => id("revision", n);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const sourceId = id("source", 1);
const sources = [1, 2].map((n) => ({ ...fixture("source"), sourceId: id("source", n), revisionId: rev(900000 + n) }));
const model = (n) => ({ kind: "model", modelId: id("model", n) });
const codes = (result) => result.errors.map((e) => e.keyword).sort();
const budgetIssue = (result, limit) => {
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.filter((e) => e.keyword === "validation-budget-exceeded")
    .map(({ path, params }) => [path, params.limit]), [["", limit]]);
};

function lineageSet(assertions) {
  const claims = [];
  let max = 0;
  for (const [n, heads] of assertions.entries()) {
    function add([child, ...parents], prior) {
      max = Math.max(max, child, ...parents);
      claims.push({ schemaVersion: "1", recordType: "lineage-assertion",
        lineageAssertionId: id("lineage-assertion", n + 1), revisionId: rev(claims.length + 1),
        sourceId, status: "asserted", assertedAt: { sourceId, value: null, qualifier: "unknown" },
        relation: parents.length > 1 ? "merge-of" : "fork", child: model(child), parents: parents.map(model),
        ...(prior ? { previousRevisionId: prior } : {}) });
    }
    add(heads[0]);
    const first = rev(claims.length);
    if (heads.length > 1) for (const head of heads) add(head, first);
  }
  const models = range(max).map((n) => ({ ...fixture("model"), modelId: id("model", n + 1), revisionId: rev(100001 + n) }));
  return [...claims, ...models, ...sources];
}

function diamond(count) {
  const end = 3 * count + 1;
  return lineageSet([...range(count).flatMap((n) => {
    const top = 3 * n + 1;
    return [[[top, top + 1, top + 2]], [[top + 1, top + 3], [top + 2, top + 3]]];
  }), [[end, end + 1]], [[end + 1, 1]], [[end + 2, end + 3], [end + 3, end + 2]]]);
}

function groupCase() {
  const forks = 6;
  const outside = range(40).map((n) => 2 * forks + 3 + n);
  return lineageSet(range(forks).map((n) =>
    [[2 * n + 1, 2 * n + 2, ...outside], [2 * n + 4, 2 * n + 3, ...outside]]));
}

const groupInput = groupCase();
const charges = [];
let spent = 0;
const revisions = new Map(groupInput.map((record) => [record.revisionId, record]));
const directErrors = [];
checkLineage(groupInput, revisions, directErrors, (steps) => {
  const stack = new Error().stack;
  const grouping = stack.includes("cyclicGroups");
  const phase = !grouping || stack.includes("stronglyConnected") ? "other"
    : stack.includes("groupOf") ? "groupOf" : "grouping";
  charges.push({ phase, before: spent, steps });
  spent += steps;
});
assert.deepEqual(directErrors, []);
const other = charges.filter((charge) => charge.phase === "other").reduce((n, charge) => n + charge.steps, 0);
const lastGroupOf = charges.findLast((charge) => charge.phase === "groupOf");
assert.ok(lastGroupOf && other < lastGroupOf.before && lastGroupOf.steps === 1);
assert.ok(charges.some((charge) => charge.phase === "grouping" && charge.before > lastGroupOf.before));
assert.equal(validateRecordSet(groupInput, { workLimit: spent }).valid, true,
  JSON.stringify(validateRecordSet(groupInput, { workLimit: spent }).errors));
budgetIssue(validateRecordSet(groupInput, { workLimit: lastGroupOf.before }), lastGroupOf.before);
assert.throws(() => parseRecordSet(groupInput, { workLimit: lastGroupOf.before }), RecordValidationError);

const shortcut = JSON.parse(readFileSync(resolve(root, "test/support/canonical/shortcut95.json"), "utf8"));
const shortcutInput = lineageSet(shortcut);
assert.equal(shortcutInput.length, 95);
let crossingStack;
try {
  checkLineage(shortcutInput, new Map(shortcutInput.map((record) => [record.revisionId, record])),
    [], workBudget(DEFAULT_WORK_LIMIT));
  assert.fail("shortcut unexpectedly decided within default budget");
} catch (error) {
  assert.ok(error instanceof BudgetExceeded);
  crossingStack = error.stack;
  assert.match(crossingStack, /at cycleThrough \(/);
}
budgetIssue(validateRecordSet(shortcutInput), DEFAULT_WORK_LIMIT);

assert.equal(DEFAULT_WORK_LIMIT, 10_000_000);
const acceptedSet = lineageSet([]);
const optionResults = [[], [{}], [{ workLimit: undefined }]].map((args) => ({
  accepted: validateRecordSet(acceptedSet, ...args),
  exhausted: validateRecordSet(shortcutInput, ...args),
}));
assert.ok(optionResults.every(({ accepted, exhausted }) => accepted.valid &&
  codes(exhausted).join() === "validation-budget-exceeded"));
assert.deepEqual(optionResults.map(({ accepted, exhausted }) => [accepted.valid, codes(exhausted)]),
  Array(3).fill([true, ["validation-budget-exceeded"]]));
for (const args of [[], [{}], [{ workLimit: undefined }]]) {
  assert.equal(parseRecordSet(acceptedSet, ...args), acceptedSet);
  assert.throws(() => parseRecordSet(shortcutInput, ...args), RecordValidationError);
}

const artifacts = [1, 2].map((n) => ({ ...fixture("artifact"), artifactId: id("artifact", n),
  revisionId: rev(700000 + n), derivation: "derived",
  derivedFrom: [{ artifactId: id("artifact", n === 1 ? 2 : 1), sourceId, status: "asserted" }] }));
const mixed = structuredClone([...artifacts, ...diamond(6)]);
const source = mixed.find((record) => record.revisionId === rev(900001));
source.previousRevisionId = rev(800001);
const sufficient = validateRecordSet(mixed);
const tight = validateRecordSet(mixed, { workLimit: 1000 });
assert.deepEqual(codes(sufficient), ["dangling-reference", "derivation-cycle", "lineage-cycle", "lineage-cycle"]);
assert.deepEqual(codes(tight), ["dangling-reference", "validation-budget-exceeded"]);
assert.equal(tight.errors.find((e) => e.keyword === "dangling-reference").path,
  `/${mixed.indexOf(source)}/previousRevisionId`);
budgetIssue(tight, 1000);
const artifactOnly = validateRecordSet(mixed.filter((record) => record.recordType === "artifact" || record.recordType === "source"),
  { workLimit: 1000 });
assert.deepEqual(codes(artifactOnly), ["dangling-reference", "derivation-cycle"]);

const reverse = mixed.toReversed();
const reverseTight = validateRecordSet(reverse, { workLimit: 1000 });
assert.deepEqual(codes(reverseTight), codes(tight));
assert.equal(reverseTight.errors.find((e) => e.keyword === "dangling-reference").path,
  `/${reverse.indexOf(source)}/previousRevisionId`);
function logicalIssues(records, result) {
  return result.errors.map(({ keyword, path }) => {
    if (path === "") return [keyword, ""];
    const [, index, ...suffix] = path.split("/");
    return [keyword, `${records[Number(index)].revisionId}/${suffix.join("/")}`];
  }).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
}
const shuffled = [...mixed];
for (let i = shuffled.length - 1; i > 0; i--) {
  const j = (Math.imul(i, 73) + 95) % (i + 1);
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
}
for (const reordered of [reverse, shuffled]) {
  const decided = validateRecordSet(reordered);
  const limited = validateRecordSet(reordered, { workLimit: 1000 });
  assert.deepEqual(logicalIssues(reordered, decided), logicalIssues(mixed, sufficient));
  assert.deepEqual(logicalIssues(reordered, limited), logicalIssues(mixed, tight));
}

console.log(JSON.stringify({ records: { grouping: groupInput.length, shortcut: shortcutInput.length, mixed: mixed.length },
  grouping: { directTotal: spent, nonGrouping: other, groupOfCrossing: lastGroupOf.before + 1,
    limit: lastGroupOf.before, publicCodes: codes(validateRecordSet(groupInput, { workLimit: lastGroupOf.before })) },
  shortcut: { crossingFunction: "cycleThrough", publicCodes: codes(validateRecordSet(shortcutInput)) },
  mixed: { sufficientCodes: codes(sufficient), tightCodes: codes(tight), reverseTightCodes: codes(reverseTight) },
  options: { defaultLimit: DEFAULT_WORK_LIMIT, variants: optionResults.length } }, null, 2));
