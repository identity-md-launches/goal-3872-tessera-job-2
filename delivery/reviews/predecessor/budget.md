# Review of Tessera Job 2 R5: budget (requirements 1, 2, 4, fail-closed)

**Reviewed:** commit `0bc39f0d18465e90c2739d388eb79d81f211bcc0`, tree
`4d1f89be535e9a598dfa95fe35405c99b060f444`, sole parent R4
`727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f`. The clone of `candidate/tessera-r5.bundle` has these three ids,
and the upstream branch `feature/job2-r4-bounded-lineage`, fetched from GitHub, is at that parent.
All eight `SHA256SUMS` entries are OK. No candidate file was changed.

| Requirement | Verdict |
|---|---|
| 1. Grouping work is charged, joins go by size, a test exhausts on grouping alone | **pass with findings** (F-1 medium, F-2 low) |
| 2. `shortcut95` exhausts the default in `cycleThrough` | **pass with findings** (F-3 note) |
| 4. Mixed set: derivation finding rolled back | **pass**, no finding |
| Fail closed: exhaustion never accepts | **pass**, no finding |

I found no behavioural defect in the code. The one medium finding is a gap in the tests.

## Findings

### F-1 (medium): 10 of the 11 added charge calls can be deleted and every canonical test still passes

- Where: the charges at `src/contracts/canonical/lineage.ts` lines 67, 130, 134, 141, 143, 147, 156, 168,
  172 and 182. The test that should protect them is `budget: grouping work alone exhausts the budget and never
  accepts` in `test/canonical-lineage-budget.test.mjs`. It compares the charge total with itself, so it does
  not notice a missing site.
- Input: delete one of those lines, run `tsc`, run the 16 `canonical-*` test files and `docs.test.mjs`
  (`node review/budget/mutants.mjs <scratch> M1,M2,...`).
- Expected: at least one test fails.
- Happened: 527/527 pass for each of the ten. Only deleting `spend(groups.size)` (line 190) is caught.
- Also uncaught: charging heads but not parents (lines 67, 130, 168), not charging the second `unionOf` call
  (line 463), joining the large group under the small one (line 160), and removing path compression (line 149).
  So requirement 1's "union by rank or size" has no test either.
- Effect: the candidate itself is correct. A later edit could reopen the R4 finding at one site unnoticed.
- Fix: `fix-1.patch` adds one test that pins the exact complete cost of three small sets (39, 626 and 167
  steps). The 39 is also derived by hand in the test's comment. With the patch, the new test passes on the
  candidate and fails on all 11 deletions and all 6 variants above. The strict check on candidate + patch:
  795 tests, 795 pass, exit 0.
- Trade-off: the test must be updated whenever a step count changes on purpose.

### F-2 (low): the docs no longer say that preparation is uncounted

- Where: `docs/contracts/records.md`, the paragraph starting "Each call to `validateRecordSet`".
- Input: compare that file at R4 and at the candidate.
- Expected: R4's line 269, "Beyond linear preparation, work is counted in steps", or an updated equivalent.
- Happened: the statement is gone. Schema checks, `currentClaims` (`lineage.ts:22-62`) and R5's new sort in
  `record-set.ts` still spend nothing. `candidate/REPORT.md` says so, but the shipped documentation does not.
- Suggested text: "Schema checks, ordering and other preparation are not counted."

### F-3 (note): the fixture's provenance is only partly disclosed in the commit

- Where: `test/support/canonical/shortcut95.json`, and the comment in the test `budget: shortcut95 exhausts the
  default during cycle explanation`.
- Input: search the candidate's `docs`, `src` and `test` for `shortcut95` and `reconstruct`, and read `REPORT.md`.
- Expected: the repository says this is not the original R4 review input.
- Happened: the test comment says "Reconstruction from diamondChain(12)" and explains the shape. The JSON says
  nothing. Only `REPORT.md`, which is not in the commit, adds that the earlier review was unavailable.
- I did not have the original either, so I cannot say whether the two are the same.

## Requirement 1: every loop and lookup, and its charge

Line numbers are in `src/contracts/canonical/lineage.ts`. Map and Set operations count as constant.

