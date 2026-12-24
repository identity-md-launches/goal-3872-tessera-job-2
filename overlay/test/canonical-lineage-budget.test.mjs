import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { DEFAULT_WORK_LIMIT, RecordValidationError, parseRecordSet, validateRecordSet } from "../dist/contracts/canonical/index.js";
import { assertIssue, assertValid, deepFreeze, id, sample } from "./support/canonical/index.mjs";

const S1 = id("source", 1);
const S2 = id("source", 2);
const rev = (n) => id("revision", n);
const range = (count) => Array.from({ length: count }, (_, n) => n);
const sources = [S1, S2].map((sourceId, n) => ({ ...sample("source"), sourceId, revisionId: rev(900001 + n) }));
const model = (n) => ({ kind: "model", modelId: id("model", n) });

/** Build model claims from [only head] or [first head, ...], each [child, ...parents]. Several heads follow one root. */
function lineageSet(assertions) {
  const claims = [];
  let last = 0;
  assertions.forEach((heads, n) => {
    const add = ([child, ...parents], fields = {}) => {
      last = Math.max(last, child, ...parents);
      claims.push({
        schemaVersion: "1", recordType: "lineage-assertion", lineageAssertionId: id("lineage-assertion", n + 1),
        revisionId: rev(claims.length + 1), sourceId: S1, status: "asserted",
        assertedAt: { sourceId: S1, value: null, qualifier: "unknown" }, relation: parents.length > 1 ? "merge-of" : "fork",
        child: model(child), parents: parents.map(model), ...fields,
      });
    };
    add(heads[0]);
    const root = rev(claims.length);
    if (heads.length > 1) for (const head of heads) add(head, { previousRevisionId: root });
  });
  const subjects = range(last).map((n) => ({ ...sample("model"), modelId: id("model", n + 1), revisionId: rev(100001 + n) }));
  return deepFreeze([...claims, ...subjects, ...sources]);
}

/** Build artifacts from lists of heads, each a list of [parent, sourceId, status]. */
function derivationSet(artifacts) {
  const records = [];
  artifacts.forEach((heads, n) => {
    const add = (edges, fields = {}) => records.push({
      ...sample("artifact"), artifactId: id("artifact", n + 1), revisionId: rev(records.length + 1), memberships: [],
      derivation: edges.length ? "derived" : "original",
      derivedFrom: edges.map(([parent, sourceId, status]) => ({ artifactId: id("artifact", parent), sourceId, status })), ...fields,
    });
    add(heads[0]);
    const root = rev(records.length);
    if (heads.length > 1) for (const head of heads) add(head, { previousRevisionId: root });
  });
  return deepFreeze([...records, ...sources]);
}

/**
 * A chain of diamonds, closed by the two edges end > x > 1. Each diamond is a
 * merge and one fork (left > next | right > next), so every path through the
 * chain makes another combination of choices. A separate fork reads acyclically.
 */
function diamondChain(count) {
  const end = 3 * count + 1;
  return lineageSet([
    ...range(count).flatMap((n) => {
      const top = 3 * n + 1;
      return [[[top, top + 1, top + 2]], [[top + 1, top + 3], [top + 2, top + 3]]];
    }),
    [[end, end + 1]], [[end + 1, 1]], [[end + 2, end + 3], [end + 3, end + 2]],
  ]);
}

/**
 * One fork per pigeon, one changing-child head per hole. Two pigeons in one
 * hole close a cycle, so with one more pigeon than holes no reading exists,
 * and every fork interlocks with every other.
 */
function interlocked(holes, pigeons = holes + 1) {
  const at = (pigeon, hole) => pigeon * holes + hole + 1;
  return lineageSet(range(pigeons).map((pigeon) => range(holes).map((hole) =>
    [at(pigeon, hole), ...range(pigeons).filter((other) => other !== pigeon).map((other) => at(other, hole))])));
}

