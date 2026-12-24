// Patch a COPY of a build (compiled JS only) with this review's own probes; the candidate clone is untouched.
import { readFileSync, writeFileSync } from "node:fs";
const dir = `${process.argv[2]}/dist/contracts/canonical`;
const edit = (file, pairs) => {
  let text = readFileSync(`${dir}/${file}`, "utf8");
  for (const [from, to] of pairs) {
    if (text.split(from).length !== 2) throw new Error(`${file}: expected one match of ${from}`);
    text = text.replace(from, () => to);
  }
  writeFileSync(`${dir}/${file}`, text);
};
// Observe each charge and the exact refused one, without altering arithmetic.
edit("budget.js", [["spent += steps;", `spent += steps;
        const P = globalThis.PROBE;
        if (P) { P.spent = spent; P.calls++; if (spent > limit) { P.crossing = { before: spent - steps, charge: steps, limit };
          const depth = Error.stackTraceLimit; Error.stackTraceLimit = 30; P.crossing.stack = new Error().stack.split("\\n").slice(2).map((l) => l.trim().replace(/\\(.*\\/dist\\//, "(")); Error.stackTraceLimit = depth; } }`]]);
edit("record-set.js", [
  [/** lineage entry */ /checkLineage\([^;]*;/.exec(readFileSync(`${dir}/record-set.js`, "utf8").replace(/import[^;]*;/g, ""))[0],
    `globalThis.PROBE?.phase?.("lineage starts", errors); globalThis.PROBE?.sets?.(value); ` + /checkLineage\([^;]*;/.exec(readFileSync(`${dir}/record-set.js`, "utf8").replace(/import[^;]*;/g, ""))[0]],
  ["if (!(error instanceof BudgetExceeded))", `globalThis.PROBE?.phase?.("exhaustion, before rollback", errors);
        if (!(error instanceof BudgetExceeded))`],
]);
writeFileSync(`${dir}/lineage.js`, readFileSync(`${dir}/lineage.js`, "utf8") + "\nexport { currentClaims, unionOf, cyclicGroups };\n");
