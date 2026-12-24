# Independent package and numbers review

Reviewed commit: `0bc39f0d18465e90c2739d388eb79d81f211bcc0`.
Reviewed tree: `4d1f89be535e9a598dfa95fe35405c99b060f444`.
Sole parent/base: `727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f`.

Overall verdict: **pass** for the package-and-numbers aspect. **No high, medium or low findings were found in the covered checks.** No fix patch is supplied because there is no reproduced defect to fix. This is a local independent reproduction, not hosted CI success. The candidate, package files and upstream repository were not changed.

## Requirement verdicts

| Covered requirement | Verdict | Independently observed evidence |
|---|---|---|
| Frozen identity checked first | pass | Offline bundle clone reproduced the pinned commit, tree and sole parent before source/report inspection. |
| SHA256SUMS | pass | `(cd candidate && sha256sum -c SHA256SUMS)` exited 0; all eight entries OK. |
| Self-contained bundle, refs, offline import, object integrity | pass | New empty bare repository accepted `git bundle verify`; complete history, no prerequisites; exactly `refs/heads/tessera-r5` at the pinned tip. Local bundle clone used no remote URL; `git fsck --full` exited 0 with no diagnostics. |
| One commit over R4, parent, patch and live upstream | pass | `git rev-list --count 727cfa9..HEAD` = 1; sole parent R4. Patch check/apply exited 0 at detached R4; `git write-tree` reproduced the pinned tree. `git ls-remote` exited 0 and returned R4 for the named upstream branch at review time. R4's parent is `6c15f1dc58863a3d0f23cb5351c3655adc7ab255`. |
| Changed-path boundary | pass | Exactly the six paths listed below; zero gitlinks in the reviewed tree. |
| Pinned strict builds and tests | pass | Node v24.21.0 / npm 11.19.0; both exact strict commands exited 0, table below. |
| Retain all 765 R4 tests and goldens | pass | Full TAP names including suite ancestry compared with multiplicity; none missing; every original passes; 29 additions. All nine golden digest literals unchanged. |
| Changed existing tests justified | pass | Exact changed lines quoted below; direct input replay confirms conformance path change; generator replay confirms identical 600 pairs. |
| Packaged numbers | pass | All 152 fresh rows per required build match every non-timing field of r4.json / combined.json, not just totals. Both attribution builds independently match their 152-row references too. |
| Order invariance on measured cases | pass | All 76 paired candidate rows match verdicts, issue-code counts/hashes, and steps including refused charges/per-set step hashes. |
| Every changed acceptance verdict identified | pass | Eight small-limit rows; no default-limit change. An additional per-call check rules out swaps hidden by aggregate parity totals. |
| Fresh timings | pass | All samples, medians and wall timers retained. Timing conclusions are limited to these runs. |

The six candidate paths are `docs/contracts/records.md`, `src/contracts/canonical/lineage.ts`, `src/contracts/canonical/record-set.ts`, `test/canonical-conformance.test.mjs`, `test/canonical-lineage-budget.test.mjs`, and new `test/support/canonical/shortcut95.json`. No other candidate path differs from R4.

## Items 1–5: regression evidence inspected and executed

These verdicts cover source inspection and the specified test evidence within this aspect; they do not claim a complete independent proof of the graph algorithms.