/** Forks (a > b | b > a), each on its own cycle of the union graph. */
const unrelated = (count) => lineageSet(range(count).map((n) => [[2 * n + 1, 2 * n + 2], [2 * n + 2, 2 * n + 1]]));

const digest = (results) => createHash("sha256").update(JSON.stringify(results)).digest("hex").slice(0, 16);

function assertExceeded(result, limit) {
  assert.deepEqual([result.valid, result.errors.map(({ path, keyword, params }) => ({ path, keyword, params }))],
    [false, [{ path: "", keyword: "validation-budget-exceeded", params: { limit } }]]);
}

// The expectations of the tests named "R3 parity" were recorded from the
// untouched R3 build (6c15f1d). They cover every field of every issue.
test("R3 parity: the diamond chain within budget", () => {
  // Whatever the length, both alternatives of the first fork are named. Every other cycle shares one of them.
  for (const count of [1, 2, 4, 6, 8]) {
    const result = validateRecordSet(diamondChain(count));
    assert.deepEqual(result.errors.map(({ path, keyword }) => `${keyword} ${path}`),
      ["lineage-cycle /2/parents/0/modelId", "lineage-cycle /3/parents/0/modelId"]);
    assert.equal(digest(result), "c9281b79044ce9cb");
  }
});

test("R3 parity: increasing interlocked forks within budget", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((holes) => digest(validateRecordSet(interlocked(holes)))), [
    "adb05e0c93c0078d", "709c457914d081f4", "4ee96d85eda642a6", "5885367ec6249096", "bea3c5e3d1b7040a", "5b18b78c673f4d94",
  ]);
  for (const holes of [2, 4, 6]) assertValid(validateRecordSet(interlocked(holes, holes)));
});

test("R3 parity: 256 unrelated forks", () => {
  assertValid(validateRecordSet(unrelated(256)));
});

function seededPick(state) {
  return (count) => {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9 >>> 0;
    return (state >>> 8) % count;
  };
}

// Replay the same pairs for the digest and permutation checks without sharing PRNG state.
function* parityPairs() {
  const pick = seededPick(1);
  const others = (self, count, most) => range(count).map((n) => n + 1).filter((n) => n !== self && pick(count) < most);
  for (let run = 0; run < 600; run++) {
    const nodes = 3 + pick(5);
    const lineage = lineageSet(range(2 + pick(6)).map(() => range(1 + pick(3)).map(() => {
      const child = 1 + pick(nodes);
      const parents = others(child, nodes, 1);
      return [child, ...(parents.length ? parents : [child % nodes + 1])];
    })));
    const derivation = derivationSet(range(nodes).map((n) => range(1 + pick(3)).map(() =>
      others(n + 1, nodes, 2).map((parent) => [parent, pick(4) ? S1 : S2, pick(8) ? "asserted" : "disputed"]))));
    yield { run, lineage, derivation };
  }
}

test("R3 parity: generated lineage and derivation sets", () => {
  const results = { lineage: [], derivation: [] };
  for (const { lineage, derivation } of parityPairs()) {
    results.lineage.push(validateRecordSet(lineage));
    results.derivation.push(validateRecordSet(derivation));
  }
  const summary = (list) => ({ accepted: list.filter(({ valid }) => valid).length,
    issues: list.flatMap(({ errors }) => errors).length, digest: digest(list.map(({ valid, errors }) => ({ valid, errors }))) });
  assert.deepEqual({ lineage: summary(results.lineage), derivation: summary(results.derivation) }, {
    lineage: { accepted: 319, issues: 882, digest: "a7b54944c10ad2f3" },
    derivation: { accepted: 189, issues: 1039, digest: "f77338de61912129" },
  });
});

test("budget: the 95-record diamond chain is undecided by default, not cyclic", () => {
  const set = diamondChain(12);
  assert.equal(set.length, 95);
  const result = validateRecordSet(set);
  assertExceeded(result, DEFAULT_WORK_LIMIT);
  assert.deepEqual(validateRecordSet(set), result);
});

