// usage: node groups.mjs <instrumented r4> <instrumented r5> <captured.jsonl>
// cyclicGroups of R4 and R5 over the same records: groups, group order, assertion order, heads, paths.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./fixtures.mjs";
const [r4, r5, captured] = process.argv.slice(2);
const [a, b] = [await load(r4), await load(r5)];
const total = { sets: 0, scopes: 0, groups: 0, multi: 0, forked: 0 };
function compare(records) {
  const revisions = new Map(); for (const r of records) if (!revisions.has(r.revisionId)) revisions.set(r.revisionId, r);
  const out = [a, b].map(({ internals: m }) => [...m.currentClaims(records, revisions)].map(([scope, assertions]) =>
    [scope, m.cyclicGroups(assertions, () => {})]));
  assert.deepStrictEqual(out[1], out[0]);
  assert.equal(JSON.stringify(out[1]), JSON.stringify(out[0]));
  total.sets++; total.scopes += out[0].length;
  for (const [, groups] of out[0]) { total.groups += groups.length; if (groups.length > 1) total.multi++; total.forked += groups.filter((g) => g.some(({ heads }) => heads.length > 1)).length; }
}
const report = (label) => { console.log(label, JSON.stringify(total)); for (const key in total) total[key] = 0; };
for (const line of readFileSync(captured, "utf8").trim().split("\n")) compare(JSON.parse(line));
report("captured from the R4 canonical suites:");
for (const shape of [...[1, 2, 4, 6, 8, 12].map(a.diamond), ...[1, 2, 3, 4, 5, 6, 8].map((n) => a.interlocked(n)), ...[2, 4, 6].map((n) => a.interlocked(n, n)), ...[1, 4, 32, 256].map(a.unrelated)])
  for (const set of [a.lin(shape), a.lin(shape).toReversed()]) compare(set);
report("named R4 shapes, both orders:");
let state = 20261224; const pick = (n) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state >>> 8) % n; };
for (let run = 0; run < 1500; run++) {
  // Disjoint 2-cycles joined at random by forks, so that joins meet groups of many sizes.
  const pairs = 3 + pick(30), forks = 1 + pick(pairs), shape = [];
  for (let n = 0; n < pairs; n++) shape.push([[2 * n + 1, 2 * n + 2]], [[2 * n + 2, 2 * n + 1]]);
  for (let n = 0; n < forks; n++) shape.push(a.range(2 + pick(3)).map(() => { const k = pick(2 * pairs) + 1; return [k, k % 2 ? k + 1 : k - 1]; }));
  const set = a.lin(shape); for (let i = set.length - 1; i > 0; i--) { const j = pick(i + 1); [set[i], set[j]] = [set[j], set[i]]; }
  compare(set);
}
report("random joined pairs, shuffled:");
// Shape and cost of the union-find on adversarial join orders.
for (const n of [64, 256, 1024, 4096]) {
  const pair = (k) => [[2 * k + 1, 2 * k + 2]], loops = a.range(n).flatMap((k) => [pair(k), [[2 * k + 2, 2 * k + 1]]]);
  const forward = a.range(n - 1).map((k) => [pair(k)[0], pair(k + 1)[0]]), backward = forward.toReversed().map((x) => x.toReversed());
  const binary = []; for (let step = 1; step < n; step *= 2) for (let k = 0; k + step < n; k += 2 * step) binary.push([pair(k)[0], pair(k + step)[0]]);
  for (const [name, forks] of Object.entries({ forward, backward, binary })) {
    // Build assertions directly: the record layer is not under test here.
    const assertions = [...loops, ...forks].map((heads, i) => ({ id: `a${i}`, heads: heads.map(([c, p]) => ({ child: `m${c}`, parents: [{ id: `m${p}`, path: "" }] })) }));
    let steps = 0, walk = 0;
    const groups = b.internals.cyclicGroups(assertions, (s) => { steps += s; if (/^\s+at groupOf/m.test(new Error().stack.split("\n")[2])) walk += s; });
    console.log(`joins ${name} n=${n}: ${groups.length} group, ${steps} steps, ${(steps / assertions.length).toFixed(2)} per assertion, groupOf ${walk}`);
  }
}