| Item | Verdict | File/line and executed evidence |
|---|---|---|
| 1 / F1 grouping | pass | `src/contracts/canonical/lineage.ts:127` onward charges union/projection, SCC-member indexing, filtering, scans, root walks, compression and joins to the passed `Spend`; `join` uses component sizes. `test/canonical-lineage-budget.test.mjs:417` creates the six-fork/40-outside-parent grouping case; its passing assertions isolate grouping, stop in `groupOf`, establish that other work fits, and require both public entry points to reject. No exhaustion was accepted in the measured inputs. |
| 2 / F2 explanation | pass | Fixture `test/support/canonical/shortcut95.json` is committed. `test/canonical-lineage-budget.test.mjs:477` builds 95 records from it, catches `BudgetExceeded` with a `cycleThrough` stack, and checks the public default rejection in both orders. That test passed in the full strict run. |
| 3 / F3 undefined option | pass | `docs/contracts/records.md:274` explicitly equates undefined, empty and omitted options. `record-set.ts:133` uses the defaulting destructure; unchanged `budget.ts:2` remains 10,000,000. The success/identity and default-exhaustion tests at test line 579 passed for both public entry points. |
| 4 / mixed rollback | pass | `record-set.ts:338` records the relationship-error boundary before both cycle checks; lines 344–346 replace partial cycle findings on exhaustion. The mixed test at test line 504 passed in original, shuffled and revision-sorted forms: the sufficient control has dangling + derivation + two lineage findings; at limit 1,000 only dangling + one budget issue remain; derivation-only completes at that same limit. |
| 5 / canonical validation and caller paths | pass | `record-set.ts:90` sorts caller indexes by revision ID/content; relationships and both cycle checks use that order, with paths rebased at line 342. The 25 permutation tests passed, including ties, nested paths and parity sets. Fresh probe pair comparisons and exact small-limit crossings are invariant across 76 pairs; successful input-array identity is tested. |

## Exact strict checks

Clean separate local checkouts were asserted clean immediately before running `TESSERA_STRICT_RUNTIME=1 npm run check`. The script's offline install added nine vendored packages, typecheck and clean build succeeded, and 23 test files ran. Both TAP files report 13 suite nodes.

| Checkout | Exit | Tests | Pass | Fail | Cancelled | Skipped | Todo | TAP duration_ms | Command wall s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| R4 | 0 | 765 | 765 | 0 | 0 | 0 | 0 | 53347.633637 | 61.768871 |
| Candidate | 0 | 794 | 794 | 0 | 0 | 0 | 0 | 55325.970072 | 63.509434 |

`compare-results.py` parsed completed TAP test nodes rather than counting source `test()` calls. Names include suite ancestry, and Counter subtraction preserves repeated names. R4 765 / candidate 794; missing multiset `{}`; added multiplicities total 29; suite names unchanged. The full name lists, raw TAP, logs and summary are in `review/package/`.

## Every changed line of an existing test

The following is the complete existing-test diff, including the new import and extracted helpers. The remaining test-file hunk only appends new tests and is retained in `review/package/tests.diff`.

