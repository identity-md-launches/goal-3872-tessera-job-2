// usage: node mutants.mjs <scratch-dir> <comma-separated ids | all> [fix.patch]
// Apply one source edit to a copy of the candidate, rebuild with tsc, run the canonical suites and docs suite.
// The budget suite runs first; the other files run only if it catches nothing. Two mutants run at once.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
const [scratch, wanted, fix] = process.argv.slice(2);
const L = "lineage.ts", R = "record-set.ts";
const mutants = {
  M0: [L, "", ""],
  M1: [L, "    spend(1 + (head?.parents.length ?? 0));\n    if (head === null) continue;", "    if (head === null) continue;"],
  M2: [L, "    spend(1 + parents.length);\n", ""],
  M3: [L, "    spend(members.length);\n", ""],
  M4: [L, "    let root = index;\n    spend(1);\n", "    let root = index;\n"],
  M5: [L, "      spend(1);\n      root = linked.get(root)!;", "      root = linked.get(root)!;"],
  M6: [L, "      spend(1);\n      const next = linked", "      const next = linked"],
  M7: [L, "    spend(1);\n    if (left === right)", "    if (left === right)"],
  M8: [L, "      spend(1 + (head?.parents.length ?? 0));\n      const parents", "      const parents"],
  M9: [L, "    spend(inside.length);\n", ""],
  M10: [L, "      spend(1);\n      return head !== null;", "      return head !== null;"],
  M11: [L, "  spend(groups.size);\n", ""],
  T1: [L, "    spend(1 + (head?.parents.length ?? 0));\n    if (head === null) continue;", "    spend(1);\n    if (head === null) continue;"],
  T2: [L, "    spend(1 + parents.length);\n", "    spend(1);\n"],
  T8: [L, "      spend(1 + (head?.parents.length ?? 0));\n      const parents", "      spend(1);\n      const parents"],
  C1: [L, "closingEdges(unionOf(group, spend), spend)", "closingEdges(unionOf(group, () => {}), spend)"],
  S1: [L, "leftSize < rightSize ?", "leftSize > rightSize ?"],
  S2: [L, "      linked.set(index, root);\n", ""],
  R1: [R, "errors.splice(decided, errors.length, ruleIssue(", "errors.splice(errors.length, 0, ruleIssue("],
  R2: [R, "errors.splice(decided, errors.length, ruleIssue(", "errors.splice(0, errors.length, ruleIssue("],
  A1: [R, `    errors.splice(decided, errors.length, ruleIssue("", "validation-budget-exceeded",
      "needs more cycle-check work than the limit allows; undecided, not proof of a cycle", { limit: workLimit }));`,
  "    errors.splice(decided, errors.length);"],
};
const run = (cmd, args, cwd) => new Promise((done) => {
  const child = spawn(cmd, args, { cwd }); let out = "";
  child.stdout.on("data", (d) => out += d); child.stderr.on("data", (d) => out += d);
  child.on("close", (code) => done({ code, out }));
});
async function test(dir, files) {
  const { code, out } = await run(process.execPath, ["--test", "--test-concurrency=1", "--test-reporter=tap", ...files], dir);
  const count = (name) => Number(new RegExp(`^# ${name} (\\d+)`, "m").exec(out)?.[1]);
  const failed = [...out.matchAll(/^\s*not ok \d+ - (.*)$/gm)].map(([, name]) => name).filter((name) => !name.endsWith(".mjs"));
  return { code, tests: count("tests"), pass: count("pass"), fail: count("fail"), failed };
}
async function one(id) {
  const [file, from, to] = mutants[id];
  const base = `${scratch}/t`, tag = `${fix ? "fix" : "mut"}-${id}`, dir = `${scratch}/${tag}`;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
  for (const item of readdirSync(base)) if (![".git", "node_modules", "dist"].includes(item)) cpSync(`${base}/${item}`, `${dir}/${item}`, { recursive: true });
  symlinkSync("../t/node_modules", `${dir}/node_modules`);
  if (fix) { const { code, out } = await run("patch", ["-p1", "-i", fix], dir); if (code) throw new Error(out); }
  const path = `${dir}/src/contracts/canonical/${file}`, text = readFileSync(path, "utf8");
  if (from && text.split(from).length !== 2) throw new Error(`${id}: edit must match once`);
  writeFileSync(path, from ? text.replace(from, () => to) : text);
  const build = await run(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json"], dir);
  const budget = "test/canonical-lineage-budget.test.mjs";
  // With a fix, only its own test runs: the question is whether that test sees the mutant.
  const first = await test(dir, fix ? ["--test-name-pattern=exact step costs", budget] : [budget]);
  const others = readdirSync(`${dir}/test`).filter((name) => /^(canonical-.*|docs)\.test\.mjs$/.test(name)).map((name) => `test/${name}`).filter((name) => name !== budget);
  const second = first.fail === 0 && !fix ? await test(dir, others) : null;
  const caught = first.fail > 0 || second?.fail > 0;
  writeFileSync(`${scratch}/${tag}.json`, JSON.stringify({ id, file, build: build.code, caught, budget: first, others: second }, null, 1));
  const cut = (r) => r && `${r.pass}/${r.tests} pass`;
  console.log(`${id} build=${build.code} ${caught ? "CAUGHT" : "SURVIVED"} budget:${cut(first)} others:${cut(second)}${[...first.failed, ...second?.failed ?? []].map((name) => `\n    x ${name}`).join("")}`);
}
const queue = wanted === "all" ? Object.keys(mutants) : wanted.split(",");
await Promise.all([0, 1].map(async () => { while (queue.length) await one(queue.shift()); }));
