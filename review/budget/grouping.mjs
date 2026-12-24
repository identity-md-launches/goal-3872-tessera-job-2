// usage: node grouping.mjs <instrumented r4> <instrumented r5>
// The candidate's grouping-only set, rebuilt here. R4 charges everything except grouping, so it is the control.
import { load } from "./fixtures.mjs";
for (const [label, root] of [["R4", process.argv[2]], ["R5", process.argv[3]]]) {
  const f = await load(root), forks = 6, outside = f.range(40).map((n) => 2 * forks + 3 + n);
  const set = f.lin(f.range(forks).map((n) => [[2 * n + 1, 2 * n + 2, ...outside], [2 * n + 4, 2 * n + 3, ...outside]]));
  globalThis.PROBE = { spent: 0, calls: 0 }; f.validateRecordSet(set); const cost = PROBE.spent;
  for (const workLimit of [2186, cost - 1, cost]) {
    globalThis.PROBE = { spent: 0, calls: 0 };
    const { valid, errors } = f.validateRecordSet(set, { workLimit });
    console.log(`${label}: ${set.length} records, cost ${cost}, limit ${workLimit}: valid=${valid} ${errors.map(({ keyword, path }) => `${keyword}@${path || "root"}`)} ${PROBE.crossing ? `crossing ${PROBE.crossing.before} + ${PROBE.crossing.charge} in ${PROBE.crossing.stack.slice(0, 2).map((l) => l.replace(/\(.*\/|\)/g, "")).join(" < ")}` : ""}`);
  }
}