| Work | Lines | Charge |
|---|---|---|
| `unionOf`: each head, its `union.get/set`, each parent pushed | 66-71 | 67: 1 + parents, before the work, null heads included |
| `unionOf` called again for a single-head group | 463 | same charge, same budget |
| Projection to ids: each union vertex and parent | 129-131 | 130: 1 + parents |
| Component search | 133, 77-114 | 87: 1 per frame visit (already in R4) |
| `component.set` per member | 135 | 134: members; an SCC is never empty |
| `groupOf` entry and the final failed `linked.has` | 140-142 | 141: 1 |
| Root walk, `linked.has/get` | 142-145 | 143: 1 per link |
| Compression, `linked.get/set` | 146-151 | 147: 1 per link |
| `join`, `sizes.get/set`, `linked.set` | 155-164 | 156: 1, also when both roots are equal |
| Filter: each head, two `component.get` per parent | 167-171 | 168: 1 + parents, dropped ones included |
| `flatMap` to roots | 173 | 172: heads |
| Loop over roots | 176-177 | 141 and 156 on each turn |
| Outer loops over assertions and `projected` | 66, 166, 180 | at least one head each, so 67, 168 or 182 is charged |
| Finding the first non-null head | 181-184 | 182: 1 per head looked at |
| `groups.get/set`, push | 185-188 | 141, at least 1 per assertion |
| Copying the groups | 191 | 190: groups |

**Uncharged work that input can grow inside these two functions: none found.** Outside them, `currentClaims`
is linear and uncharged, as in R4 (see F-2).

- **By size:** line 160 attaches the smaller group, and ties keep the left root. **Path compression:** line 149
  points every visited node at the root. Joining n two-cycles into one group in forward, backward and binary order costs
  19.50-20.33 steps per assertion from n = 64 to n = 4096, so growth is linear on these orders.
- **Same groups as R4:** the output of `cyclicGroups` (group order, assertion order, heads, paths) is deeply and
  textually equal between the R4 and R5 builds on every set compared:

| Sets | Count | Groups | Sets' scopes with several groups |
|---|---:|---:|---:|
| Distinct lineage-bearing sets captured from R4's own canonical suites | 830 | 1,438 | 24 |
| Named R4 shapes (diamond, interlocked, unrelated), both orders | 40 | 630 | 18 |
| My random two-cycles joined by forks, shuffled | 1,500 | 9,565 | 1,293 |

- **Grouping alone exhausts:** I rebuilt the candidate's 74-record set. R4, which does not charge grouping, needs
  1,364 steps and accepts at limit 2,186. R5 needs 3,006 and at 2,186 is rejected at 2,186 + 1 in `groupOf`,
  called from `cyclicGroups`.

## Mutation results

Each mutant is one source edit and a clean `tsc` build (exit 0). The budget suite (38 tests) runs first, and the
other 16 files (489 tests) run only if it catches nothing. The unedited control passes 38/38 and 489/489.

| Id | Edit (line) | Candidate's tests | With `fix-1.patch` |
|---|---|---|---|
| M1 | delete charge, `unionOf` (67) | **survives** | caught |
| M2 | delete charge, projection (130) | **survives** | caught |
| M3 | delete charge, members (134) | **survives** | caught |
| M4 | delete charge, `groupOf` entry (141) | **survives** | caught |
| M5 | delete charge, root walk (143) | **survives** | caught |
| M6 | delete charge, compression (147) | **survives** | caught |
| M7 | delete charge, `join` (156) | **survives** | caught |
| M8 | delete charge, filter (168) | **survives** | caught |
| M9 | delete charge, root scan (172) | **survives** | caught |
| M10 | delete charge, first head (182) | **survives** | caught |
| M11 | delete charge, groups (190) | caught by `budget: grouping work alone ...` | caught |
| T1, T2, T8 | charge 1, not 1 + parents (67, 130, 168) | **survive** | caught |
| C1 | second `unionOf` call uncharged (463) | **survives** | caught |
| S1 | large group joins under small (160) | **survives** | caught |
| S2 | no path compression (149) | **survives** | caught |
| R1 | rollback keeps cycle findings (`record-set.ts:345`) | caught, 17 tests, including the mixed-set test | not run |
| R2 | rollback also drops unrelated findings (same line) | caught, 6 tests, including the mixed-set test | not run |
| A1 | exhaustion adds no issue (same line) | caught, 33 tests | not run |

## Fail closed: limit sweep

`sweep.mjs` takes 19 small fixtures in original and reversed order and tries **every** limit from 1 to the complete
cost + 3: 6,260 limits, no assertion failure. Costs range from 4 to 650 steps.

- Below the cost: never valid, no `value`, exactly one `validation-budget-exceeded` at the root with that limit,
  no `lineage-cycle` or `derivation-cycle`, and all other findings unchanged. A `predecessor-cycle` stays: it
  comes from a separate check that does not use the budget.
- At the cost and above: deeply equal to the default-limit result.
- 828 of the 830 captured sets were also tried at 1, cost/3, cost - 1, cost and cost + 1. 2,472 limits below the cost
  were rejected as above and 1,652 at or above it gave the default result. The other two captured sets exhaust the
  default limit and are rejected.