```diff
diff --git a/test/canonical-conformance.test.mjs b/test/canonical-conformance.test.mjs
index 28f7cd8..06ad353 100644
--- a/test/canonical-conformance.test.mjs
+++ b/test/canonical-conformance.test.mjs
@@ -46,11 +46,11 @@ test("a single version identity cannot resolve to two different models across re
   const resolved = sample("model-version");
   const second = { ...sample("model"), modelId: id("model", 9), revisionId: id("revision", 9) };
   const fork = { ...resolved, revisionId: id("revision", 10), previousRevisionId: resolved.revisionId, modelId: second.modelId };
   const set = [resolved, fork, second, sample("model")];
   assertIssue(validateRecordSet(set), "/1/modelId", "ambiguous-model");
-  assertIssue(validateRecordSet(set.toReversed()), "/3/modelId", "ambiguous-model");
+  assertIssue(validateRecordSet(set.toReversed()), "/2/modelId", "ambiguous-model");
 });
 
 test("sources can disagree on a shared membership and on a parent, independently of identical bytes", () => {
   const disputed = { sourceId: other.sourceId, status: "disputed" };
   const memberships = [membership, { ...membership, ...disputed }];
diff --git a/test/canonical-lineage-budget.test.mjs b/test/canonical-lineage-budget.test.mjs
index 27cad1e..362893f 100644
--- a/test/canonical-lineage-budget.test.mjs
+++ b/test/canonical-lineage-budget.test.mjs
@@ -1,7 +1,8 @@
 import assert from "node:assert/strict";
 import { createHash } from "node:crypto";
+import { registerHooks } from "node:module";
 import { test } from "node:test";
 import { DEFAULT_WORK_LIMIT, RecordValidationError, parseRecordSet, validateRecordSet } from "../dist/contracts/canonical/index.js";
 import { assertIssue, assertValid, deepFreeze, id, sample } from "./support/canonical/index.mjs";
 
 const S1 = id("source", 1);
@@ -107,27 +108,39 @@ test("R3 parity: increasing interlocked forks within budget", () => {
 
 test("R3 parity: 256 unrelated forks", () => {
   assertValid(validateRecordSet(unrelated(256)));
 });
 
-test("R3 parity: generated lineage and derivation sets", () => {
-  let state = 1;
-  const pick = (count) => {
+function seededPick(state) {
+  return (count) => {
     state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9 >>> 0;
     return (state >>> 8) % count;
   };
+}
+
+// Replay the same pairs for the digest and permutation checks without sharing PRNG state.
+function* parityPairs() {
+  const pick = seededPick(1);
   const others = (self, count, most) => range(count).map((n) => n + 1).filter((n) => n !== self && pick(count) < most);
-  const results = { lineage: [], derivation: [] };
   for (let run = 0; run < 600; run++) {
     const nodes = 3 + pick(5);
-    results.lineage.push(validateRecordSet(lineageSet(range(2 + pick(6)).map(() => range(1 + pick(3)).map(() => {
+    const lineage = lineageSet(range(2 + pick(6)).map(() => range(1 + pick(3)).map(() => {
       const child = 1 + pick(nodes);
       const parents = others(child, nodes, 1);
       return [child, ...(parents.length ? parents : [child % nodes + 1])];
-    })))));
-    results.derivation.push(validateRecordSet(derivationSet(range(nodes).map((n) => range(1 + pick(3)).map(() =>
-      others(n + 1, nodes, 2).map((parent) => [parent, pick(4) ? S1 : S2, pick(8) ? "asserted" : "disputed"]))))));
+    })));
+    const derivation = derivationSet(range(nodes).map((n) => range(1 + pick(3)).map(() =>
+      others(n + 1, nodes, 2).map((parent) => [parent, pick(4) ? S1 : S2, pick(8) ? "asserted" : "disputed"]))));
+    yield { run, lineage, derivation };
+  }
+}
+
+test("R3 parity: generated lineage and derivation sets", () => {
+  const results = { lineage: [], derivation: [] };
+  for (const { lineage, derivation } of parityPairs()) {
+    results.lineage.push(validateRecordSet(lineage));
+    results.derivation.push(validateRecordSet(derivation));
   }
   const summary = (list) => ({ accepted: list.filter(({ valid }) => valid).length,
     issues: list.flatMap(({ errors }) => errors).length, digest: digest(list.map(({ valid, errors }) => ({ valid, errors }))) });
   assert.deepEqual({ lineage: summary(results.lineage), derivation: summary(results.derivation) }, {
     lineage: { accepted: 319, issues: 882, digest: "a7b54944c10ad2f3" },
```

Judgment on `test/canonical-conformance.test.mjs:51`: justified. Input is exactly `set = [resolved, fork, second, sample("model")]` constructed by the quoted test. Canonical revision order establishes the revision-2 model first; revision 10 is the conflicting fork. Reversal puts that fork at caller index 2. Fresh `conformance-path.mjs` assertions reproduced R4 forward `/1`, reverse `/3`; candidate forward `/1`, reverse `/2`, always with `ambiguous-model`. The old reversed path designated revision 2 under encounter ordering. This changes the expected record location for the requested canonical-order behavior, not whether the conflict is detected. Exact input, issues and referenced records are saved in `conformance-path.json`.

Judgment on `test/canonical-lineage-budget.test.mjs:113–141`: justified. The PRNG still starts at 1 for each traversal, retains the same recurrence and draw order, and builds lineage then derivation for each of 600 iterations. Extracting `seededPick`, adding `parityPairs`, yielding the two inputs, and moving validations into the consumer enable replay for new permutation tests. The assertion body, accepted counts, issue totals and expected digest strings are unchanged. The added `registerHooks` import at line 3 supports new meter tests. `audit-test-sources.mjs` executed the actual old and new generator source with validation replaced only by input capture, using the unchanged R4 fixture helpers, and compared the full ordered JSON byte-for-byte: 1,200 inputs / 600 pairs equal, SHA256 `a43d1fe1074bc5c037453d6a76a1e2a468e6833fb5a1665613c7d9762ae1fde8` for each.

