/**
 * Node 24.21.0. In each disposable Tessera checkout (R4, R4+F1, R5):
 *   TESSERA_STRICT_RUNTIME=1 npm run check
 *   node /absolute/path/to/measure/probe.mjs . R4 > ../r4.json
 * Change label and output path for each build. Compare by fixture, parameters,
 * order and limit, checking inputSha256 first. Use a fresh build after edits.
 * Only stdout is data. No writes to the checkout. A child loads budget.js
 * through a temporary ESM hook, then exits before clean timings begin.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { registerHooks } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const reference = "727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f";
const defaultLimit = 10_000_000;
const warmups = 2;
const samples = 5;
const hash = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

// Tessera (Apache-2.0), pinned R4 test/support/canonical/index.mjs,
// fixtures/canonical/*/valid/minimal.json and test/canonical-lineage-budget.test.mjs.
// Embed inputs so a candidate's edits to its tests cannot change the comparison.
const id = (kind, n) =>
  `urn:tessera:${kind}:${String(n).padStart(8, "0")}-0000-4000-8000-${String(n).padStart(12, "0")}`;

const minimal = {
  "model": {
    "schemaVersion": "1",
    "recordType": "model",
    "modelId": "urn:tessera:model:00000001-0000-4000-8000-000000000001",
    "revisionId": "urn:tessera:revision:00000001-0000-4000-8000-000000000001",
    "name": "Fixture Model"
  },
  "artifact": {
    "schemaVersion": "1",
    "recordType": "artifact",
    "artifactId": "urn:tessera:fixture:abc",
    "revisionId": "urn:tessera:revision:00000003-0000-4000-8000-000000000003",
    "scope": "whole-file",
    "fingerprints": [
      {
        "algorithm": "sha-256",
        "digest": "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
      }
    ],
    "byteLength": 3,
    "memberships": [],
    "derivation": "unknown",
    "derivedFrom": [],
    "disclosureClassification": "unknown"
  },
  "source": {
    "schemaVersion": "1",
    "recordType": "source",
    "sourceId": "urn:tessera:source:00000001-0000-4000-8000-000000000001",
    "revisionId": "urn:tessera:revision:00000004-0000-4000-8000-000000000004",
    "sourceType": "unknown"
  }
};
const sample = (kind) => structuredClone(minimal[kind]);

