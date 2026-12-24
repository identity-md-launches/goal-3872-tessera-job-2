# Independent R5 findings review

**Overall verdict: pass with findings.** I reviewed commit
`0bc39f0d18465e90c2739d388eb79d81f211bcc0`, tree
`4d1f89be535e9a598dfa95fe35405c99b060f444`, with sole parent
`727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f`. A clone of the supplied
bundle established those three IDs before review. Node was `v24.21.0`; npm was
`11.19.0`. This is a local review, not hosted CI.

I added this `REVIEW.md` and the three scripts `probe.mjs`, `compare.mjs` and
`reproduce.mjs` under `review/findings/`. I changed no candidate file. The
scripts reproduce the measurements and assertions below from built scratch
checkouts.

## Requirements and regression sensitivity

| Requirement | Verdict and evidence | Candidate test; would it fail if broken? |
| --- | --- | --- |
| 1. Count grouping and join by size | **Pass.** `lineage.ts:64-73,127-186` charges union construction, SCC graph projection and member indexing, projected heads and parents, root walks and compression, joins and group collection to the passed `spend`. `join` attaches the smaller root to the larger at lines 157-164. My 74-record reproduction has 3,006 total steps; older charged work uses 1,364, while a `groupOf` charge requests step 2,187 at limit 2,186. The public validator and parser reject. | `budget: grouping work alone exhausts the budget and never accepts` (`test/canonical-lineage-budget.test.mjs:417`). **Yes** for missing grouping charges or acceptance at that boundary. It does not directly test the size heuristic; the code inspection establishes that part. |
| 2. Bounded explanation fixture | **Pass.** `test/support/canonical/shortcut95.json` is in the commit. My separate load of its 95-record set threw `BudgetExceeded` from `cycleThrough` at the default and public validation returned only the root budget issue. | `budget: shortcut95 exhausts the default during cycle explanation` (`test/canonical-lineage-budget.test.mjs:477`). **Yes** if the fixture is absent, explanation decides within the limit, or the throw moves out of `cycleThrough`. |
| 3. Undefined option | **Pass.** `docs/contracts/records.md:274-279` says omission, `{}` and `{ workLimit: undefined }` select the 10,000,000 default. The implementation uses a destructuring default in `record-set.ts:133`. My three-option reproduction agreed on acceptance and default-budget rejection. | `budget: omitted options, {} and { workLimit: undefined } select the same default` (`test/canonical-lineage-budget.test.mjs:579`). **Yes** for a runtime default regression; **no** for deleting only the documentation sentence. I checked the sentence directly. |
| 4. Mixed-set rollback | **Pass.** `record-set.ts:338-346` stores the pre-cycle error count, then removes all unfinished cycle issues on `BudgetExceeded`. My 55-record set has one dangling predecessor and a two-artifact derivation cycle. At a sufficient limit it reports `dangling-reference`, `derivation-cycle`, two `lineage-cycle` issues. At 1,000 it reports only `dangling-reference` and `validation-budget-exceeded`; derivation alone finishes under 1,000. | `budget: lineage exhaustion rolls back a completed derivation cycle in a mixed set` (`test/canonical-lineage-budget.test.mjs:504`). **Yes** if the earlier cycle issue remains or the unrelated issue disappears. |
| 5. Record order | **Pass with note N1.** `record-set.ts:71-105,150-156,336-355` sorts individually valid records by revision ID and a property-order-independent content key, validates relationships and cycles in that view, and maps cycle paths to caller indexes. Across 76 original/shuffled probe pairs, R5 had zero step-charge or verdict/code-multiset differences; R4 had 23 step-charge differences. My mixed set kept logical issue paths under reverse and shuffle. | `permutations: diamondChain(...)`, `permutations: interlocked(...)`, `permutations: generated lineage`, `permutations: generated derivation`, and nested/duplicate cases (`test/canonical-lineage-budget.test.mjs:334-415`). **Yes** for the measured fixture verdicts, code multiplicities, steps and caller paths. They sort codes, so they would **not** catch an error-list ordering difference alone. |

Additional constraint verdicts: **pass** for unchanged 10,000,000 default,
fail-closed exhaustion, no rewritten lineage search or derivation algorithm,
Job 2-only source scope, and retention of the original 765 test cases;
**pass with finding L1** for R4 documentation continuity.

The candidate changes only six Job 2 paths: `docs/contracts/records.md`,
`src/contracts/canonical/lineage.ts`, `src/contracts/canonical/record-set.ts`,
`test/canonical-conformance.test.mjs`, `test/canonical-lineage-budget.test.mjs`,
and `test/support/canonical/shortcut95.json`. `derivation.ts` is unchanged;
lineage's search and derivation algorithms are unchanged. `budget.ts` is
unchanged and still exports 10,000,000. The size-based union and canonical
ordering are local changes required by this review. No submodule entry occurs
in the candidate tree. `git diff --check HEAD^ HEAD` returned 0.