Every golden digest literal in the modified test is unchanged, in order and with multiplicity: `c9281b79044ce9cb`, `adb05e0c93c0078d`, `709c457914d081f4`, `4ee96d85eda642a6`, `5885367ec6249096`, `bea3c5e3d1b7040a`, `5b18b78c673f4d94`, `a7b54944c10ad2f3`, `f77338de61912129`. The other modified test contains no digest literal; all other test/fixture contents carrying golden digests are unchanged by the candidate diff.

## Fresh probe reproduction and timing

`measure/probe.mjs` was inspected and run on both strict builds. Its count process observes the actual `spent += steps` before the existing throw, separately from clean timing calls; input hashes and result hashes are checked. Each timing row has two warmups and five measured calls, with the median reported; parity rows each time 600 independently budgeted validations. Requested steps include the refused charge on exhaustion; they are not the work needed for a decision.

| Build | Probe exit | Rows | Sum of row medians ms | Probe wall s | Non-timing mismatches to packaged JSON |
|---|---:|---:|---:|---:|---:|
| R4 | 0 | 152 | 5818.204938 | 50.400141 | 0 |
| F1 only | 0 | 152 | 5901.025036 | 50.458031 | 0 |
| Ordering only | 0 | 152 | 5801.790005 | 49.852126 | 0 |
| Candidate | 0 | 152 | 5846.886656 | 49.719912 | 0 |

All 304 required rows match **every** non-timing field of their packaged reference: fixture identity, parameters, input hash, caller order, limit, set/record counts, verdicts, issue counts, result/code hashes, exact steps and crossing details or ordered parity-charge hashes. The additional 304 attribution rows match their references too. Their offline installs and builds each exited 0; the F1-only hybrid changes only lineage.ts and the ordering-only hybrid only record-set.ts on R4.

`review/package/measurement-comparison.md` contains all 152 paired step counts and fresh R4/candidate medians. `review/package/attribution-comparison.md` contains all 152 four-build rows, showing F1 alone, ordering alone, and ordering after F1. The raw `*-probe.json` files retain all five timing samples. Representative default-limit movements are below; sums denote 600 parity sets. Ordering-after-F1 can interact with union root walks, so it is not always equal to ordering alone.

| Case / order | R4 steps | F1-only | Order-only | Candidate | F1 delta | Order after F1 delta |
|---|---|---|---|---|---|---|
| diamondChain {"count":1} / original | 188 | 278 | 188 | 278 | 90 | 0 |
| diamondChain {"count":9} / original | 2414190 | 2414592 | 2414190 | 2414592 | 402 | 0 |
| diamondChain {"count":10} / original | >10000000 (request 10000002) | >10000000 (request 10000003) | >10000000 (request 10000002) | >10000000 (request 10000003) | unknown (exhausted) | unknown (exhausted) |
| interlocked {"holes":2,"pigeons":3} / original | 426 | 518 | 426 | 518 | 92 | 0 |
| interlocked {"holes":2,"pigeons":2} / shuffle | 176 | 229 | 154 | 203 | 53 | -26 |
| interlocked {"holes":6,"pigeons":6} / original | 25896 | 26757 | 25896 | 26757 | 861 | 0 |
| interlocked {"holes":7,"pigeons":8} / shuffle | >10000000 (request 10000006) | >10000000 (request 10000005) | >10000000 (request 10000005) | >10000000 (request 10000004) | unknown (exhausted) | unknown (exhausted) |
| interlocked {"holes":8,"pigeons":9} / shuffle | >10000000 (request 10000003) | >10000000 (request 10000007) | >10000000 (request 10000007) | >10000000 (request 10000005) | unknown (exhausted) | unknown (exhausted) |
| unrelated {"count":32} / original | 640 | 1408 | 640 | 1408 | 768 | 0 |
| unrelated {"count":32} / shuffle | 640 | 1408 | 640 | 1408 | 768 | 0 |
| unrelated {"count":256} / shuffle | 5120 | 11264 | 5120 | 11264 | 6144 | 0 |
| boundary {"name":"explanation"} / original | 521 | 650 | 521 | 650 | 129 | 0 |
| boundary {"name":"singles"} / original | 8 | 39 | 8 | 39 | 31 | 0 |
| boundary {"name":"derivation"} / original | 4 | 4 | 4 | 4 | 0 | 0 |
| boundary {"name":"derivation forks"} / original | 11 | 11 | 11 | 11 | 0 | 0 |
| boundary {"name":"dangling"} / original | 8 | 39 | 8 | 39 | 31 | 0 |
| boundary {"name":"one"} / original | 20 | 44 | 20 | 44 | 24 | 0 |
| parity {"kind":"lineage","seed":1} / original | 184927 sum | 240967 sum | 184927 sum | 240967 sum | 56040 | 0 |
| parity {"kind":"lineage","seed":1} / shuffle | 190798 sum | 246818 sum | 184927 sum | 240967 sum | 56020 | -5851 |
| parity {"kind":"derivation","seed":1} / original | 60870 sum | 60870 sum | 60870 sum | 60870 sum | 0 | 0 |
| parity {"kind":"derivation","seed":1} / shuffle | 60870 sum | 60870 sum | 60870 sum | 60870 sum | 0 | 0 |