test("budget: densely interlocked forks run out in the search, and unrelated forks do not", () => {
  assertExceeded(validateRecordSet(interlocked(8)), DEFAULT_WORK_LIMIT);
  // Linear: 256 forks take no more than 8 times the work that suffices for 32.
  const enough = 32 * 50;
  assertValid(validateRecordSet(unrelated(32), { workLimit: enough }));
  assertValid(validateRecordSet(unrelated(256), { workLimit: 8 * enough }));
});

test("budget: exhaustion at any point gives one issue and never accepts", () => {
  const loop = [[[2, S1, "asserted"]], [[1, S1, "asserted"]]].map((edges) => [edges]);
  for (const [name, set] of Object.entries({
    accepted: unrelated(4), search: interlocked(2), explanation: diamondChain(2), singles: lineageSet([[[1, 2]], [[2, 1]]]),
    derivation: derivationSet(loop), "derivation forks": derivationSet([[[], [[2, S1, "asserted"]]], loop[1]]),
  })) {
    const decided = validateRecordSet(set);
    let limit = 1;
    for (; ; limit++) {
      const result = validateRecordSet(set, { workLimit: limit });
      if (result.errors[0]?.keyword !== "validation-budget-exceeded") {
        assert.deepEqual(result, decided, name);
        break;
      }
      assertExceeded(result, limit);
    }
    assert.ok(limit > 1, name);
    assert.deepEqual(validateRecordSet(set, { workLimit: limit + 1 }), decided, name);
  }
});

test("budget: exhaustion replaces cycle findings only", () => {
  const set = structuredClone(lineageSet([[[1, 2]], [[2, 1]]]));
  set[0].previousRevisionId = rev(999);
  const result = validateRecordSet(set, { workLimit: 1 });
  assertIssue(result, "/0/previousRevisionId", "dangling-reference");
  assertIssue(result, "", "validation-budget-exceeded");
  assert.equal(result.errors.length, 2);
});

test("budget: callers may change the limit but not remove it", () => {
  const set = unrelated(1);
  assert.equal(parseRecordSet(set, {}), set);
  assert.throws(() => parseRecordSet(set, { workLimit: 1 }), (error) => error instanceof RecordValidationError
    && error.errors[0].keyword === "validation-budget-exceeded");
  for (const workLimit of [0, -1, 1.5, NaN, Infinity, "9", null]) {
    assert.throws(() => validateRecordSet(set, { workLimit }), RangeError);
  }
});

// Observe the real workBudget, including a final refused charge. Only a private
// import of record-set sees this wrapper. No dist edits or unbounded replays.
async function measuredValidator() {
  const validator = import.meta.resolve("../dist/contracts/canonical/record-set.js?permutations");
  const budget = import.meta.resolve("../dist/contracts/canonical/budget.js");
  const meter = "data:text/javascript," + encodeURIComponent(`
    import { workBudget as original } from ${JSON.stringify(budget)};
    export * from ${JSON.stringify(budget)};
    export let accepted, attempted;
    export function workBudget(limit) {
      const spend = original(limit);
      accepted = attempted = 0;
      return steps => {
        attempted += steps;
        spend(steps);
        accepted += steps;
      };
    }
  `);
  const counter = await import(meter);
  const hook = registerHooks({
    resolve(specifier, context, next) {
      const target = next(specifier, context);
      return context.parentURL === validator && target.url === budget ? { url: meter, shortCircuit: true } : target;
    },
  });
  try {
    const { validateRecordSet: validate } = await import(validator);
    return (set, options) => {
      const result = validate(set, options);
      const { accepted, attempted } = counter;
      return { result, accepted, attempted };
    };
  } finally {
    hook.deregister();
  }
}