The only edited original test expectation is
`test/canonical-conformance.test.mjs:51`: the reversed set's `ambiguous-model`
path changes from `/3/modelId` to `/2/modelId`. Under revision order, the
conflicting revision 10 is the third record in that caller array (index 2),
which justifies the new expected path. The other 765 tests remain present;
the candidate adds 29 tests.

## Findings

**L1 — low, documentation omission; `docs/contracts/records.md:267-270`.**
Input to reproduce: compare R4 `docs/contracts/records.md:267-275` with the
candidate's lines 267-292. R4 explicitly says the same array and limit give
the same result on every machine. Expected under the instruction to preserve
still-true R4 statements: that cross-machine determinism statement remains.
Observed: R5 instead says steps are independent of elapsed time and describes
record permutation invariance, but contains no cross-machine result statement.
The changed source uses a UTF-16 comparison and counted steps; I found no
changed code that would make the old assertion false for JSON records. This is
an omission of an explicit guarantee, not a demonstrated runtime divergence.
No test checks this prose. A one-sentence restoration after line 269 would
address it.

**N1 — note, ordered errors on individually invalid records;
`src/contracts/canonical/record-set.ts:140-148`.** Input:
`a = {recordType:"model"}` and
`b = {recordType:"source",schemaVersion:"1",sourceId:"bad",revisionId:1,sourceType:"unknown"}`.
Run `validateRecordSet([a,b])` and `validateRecordSet([b,a])`. If "issue
codes" means an *ordered sequence* for even schema-invalid records, the
sequences should match. Observed sequences were respectively four `required`,
`pattern`, `type` and `pattern`, `type`, four `required`. Both verdicts were
invalid and the code multisets matched. The function returns before invoking
either cycle check for these inputs. The
candidate explicitly leaves individually invalid issues in caller order
(`record-set.ts:126`); its permutation tests use sorted code multisets. I
treated requirement 5's issue codes as a multiset. The stated shuffled budget
and parity fixtures contain individually valid records.

No high or medium finding arose, so no `fix-<n>.patch` is needed. I found no
other failure in the cases checked.

## Reproduced counts and timings

The four probe builds were R4, R4 with only candidate `lineage.ts` (**F1**),
R4 with only candidate `record-set.ts` (**Order**), and the complete candidate
(**R5**). All used the same fixture hashes, limits and Node version. An
exhausted row reports its *requested crossing charge*, not steps to a known
decision. Parity entries are sums over 600 validations.

| R4 regression input | R4 steps | F1 steps | Order steps | R5 steps | R4 median ms | R5 median ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Diamond 1, original | 188 | 278 | 188 | 278 | 0.880 | 0.898 |
| Diamond 9, original | 2,414,190 | 2,414,592 | 2,414,190 | 2,414,592 | 75.100 | 79.841 |
| Diamond 12, original crossing | 10,000,004 | 10,000,007 | 10,000,004 | 10,000,007 | 285.254 | 314.505 |
| Interlocked 6 holes, 7 pigeons, shuffled | 5,806,853 | 5,808,005 | 5,807,286 | 5,808,418 | 108.932 | 149.171 |
| Interlocked 8 holes, 8 pigeons, shuffled | 67,257 | 69,192 | 105,348 | 107,263 | 4.077 | 7.004 |
| Unrelated 256, original | 5,120 | 11,264 | 5,120 | 11,264 | 4.816 | 8.060 |
| Parity lineage, original | 184,927 | 240,967 | 184,927 | 240,967 | 109.932 | 120.046 |
| Parity lineage, shuffled | 190,798 | 246,818 | 184,927 | 240,967 | 108.993 | 107.897 |
| Parity derivation, shuffled | 60,870 | 60,870 | 60,870 | 60,870 | 64.566 | 63.134 |

Thus the isolated F1 charge adds 6,144 steps to 256 unrelated forks and
56,040 to original-order lineage parity. Isolated ordering adds 38,091 to the
shuffled 8/8 interlocked case (67,257 to 105,348); after F1 it adds 38,071
(69,192 to 107,263). Ordering brings shuffled lineage parity down to the
original 184,927 R4 steps, or 240,967 with F1. Derivation parity step counts
do not move, though shuffled issue multiplicity becomes the original's 1,039
`derivation-cycle` findings instead of R4's 1,007. The R5 8/8 and parity
step counts are the same in both orders. All 39 original-order default result
hashes matched R4. Across all 152 probe rows, 27 more exhausted under R5;
eight previously valid rows became budget rejections: the `accepted` boundary
case at limits 80 and 81 and the `one` boundary case at limits 20 and 21,
each in both orders. None became accepted because of exhaustion.

