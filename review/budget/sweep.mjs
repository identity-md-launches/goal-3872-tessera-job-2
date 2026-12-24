// usage: node sweep.mjs <instrumented-r5> ; every limit from 1 to complete cost + 3, original and reversed caller order.
import assert from "node:assert/strict";
import { load } from "./fixtures.mjs";
const f = await load(process.argv[2]);
const { lin, der, sources, validateRecordSet: validate } = f;
const withPredecessor = (set, pick) => { const copy = structuredClone(set), source = copy.find((r) => r.recordType === "source");
  source.previousRevisionId = pick(source); return copy; };
const predecessorLoop = (set) => { const copy = structuredClone(set), source = copy.find((r) => r.recordType === "source");
  const next = { ...source, revisionId: f.rev(900009), previousRevisionId: source.revisionId }; source.previousRevisionId = next.revisionId; return [...copy, next]; };
const loop = [[[[2]]], [[[1]]]];
const fixtures = {
  "1 single edge, acyclic": lin([[[1, 2]]]),
  "2 single 2-cycle": lin([[[1, 2]], [[2, 1]]]),
  "3 single 3-cycle + tail": lin([[[1, 2]], [[2, 3]], [[3, 1]], [[4, 1]]]),
  "4 one changing-child fork": lin(f.unrelated(1)),
  "5 four unrelated forks": lin(f.unrelated(4)),
  "6 interlocked 2 holes 3 pigeons": lin(f.interlocked(2)),
  "7 interlocked 2 holes 2 pigeons": lin(f.interlocked(2, 2)),
  "8 diamondChain 1": lin(f.diamond(1)),
  "9 diamondChain 2 (explanation)": lin(f.diamond(2)),
  "10 disputed head gives null head": lin([[[1, 2]], [[2, 1]]], { disputed: [0] }),
  "11 forks joining 5 pairs": lin(f.range(5).map((n) => [[2 * n + 1, 2 * n + 2], [2 * n + 4, 2 * n + 3]])),
  "12 two sources": lin([[[1, 2]], [[2, 1]], [[1, 2]], [[2, 1]]], { src: (n) => n >> 1 }),
  "13 stable-child fork": lin([[[1, 2], [1, 3]], [[2, 1]]]),
  "14 derivation loop": [...der(loop), ...sources],
  "15 derivation fork": [...der([[[], [[2]]], [[[1]]]]), ...sources],
  "16 derivation + lineage cycles": [...der(loop), ...lin([[[1, 2]], [[2, 1]]])],
  "17 derivation cycle, dangling predecessor": withPredecessor([...der(loop), ...lin(f.unrelated(2))], () => f.rev(800001)),
  "18 both cycles + predecessor cycle": predecessorLoop([...der(loop), ...lin([[[1, 2]], [[2, 1]]])]),
  "19 parents outside the cycle": lin([[[1, 2, 5, 6, 7]], [[2, 1, 5, 6]], [[3, 5]]]),
};
const cyclic = ["lineage-cycle", "derivation-cycle"], code = "validation-budget-exceeded";
let limits = 0;
for (const [name, set] of Object.entries(fixtures)) for (const [order, records] of [["original", set], ["reversed", set.toReversed()]]) {
  globalThis.PROBE = { spent: 0, calls: 0 };
  const decided = validate(records), cost = PROBE.spent, calls = PROBE.calls;
  assert.ok(!PROBE.crossing && !decided.errors.some(({ keyword }) => keyword === code), name);
  const others = decided.errors.filter(({ keyword }) => !cyclic.includes(keyword));
  let below = 0, enough = 0;
  for (let workLimit = 1; workLimit <= cost + 3; workLimit++, limits++) {
    const result = validate(records, { workLimit });
    if (workLimit >= cost) { assert.deepEqual(result, decided); enough++; continue; }
    assert.equal(result.valid, false, name);
    assert.equal("value" in result, false);
    const budget = result.errors.filter(({ keyword }) => keyword === code);
    assert.deepEqual(budget.map(({ path, instancePath, params }) => [path, instancePath, params]), [["", "", { limit: workLimit }]]);
    assert.ok(!result.errors.some(({ keyword }) => cyclic.includes(keyword)), name);
    assert.deepEqual(result.errors.filter(({ keyword }) => keyword !== code), others);
    below++;
  }
  console.log(`${name} | ${order} | ${set.length} records | cost ${cost} in ${calls} charges | ${decided.valid ? "accepted" : decided.errors.map(({ keyword }) => keyword).join(",")} | ${below} below rejected, ${enough} at/above equal`);
}
// Second pass: sets captured from the R4 suites, at 1, a third, cost - 1, cost and cost + 1.
if (process.argv[3]) {
  const { readFileSync } = await import("node:fs"); let sets = 0, rejected = 0, equal = 0, exhausted = 0;
  for (const line of readFileSync(process.argv[3], "utf8").trim().split("\n")) {
    const records = JSON.parse(line); globalThis.PROBE = { spent: 0, calls: 0 };
    const decided = validate(records), cost = PROBE.spent;
    if (PROBE.crossing) { assert.equal(decided.valid, false); exhausted++; continue; }
    sets++;
    for (const workLimit of new Set([1, Math.max(1, Math.floor(cost / 3)), Math.max(1, cost - 1), Math.max(1, cost), cost + 1])) {
      const result = validate(records, { workLimit });
      if (workLimit >= cost) { assert.deepEqual(result, decided); equal++; continue; }
      assert.equal(result.valid, false); rejected++;
      assert.deepEqual(result.errors.filter(({ keyword }) => keyword === code).map(({ path, params }) => [path, params]), [["", { limit: workLimit }]]);
      assert.ok(!result.errors.some(({ keyword }) => cyclic.includes(keyword)));
    }
  }
  console.log(`captured sets ${sets} (+${exhausted} that exhaust the default): ${rejected} limits below cost rejected, ${equal} at/above equal, assertion failures 0`);
}
console.log(`fixtures ${Object.keys(fixtures).length}, orders 2, limits tried ${limits}, assertion failures 0`);