In particular, unrelated forks rise from 20 to 44 steps per fork, entirely from F1. Shuffled interlocked(8,8) moves 67,257 → 69,192 → 107,263: +1,935 F1 and then +38,071 ordering; ordering alone moves it to 105,348 (+38,091). Default original-order parity lineage sums move 184,927 → 240,967 (+56,040 F1); shuffled sums move 190,798 → 246,818 → 240,967. Derivation parity sums stay 60,870. No default-limit acceptance verdict changed.

## Every changed verdict, and changed code counts

Across all 152 rows there are exactly eight acceptance changes; all go from accepted to `valid: false` with exactly one `validation-budget-exceeded` issue. These are fail-closed consequences of newly counted work. No candidate exhaustion accepts. Default-limit rows have no acceptance changes. The additional `check-per-call-verdicts.py` ran the same count fixtures with a per-result validity capture, checked all 2548 calls per build (including each parity set), and found these same eight changes and zero default per-call changes; aggregate parity totals do not hide acceptance swaps.

| Row (zero-based) | Exact probe input | Order | Limit | R4 verdict / steps | Candidate verdict / refused total | Fresh R4 ms | Fresh candidate ms |
|---:|---|---|---:|---|---|---:|---:|
| 65 | boundary {"name":"accepted"} | original | 80 | true / 80 | false / >80 (request 82) | 0.220032 | 0.169997 |
| 66 | boundary {"name":"accepted"} | original | 81 | true / 80 | false / >81 (request 82) | 0.178374 | 0.185944 |
| 70 | boundary {"name":"accepted"} | shuffle | 80 | true / 80 | false / >80 (request 82) | 0.166357 | 0.163837 |
| 71 | boundary {"name":"accepted"} | shuffle | 81 | true / 80 | false / >81 (request 82) | 0.183697 | 0.162351 |
| 141 | boundary {"name":"one"} | original | 20 | true / 20 | false / >20 (request 21) | 0.088457 | 0.116213 |
| 142 | boundary {"name":"one"} | original | 21 | true / 20 | false / >21 (request 22) | 0.090034 | 0.119315 |
| 146 | boundary {"name":"one"} | shuffle | 20 | true / 20 | false / >20 (request 21) | 0.113708 | 0.156234 |
| 147 | boundary {"name":"one"} | shuffle | 21 | true / 20 | false / >21 (request 22) | 0.088507 | 0.114526 |

The exact inputs are frozen by the probe: `boundary accepted` is `unrelated(4)` and `boundary one` is `unrelated(1)`; `unrelated(n)` creates n independent forks `(2k+1 → 2k+2 | 2k+2 → 2k+1)` through its embedded `lineageSet` builder. Shuffle is the probe's descending Fisher–Yates with LCG seed `0x5eed` reset per set. Full records, IDs, options and input hashes are reproducible from the unchanged `measure/probe.mjs`; raw JSON rows identify each SHA256.

There are 27 newly exhausted rows (45 → 72 rows with budget issues), all at small limits. The complete list of additional code-multiset differences is:

| Input | Order | Small limits where codes differ |
|---|---|---|
| boundary accepted | both | 80, 81 |
| boundary search | original | 426, 427 |
| boundary search | shuffle | 422, 423, 425, 426, 427 |
| boundary explanation | both | 521, 522 |
| boundary singles | both | 8, 9 |
| boundary dangling | both | 8, 9 |
| boundary one | both | 20, 21 |

For search/explanation/singles, lineage findings become a budget finding while verdict remains false; dangling retains its unrelated dangling-reference. Derivation controls have no code changes. Two default-limit shuffled parity rows also change code totals: lineage 879 → 882 and derivation 1,007 → 1,039, equal to their original-order controls in the candidate. Their acceptance totals and individual acceptance verdicts do not change. Those 27 + 2 = 29 rows are all code-multiset differences; complete before/after dictionaries are in `measurement-comparison.json`. All 76 original/shuffled pairs in the candidate agree on codes and charges, including refused charges.

## Findings and unsuccessful diagnostic attempts

**No findings** of severity high, medium or low in this package/measurement review; no candidate fix patches. No reproducible behavioral failure remained in the checks covered above.

Two auxiliary invocations were unsuccessful and were not candidate test failures:

- The first `node review/package/audit-test-sources.mjs` exited 1 because it imported candidate `test/support/canonical/index.mjs:5` before candidate npm installation had completed: `ERR_MODULE_NOT_FOUND`, cannot find package `ajv` (Node resolver `package_json_reader:331`). The audit was repaired to import the unchanged, already-installed R4 helper for both inputs. Its re-run exited 0 and produced the exact-input/golden comparison above.
- `sha256sum -c SHA256SUMS` from the goal root exited 1: `sha256sum: SHA256SUMS: No such file or directory`. The successful package check ran inside `candidate/` and passed all eight entries. The report's “that directory's parent” can refer to `measurements/`, whose parent is `candidate/`; no checksum defect is asserted.

## Delivered files and commands

Only `review/package/**` and the named `artifacts/goal/batches/r5-review/items/package/result.md` were written for delivery. Test checkouts, dependencies and generated probe instrumentation live in the exempt `test/scratch/package/`. Candidate source and delivery files remain unchanged. Review source/scripts/evidence are left untracked; nothing was committed, pushed, merged or opened as a PR.

The exact verification commands and subprocess argument arrays are preserved in `initial-commands.sh`, `verify-package.sh`, `run-builds.py`, `audit-test-sources.mjs`, `conformance-path.mjs`, `run-probes.py`, `compare-results.py`, `reproduce-attribution.py`, `check-per-call-verdicts.py`, `write-review.py`, and `final-check.py`, all under `review/package/`. `commands.md` lists their order and the diagnostic failures. `checksums.log`, `bundle.log`, `fsck.log`, `ids.log`, `base-parent.log`, `paths.log`, `patch.log`, `upstream.log`, `gitlinks.log`, `source.diff`, `tests.diff`, both `*-check.log` / `*-tests.tap`, and the JSON/table outputs record the actual outcomes. The generator and conformance replay commands exited 0; `compare-results.py` exited 0 with no missing names, zero reference mismatches, and zero candidate order mismatches. The per-call check exited 0. Final report/evidence assertions are recorded in `final-check.log`.

## Limits / not checked

I did not author candidate code or rely on earlier report claims as evidence. I did not perform a full independent correctness proof of lineage/derivation, an exhaustive arbitrary-input search, a separate attack on tie-key resource use, or a full audit of persistence/API/workflows/Hub/network/blockchain/schema/identity functionality. Other review aspects can cover those. I did not compare the reconstructed shortcut95 with the unavailable original goal-3863 review; I verified the committed fixture and its executed assertions. Strict tests run only on the pinned Linux runtime here. The budget limits counted cycle work, not schema validation, sorting, preparation, wall time or memory. Crossing totals do not establish decision cost. Timing samples are scheduling/JIT-sensitive and are not a performance guarantee or a demonstrated speedup. Upstream was observed at R4 at the time of the read; future branch movement was not checked. No hosted CI result is claimed.