The timed probe used two warmups and five measured calls per row. The sum of
152 row medians was 3,289.124 ms for R4 and 3,464.399 ms for R5 on this run.
Those sums include early exits and do not establish a general performance
change. The strict check's Node test duration was 58,914.746 ms (R4) and
57,264.903 ms (R5), also on this machine.

## Commands and outcomes

| Check | Exact command or operation | Result |
| --- | --- | --- |
| Identity | `git clone -q candidate/tessera-r5.bundle test/scratch/tessera`; `git -C test/scratch/tessera checkout -q tessera-r5`; `git -C test/scratch/tessera rev-parse HEAD HEAD^{tree} HEAD^` | Clone warned that the bundle has no remote HEAD, so explicit checkout was needed. Checkout 0; all three IDs matched the header. Bundle advertises one ref, `refs/heads/tessera-r5`. |
| Source scope | `git -C test/scratch/tessera diff --name-status HEAD^ HEAD`; `git -C test/scratch/tessera diff --check HEAD^ HEAD`; `git -C test/scratch/tessera ls-tree -r HEAD` | Six paths above; diff check 0; zero mode-160000 entries. |
| R4 baseline | `TESSERA_STRICT_RUNTIME=1 npm run check` in `test/scratch/tessera-r4` | Exit 0; offline install 9 packages; typecheck/build 0; 23 test files, 765 tests, 765 pass, 0 fail/skipped/cancelled/todo. |
| Candidate | `TESSERA_STRICT_RUNTIME=1 npm run check` in `test/scratch/tessera` | Exit 0; offline install 9 packages; typecheck/build 0; 23 test files, 794 tests, 794 pass, 0 fail/skipped/cancelled/todo. |
| Isolated builds | `npm ci --offline --ignore-scripts --no-audit --no-fund && npm run build` in each of `test/scratch/tessera-f1`, `test/scratch/tessera-order` | Exit 0 for each; 9 packages installed and TypeScript build succeeded in each. Only one candidate source file was overlaid in each. |
| Timed probes | `node review/findings/probe.mjs test/scratch/tessera-r4 r4 > test/scratch/r4-review-probe.json`; same command with `test/scratch/tessera r5 > test/scratch/r5-review-probe.json` | Exit 0 each; 152 rows each, 39 default input/order pairs, five timing samples per row. |
| Isolated counts | `node review/findings/probe.mjs test/scratch/tessera-f1 f1 --count > test/scratch/f1-review-count.json`; same with `test/scratch/tessera-order order --count > test/scratch/order-review-count.json` | Exit 0 each; 152 rows each. |
| Comparison | `node review/findings/compare.mjs test/scratch/r4-review-probe.json test/scratch/f1-review-count.json test/scratch/order-review-count.json test/scratch/r5-review-probe.json` | Final exit 0; 76 R5 order pairs agree on counted charges and code/verdict hashes, 23 R4 pairs differ in charges. 39/39 original default result hashes match; 27 new exhaustion rows, 8 validity changes. |
| Focused independent cases | `node review/findings/reproduce.mjs test/scratch/tessera` | Final exit 0; 74-record grouping, 95-record shortcut, 55-record mixed set, three default-option forms, reverse and shuffle paths passed all assertions. |
| Review script syntax | `node --check review/findings/probe.mjs && node --check review/findings/compare.mjs && node --check review/findings/reproduce.mjs` | Exit 0; all three scripts parsed. |

During harness development, an initial `compare.mjs` run exited 1 at its then
line 32: it assumed adjacent probe rows were original/shuffle, whereas limit
variants are grouped per order. I changed the script to pair by fixture,
parameters and limit and reran it successfully. A preliminary `reproduce.mjs`
run reused mutable source objects across fixture builders and printed an
extra dangling-reference after mutating the mixed set. Cloning the mixed input
removed that contamination; the final run above passed with only the expected
codes. The first clone command's immediate `rev-parse HEAD` failed because the
bundle has no remote HEAD; checking out its named ref resolved that. None of
these was a candidate content failure.

## Limits

I did not run hosted CI or use an upstream write. I did not enumerate every
possible JSON record set or test other Node/npm versions. The work limit
covers the named cycle checks, not schema validation, canonical sorting, input
size, memory or wall time. I did not prove cross-machine determinism by running
on a second machine. The probe's step meter observes the built budget function
and includes the refused final charge; a crossing does not reveal the steps a
completed decision would have needed.
