// usage: node costs.mjs <scratch> ; complete cost of small sets in the candidate and every mutant build, by bisecting the public limit.
import { existsSync } from "node:fs";
import { load } from "./fixtures.mjs";
const S = process.argv[2], ids = ["M0", ...Array.from({ length: 11 }, (_, n) => `M${n + 1}`), "T1", "T2", "T8", "C1", "S1", "S2"].filter((id) => existsSync(`${S}/mut-${id}`));
const pair = (n) => [2 * n + 1, 2 * n + 2];
const shapes = (f) => ({
  "two-cycle": f.lin([[[1, 2]], [[2, 1]]]),
  // Five cyclic pairs. Equal groups join into a tree of depth two, its leaf is looked up again, then a lone pair joins the large group.
  joined: f.lin([...f.range(5).flatMap((n) => [[pair(n)], [pair(n).toReversed()]]),
    [pair(0), pair(1)], [pair(2), pair(3)], [pair(1), pair(3)], [pair(3), pair(0)], [pair(4), pair(3)], [pair(3), pair(4)]]),
  outside: f.lin([[[1, 2, 5, 6], [4, 3, 5, 6]], [[2, 1]], [[3, 4]]]),
});
const rows = {};
for (const id of ids) {
  const f = await load(`${S}/mut-${id}`); rows[id] = {};
  for (const [name, set] of Object.entries(shapes(f))) {
    let low = 0, high = 1 << 20;
    while (high - low > 1) { const mid = (low + high) >> 1; if (f.validateRecordSet(set, { workLimit: mid }).errors.some((e) => e.keyword === "validation-budget-exceeded")) low = mid; else high = mid; }
    rows[id][name] = high;
  }
  rows[id].moved = Object.keys(rows[id]).filter((name) => rows[id][name] !== rows.M0[name]).join(" ");
}
console.table(rows);