## Requirement 2: where `shortcut95` crosses

My probe patches a copy of the compiled `budget.js` to record the refused charge and its stack.

| Build, order | Crossing | Frame |
|---|---|---|
| R5, committed | 9,999,996 + 12 | callback of `Array.some` in `cycleThrough`, called by `checkLineage` |
| R5, reversed | 9,999,996 + 12 | same |
| R4, committed | 10,000,000 + 12 | same |
| R4, reversed | 9,999,995 + 10 | same |

Lineage starts at step 0. In R5, three `lineage-cycle` findings are held at the crossing, and the result carries only
the budget issue. The candidate's test checks the frame in canonical order only. For the reversed
order it checks the public result.

## Requirement 4: the mixed set

I rebuilt it as two artifacts deriving from each other, `diamondChain(6)`, and a source with a dangling
predecessor: 55 records. Results are the same in committed and reversed order, apart from caller indexes.

| Moment | Steps | Issues held |
|---|---:|---|
| Lineage starts | 4 | `dangling-reference`, `derivation-cycle` |
| Exhaustion at limit 1,000, before rollback | 995 + 6 | `dangling-reference`, `derivation-cycle` |
| Result at limit 1,000 | | `dangling-reference`, `validation-budget-exceeded` at the root |
| Result at the default limit | 35,822 | `dangling-reference`, `derivation-cycle`, 2 × `lineage-cycle` |

Breaking the rollback in either direction (R1, R2) fails the candidate's mixed-set test.

## Checks run

Node 24.21.0, npm 11.19.0, on a two-core Linux machine.

| Command | Outcome |
|---|---|
| `sha256sum -c SHA256SUMS` in `candidate/` | 8 OK |
| `npm run install:offline`, `npm run build` | completed; `dist` used by all runs below |
| `TESSERA_STRICT_RUNTIME=1 npm run check`, candidate | 794 tests, 794 pass, 0 fail/skipped/todo, 23 files |
| same, candidate + `fix-1.patch` | exit 0; 795 tests, 795 pass, 0 fail/skipped/todo, 23 files |
| `git apply --check fix-1.patch` on the candidate | applies |
| `setup.sh` (R4 build, instrumented copies) | exit 0 |
| `sweep.mjs`, `crossing.mjs`, `grouping.mjs` | results above, no assertion failure |
| `capture.sh` (R4 canonical suites on the instrumented copy) | 495 tests, 493 pass, 2 fail, see below |
| `groups.mjs` | 2,370 sets equal |
| `mutants.mjs`, 20 mutants and a control | table above |
| `mutants.mjs` with `fix-1.patch`, 17 mutants and a control | 17 caught, control passes |
| `costs.mjs` | each of the 17 changes at least one of the three pinned costs |

The two failures during capture are `public declarations narrow valid records and discriminate by recordType`
(`test/canonical-records.test.mjs`) and `SourceRecord declarations require attribution, typed IDs and evidence`
(`test/canonical-source-r2.test.mjs`). They occurred in my instrumented copy, which holds only part of the
repository. In the full R4 build both files pass, 107/107. They are not findings.

## Not checked

- Requirements 3 and 5, the patch and manifest contents, and the report's timings. Reversed order was used only as above.
- Charges outside `unionOf` and `cyclicGroups`, except as crossed by the sweeps.
- Wall time and memory at the limit, and the cost of schema checks and sorting on large inputs.
- For mutants, the six test files outside `canonical-*` and `docs` (acceptance, cli, contracts, streaming, toolchain,
  verifier). They did run in both strict checks.
- Whether `shortcut95` equals the input of the original R4 review.
- Hosted CI. Nothing was pushed upstream.

## Reproduce

Clone the bundle to `<scratch>/t`, check out the commit, run `npm run install:offline && npm run build`, then:

```sh
bash review/budget/setup.sh <scratch>                 # R4 build; instrumented copies r4i and r5i
bash review/budget/capture.sh <scratch>               # writes captured.jsonl
node review/budget/sweep.mjs <scratch>/r5i <scratch>/captured.jsonl
node review/budget/crossing.mjs <scratch>/r5i <scratch>/t/test/support/canonical/shortcut95.json
node review/budget/grouping.mjs <scratch>/r4i <scratch>/r5i
node review/budget/groups.mjs <scratch>/r4i <scratch>/r5i <scratch>/captured.jsonl
node review/budget/mutants.mjs <scratch> all          # about 15 minutes on two cores
node review/budget/costs.mjs <scratch>                # needs the mutant builds
node review/budget/mutants.mjs <scratch> M1,M2 "$PWD/review/budget/fix-1.patch"
```

Use an absolute `<scratch>` path.
