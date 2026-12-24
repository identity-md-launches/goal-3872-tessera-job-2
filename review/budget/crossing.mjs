// usage: node crossing.mjs <instrumented build> <shortcut95.json> ; where shortcut95 crosses, and the mixed set's issues by phase.
import { readFileSync } from "node:fs";
import { load } from "./fixtures.mjs";
const f = await load(process.argv[2]);
const { lin, der, validateRecordSet: validate } = f;
const brief = (errors) => errors.map(({ keyword, path }) => `${keyword}@${path || "root"}`);
function trace(records, options) {
  const phases = [];
  globalThis.PROBE = { spent: 0, calls: 0, phase: (name, errors) => phases.push({ name, spent: PROBE.spent, issues: brief(errors) }) };
  const result = validate(records, options), { spent, crossing } = PROBE;
  globalThis.PROBE = undefined;
  return { result, spent, crossing, phases };
}
const set = lin(JSON.parse(readFileSync(process.argv[3], "utf8")));
const mixed = [...der([[[[2]]], [[[1]]]]), ...structuredClone(lin(f.diamond(6)))];
mixed.find((r) => r.recordType === "source").previousRevisionId = f.rev(800001);
for (const [name, records, options] of [["shortcut95 committed", set], ["shortcut95 reversed", set.toReversed()],
  ["mixed committed, limit 1000", mixed, { workLimit: 1000 }], ["mixed reversed, limit 1000", mixed.toReversed(), { workLimit: 1000 }],
  ["mixed committed, default", mixed], ["mixed reversed, default", mixed.toReversed()]]) {
  const { result, spent, crossing, phases } = trace(records, options);
  console.log(`\n## ${name}: ${records.length} records, valid=${result.valid}, issues=${brief(result.errors)}`);
  for (const { name, spent, issues } of phases) console.log(`  ${name} at ${spent}: ${issues.length ? issues : "none"}`);
  if (crossing) console.log(`  crossing: ${crossing.before} + ${crossing.charge} > ${crossing.limit}\n    ${crossing.stack.slice(0, 5).map((l) => l.replace(/file:.*\/(dist\/|review\/)/, "")).join("\n    ")}`);
  else console.log(`  complete cost ${spent}`);
}