function shuffled(set, seed) {
  const copy = [...set];
  const pick = seededPick(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function callerOrders(set) {
  return { original: set, reverse: set.toReversed(), shuffle73: shuffled(set, 73), shuffle95: shuffled(set, 95) };
}

const budgetCode = "validation-budget-exceeded";

// Compare multisets, retaining the exact nested suffix on both pointers.
// Use object identity even when two different records have the same revisionId.
function permutationOutcome(original, caller, result, label) {
  if (result.valid) {
    assert.equal(result.value, caller, label);
    assert.deepEqual(result.errors, [], label);
  }
  function locate(pointer) {
    if (pointer === "") return "";
    const [, index, ...fields] = pointer.split("/");
    const position = original.indexOf(caller[index]);
    assert.ok(position >= 0, label);
    return ["", position, ...fields].join("/");
  }
  const findings = result.errors.map(({ keyword, path, instancePath, params }) => {
    if (keyword === budgetCode) {
      assert.deepEqual([path, instancePath], ["", ""], label);
    } else {
      assert.equal(path, instancePath, label);
      const value = path.slice(1).split("/").reduce((object, key) => object[key], caller);
      assert.equal(typeof params.id, "string", label);
      assert.equal(value, params.id, label);
      if (keyword === "duplicate-id") assert.match(path, /^\/\d+\/revisionId$/, label);
      if (keyword === "lineage-cycle") assert.match(path, /^\/\d+\/parents\/\d+\/modelId$/, label);
      if (keyword === "derivation-cycle") assert.match(path, /^\/\d+\/derivedFrom\/\d+\/artifactId$/, label);
    }
    return [keyword, locate(path), locate(instancePath)];
  });
  return { valid: result.valid, codes: result.errors.map(({ keyword }) => keyword).sort(), findings: findings.sort() };
}

function checkPermutations(name, set, measure, expensive = false) {
  let reference;
  for (const [order, records] of Object.entries(callerOrders(set))) {
    const label = `${name} / ${order}`;
    const caller = Object.freeze(records);
    const { result, accepted, attempted } = measure(caller);
    const outcome = permutationOutcome(set, caller, result, label);
    if (expensive) {
      assertExceeded(result, DEFAULT_WORK_LIMIT);
      assert.ok(accepted <= DEFAULT_WORK_LIMIT && attempted > DEFAULT_WORK_LIMIT, label);
    } else {
      assert.ok(!outcome.codes.includes(budgetCode), label);
      assert.equal(accepted, attempted, label);
    }
    reference ??= { accepted, attempted, outcome };
    assert.deepEqual([accepted, attempted], [reference.accepted, reference.attempted], label);
    assert.deepEqual(outcome.codes, reference.outcome.codes, label);
    assert.equal(outcome.valid, reference.outcome.valid, label);
    assert.deepEqual(outcome.findings, reference.outcome.findings, label);

    // Check the meter against the public entry point. Zero-step inputs have
    // no positive predecessor, and exhausted inputs have no known decision.
    const limit = Math.max(1, accepted);
    const exact = expensive ? validateRecordSet(caller) : validateRecordSet(caller, { workLimit: limit });
    assert.deepEqual(exact, result, label);
    if (exact.valid) assert.equal(exact.value, caller, label);
    if (!expensive && limit <= 1) continue;
    const workLimit = expensive ? 1000 : limit - 1;
    const tight = validateRecordSet(caller, { workLimit });
    const bounded = permutationOutcome(set, caller, tight, label);
    assert.equal(bounded.valid, false, label);
    assert.deepEqual(tight.errors.filter(({ keyword }) => keyword === budgetCode).map(({ params }) => params),
      [{ limit: workLimit }], label);
    const retained = outcome.findings.filter(([code]) => ![budgetCode, "lineage-cycle", "derivation-cycle"].includes(code));
    assert.deepEqual(bounded.findings, [...retained, [budgetCode, "", ""]].sort(), label);
  }
}

// Load lazily so other suites and focused R4 runs never need the meter.
let permutationMeter;
const meterForPermutations = () => permutationMeter ??= measuredValidator();

for (const count of [1, 2, 4, 6, 8, 12]) {
  test(`permutations: diamondChain(${count})`, async () => {
    checkPermutations("diamond", diamondChain(count), await meterForPermutations(), count === 12);
  });
}

for (const holes of [1, 2, 3, 4, 5, 6, 8]) {
  test(`permutations: interlocked(${holes})`, async () => {
    checkPermutations("overfull", interlocked(holes), await meterForPermutations(), holes === 8);
  });
}

for (const holes of [2, 4, 6]) {
  test(`permutations: interlocked(${holes}, ${holes})`, async () => {
    checkPermutations("exact fit", interlocked(holes, holes), await meterForPermutations());
  });
}

test("permutations: independent forks preserve the caller array", async () => {
  for (const count of [1, 4, 32, 256]) {
    checkPermutations(`unrelated(${count})`, unrelated(count), await meterForPermutations());
  }
});

for (const kind of ["lineage", "derivation"]) {
  test(`permutations: generated ${kind}`, async () => {
    const measure = await meterForPermutations();
    for (const pair of parityPairs()) checkPermutations(`${kind} run ${pair.run}`, pair[kind], measure);
  });
}

test("permutations: single lineage heads and dangling predecessor", async () => {
  const set = lineageSet([[[1, 2]], [[2, 1]]]);
  const measure = await meterForPermutations();
  checkPermutations("single heads", set, measure);
  const dangling = structuredClone(set);
  dangling[0].previousRevisionId = rev(999);
  checkPermutations("predecessor", deepFreeze(dangling), measure);
});

test("permutations: derivation loop and optional fork", async () => {
  const measure = await meterForPermutations();
  const loop = [[[[2, S1, "asserted"]]], [[[1, S1, "asserted"]]]];
  checkPermutations("loop", derivationSet(loop), measure);
  checkPermutations("fork", derivationSet([[[], ...loop[0]], loop[1]]), measure);
});

test("permutations: duplicate revision competes with the root of a fork", async () => {
  const set = structuredClone(lineageSet([[[1, 2], [2, 1]], [[3, 1]]]));
  set[3].revisionId = set[0].revisionId;
  assert.equal(validateRecordSet(set).errors.filter(({ keyword }) => keyword === "duplicate-id").length, 1);
  checkPermutations("tied root", deepFreeze(set), await meterForPermutations());
});

test("permutations: distinct heads tied on both revision and subject", async () => {
  const set = structuredClone(diamondChain(2));
  set[3].revisionId = set[2].revisionId;
  assert.equal(validateRecordSet(set).errors.filter(({ keyword }) => keyword === "duplicate-id").length, 1);
  checkPermutations("tied heads", deepFreeze(set), await meterForPermutations());
});

test("permutations: nested non-cycle findings survive exhaustion", async () => {
  const set = derivationSet([[[[2, S1, "asserted"], [99, id("source", 99), "asserted"]]], [[[1, S1, "asserted"]]]]);
  const decided = validateRecordSet(set);
  for (const field of ["artifactId", "sourceId"]) assertIssue(decided, `/0/derivedFrom/1/${field}`, "dangling-reference");
  checkPermutations("nested references", set, await meterForPermutations());
});

test("permutations: a missing nested property points to its containing instance", () => {
  const set = structuredClone(derivationSet([[[]], [[]]]));
  delete set[0].fingerprints[0].digest;
  for (const records of Object.values(callerOrders(deepFreeze(set)))) {
    const prefix = `/${records.indexOf(set[0])}/fingerprints`;
    for (const options of [undefined, { workLimit: 1 }]) {
      const result = validateRecordSet(records, options);
      assert.equal(result.valid, false);
      assert.deepEqual(result.errors.map(({ keyword, path, instancePath }) => [keyword, path, instancePath]).sort(), [
        ["const", prefix, prefix], ["oneOf", prefix, prefix], ["required", `${prefix}/0/digest`, `${prefix}/0`],
      ]);
    }
  }
});