function deepFreeze(value) {
  if (value !== null && typeof value === "object") {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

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

function paritySets() {
  let state = 1;
  const pick = (count) => {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9 >>> 0;
    return (state >>> 8) % count;
  };
  const others = (self, count, most) => range(count).map((n) => n + 1).filter((n) => n !== self && pick(count) < most);
  const results = { lineage: [], derivation: [] };
  for (let run = 0; run < 600; run++) {
    const nodes = 3 + pick(5);
    results.lineage.push(lineageSet(range(2 + pick(6)).map(() => range(1 + pick(3)).map(() => {
      const child = 1 + pick(nodes);
      const parents = others(child, nodes, 1);
      return [child, ...(parents.length ? parents : [child % nodes + 1])];
    }))));
    results.derivation.push(derivationSet(range(nodes).map((n) => range(1 + pick(3)).map(() =>
      others(n + 1, nodes, 2).map((parent) => [parent, pick(4) ? S1 : S2, pick(8) ? "asserted" : "disputed"])))));
  }
  return results;
}

function shuffle(records) {
  const copy = records.slice();
  let state = 0x5eed;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 2 ** 32) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return Object.freeze(copy);
}

function fixtures() {
  const cases = [];
  function add(fixture, parameters, sets, limits = [undefined]) {
    for (const [order, inputs] of [["original", sets], ["shuffle", sets.map(shuffle)]]) {
      const inputSha256 = hash(inputs);
      for (const workLimit of limits) {
        cases.push({ inputs, metadata: { fixture, parameters, order, inputSha256,
          sets: inputs.length, records: inputs.reduce((n, set) => n + set.length, 0),
          limit: workLimit ?? defaultLimit, useDefault: workLimit === undefined } });
      }
    }
  }
  for (let count = 1; count <= 12; count++) add("diamondChain", { count }, [diamondChain(count)]);
  for (let holes = 1; holes <= 8; holes++) {
    for (const pigeons of holes === 1 ? [2] : [holes + 1, holes]) {
      add("interlocked", { holes, pigeons }, [interlocked(holes, pigeons)]);
    }
  }
  for (const count of [32, 256]) add("unrelated", { count }, [unrelated(count)], [undefined, count * 50]);

  const loop = [[[2, S1, "asserted"]], [[1, S1, "asserted"]]].map((edges) => [edges]);
  const singles = lineageSet([[[1, 2]], [[2, 1]]]);
  const dangling = structuredClone(singles);
  dangling[0].previousRevisionId = rev(999);
  const small = {
    accepted: unrelated(4), search: interlocked(2), explanation: diamondChain(2), singles,
    derivation: derivationSet(loop), "derivation forks": derivationSet([[[], [[2, S1, "asserted"]]], loop[1]]),
    dangling: deepFreeze(dangling), one: unrelated(1),
  };
  // Freeze both observed R4 boundaries, even when a candidate needs more work.
  const boundaries = {
    accepted: [80], search: [422, 426], explanation: [521], singles: [8],
    derivation: [4], "derivation forks": [11], dangling: [8], one: [20],
  };
  for (const [name, set] of Object.entries(small)) {
    const near = boundaries[name].flatMap((n) => [n - 1, n, n + 1]);
    add("boundary", { name }, [set], [undefined, 1, ...near]);
  }
  for (const [kind, sets] of Object.entries(paritySets())) add("parity", { kind, seed: 1 }, sets);
  return cases;
}

const [, , checkout, label, mode] = process.argv;
if (!checkout || !label || (mode && mode !== "--count")) throw Error("Usage: node probe.mjs CHECKOUT LABEL");
const moduleURL = (name) => pathToFileURL(resolve(checkout, "dist/contracts/canonical", name + ".js")).href;

// Observe the exact running total before the existing > limit branch, including
// the entire last charge. Do not replace the throw or change the limit.
let meter;
async function countedBuild() {
  globalThis.__tesseraMeter = {
    start(limit) {
      assert.equal(meter.starts++, 0);
      assert.equal(limit, meter.limit);
    },
    charge(spent, steps) {
      assert.equal(spent, meter.requested + steps);
      meter.requested = spent;
      meter.last = steps;
    },
  };
  const hook = registerHooks({
    load(url, context, next) {
      const loaded = next(url, context);
      if (url !== moduleURL("budget")) return loaded;
      const source = Buffer.from(loaded.source).toString();
      const start = "let spent = 0;";
      const charge = "spent += steps;";
      for (const token of [start, charge]) assert.equal(source.split(token).length, 2, "Review budget.js instrumentation");
      return { ...loaded, source: source
        .replace(start, start + " globalThis.__tesseraMeter.start(limit);")
        .replace(charge, charge + " globalThis.__tesseraMeter.charge(spent, steps);") };
    },
  });
  try {
    return await import(moduleURL("index"));
  } finally {
    hook.deregister();
  }
}

function summarize(results) {
  const issueCodes = {};
  for (const { errors } of results) {
    for (const { keyword } of errors) issueCodes[keyword] = (issueCodes[keyword] ?? 0) + 1;
  }
  const accepted = results.filter((r) => r.valid).length;
  return { ...(results.length === 1 ? { valid: results[0].valid } : { accepted, rejected: results.length - accepted }),
    issueCodes,
    verdictCodesSha256: hash(results.map(({ valid, errors }) => [valid, errors.map((e) => e.keyword).sort()])),
    resultSha256: hash(results.map(({ valid, errors }) => ({ valid, errors }))) };
}

function countCase({ inputs, metadata }) {
  const { limit, useDefault } = metadata;
  const charges = [];
  const results = inputs.map((set) => {
    meter = { starts: 0, requested: 0, limit };
    const result = validateRecordSet(set, useDefault ? undefined : { workLimit: limit });
    assert.equal(meter.starts, 1);
    const exceeded = meter.requested > limit;
    assert.equal(result.errors.filter((e) => e.keyword === "validation-budget-exceeded").length, Number(exceeded));
    if (exceeded) {
      assert.equal(result.valid, false);
      assert.ok(meter.requested - meter.last <= limit);
    }
    charges.push(meter.requested);
    return result;
  });
  const steps = charges.length > 1 ? {
    decidedStepsSum: charges.filter((s) => s <= limit).reduce((a, b) => a + b, 0),
    crossings: charges.flatMap((requested, index) => requested > limit ? [{ index, requested }] : []),
    orderedChargesSha256: hash(charges),
  } : meter.requested > limit ? {
    stepsToDecision: null, crossing: { before: meter.requested - meter.last, charge: meter.last, requested: meter.requested },
  } : { stepsToDecision: meter.requested };
  return { ...metadata, ...summarize(results), ...steps };
}

const { validateRecordSet, DEFAULT_WORK_LIMIT } = mode ? await countedBuild() : await import(moduleURL("index"));
assert.equal(DEFAULT_WORK_LIMIT, defaultLimit);
const cases = fixtures();
if (mode) {
  console.log(JSON.stringify(cases.map(countCase)));
} else {
  const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), checkout, label, "--count"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
  if (child.error) throw child.error;
  assert.equal(child.status, 0, child.signal ?? "count process failed");
  const rows = JSON.parse(child.stdout);
  assert.equal(rows.length, cases.length);
  for (const [i, { inputs, metadata }] of cases.entries()) {
    const row = rows[i];
    for (const key of Object.keys(metadata)) assert.deepEqual(row[key], metadata[key]);
    const options = metadata.useDefault ? undefined : { workLimit: metadata.limit };
    const run = () => inputs.map((set) => validateRecordSet(set, options));
    for (let j = 0; j < warmups; j++) run();
    const times = [];
    for (let j = 0; j < samples; j++) {
      const start = process.hrtime.bigint();
      const results = run();
      times.push(Number(process.hrtime.bigint() - start) / 1e6);
      assert.equal(summarize(results).resultSha256, row.resultSha256);
    }
    row.samplesMs = times;
    row.medianMs = times.toSorted((a, b) => a - b)[Math.floor(samples / 2)];
  }
  console.log(JSON.stringify({ label, fixtureRevision: reference, node: process.version, defaultLimit,
    method: {
      warmups, samples, timing: "Clean process.hrtime.bigint wall ms per row including map and validation, excluding setup and digest. Parity rows time 600 calls, each with a fresh budget.",
      counting: "Separate process with in-memory budget.js hook. Crossing requested includes the rejected charge. Total to decide is unknown on exhaustion.",
      shuffle: "Fisher-Yates descending, reset LCG seed 0x5eed per set, see probe.mjs.",
      hashes: "SHA256 of JSON.stringify on ordered input sets, ordered [valid, sorted keywords] pairs, ordered {valid,errors} results and (parity only) ordered per-set requested steps.",
    }, rows }, null, 2));
}
