# Tessera R5 caller review

**Fail on requirement 5.** Four individually valid records produce two ordered keyword sequences under permutation. Both public functions reject every permutation. I found no change to runtime exports or public types and no out-of-scope files.

I cloned the supplied bundle into `test/scratch/r5` and checked the following before building.

- The only advertised ref is `refs/heads/tessera-r5`. Commit `0bc39f0d18465e90c2739d388eb79d81f211bcc0` has tree `4d1f89be535e9a598dfa95fe35405c99b060f444`.
- Its only parent is `727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f`. I built that parent separately in `test/scratch/r4`.

| Requirement | Caller verdict | Evidence |
|---|---|---|
| 1. Grouping | Pass with findings | R5 stopped in groupOf at 5,120 steps allowed. The additional single-head union charge is outside grouping (F2 below). |
| 2. Explanation | Pass | Both orders of shortcut95 exceeded the default inside cycleThrough. No other issue survived. |
| 3. Undefined limit | Pass | Both APIs matched omission, empty options and explicit 10,000,000. The guide states the runtime rule correctly. See the unchanged consumer type caveat below. |
| 4. Mixed set | Pass | At 1,000, only the dangling predecessor and root budget issue survived. |
| 5. Order and paths | Fail | F1 breaks the promised keyword order. F3 and F4 qualify the documentation and path guarantees. |
| Scope and interface | Pass | Six changed paths, 44 runtime names unchanged, 18 declaration files equivalent after comment removal. |

## Findings

### F1 · Medium · Equal-content records can reorder different issue codes

`src/contracts/canonical/record-set.ts:44,86–99,122–125,250`. Run `node review/callers/tie.mjs r4 r5 fixed`. Use R4's `fixtures/canonical/change/valid/correction.json` as C. Set C.assertedAt.sourceId to the R4 helper's id("source",2), scope to "whole-record", targetRevisionId to the minimal model M's revisionId and delete evidenceRevisionIds. Let T be Object.fromEntries(Object.entries(C).reverse()). Let A be the minimal artifact with artifactId set to C.sourceId. Compare [C,T,A,M] with [T,C,A,M], options omitted. Only the array positions change between calls.

All four pass individual validation. Expect identical ordered keywords per lines 122–125. Both R4 and R5 start with duplicate-id on /1/revisionId and /1/changeId. Then [C,T,A,M] yields wrong-kind, dangling-reference, dangling-reference, wrong-kind. Swapping C and T yields dangling-reference, wrong-kind, wrong-kind, dangling-reference. The outer sourceId names an artifact and assertedAt/sourceId is absent from the set. The sort key ignores property order while sourceReferences uses Object.entries. The same two sequences split 12/12 across all 24 permutations in each build. parseRecordSet throws with the same issues as validation. The verdict and code multiset were stable. This is a missed R5 guarantee, already reproducible on R4.

**Tested fix** in `review/callers/fix-1.patch` against the reviewed commit. After equal revision and content keys only, compare cached JSON layouts before using the caller index. This distinguishes the existing field traversal orders without changing field traversal for other records. In a separate clone all 24 produced the first sequence and the strict check passed all 794 tests. The patch adds serialization work on content ties, outside the cycle budget. It leaves the candidate untouched.

### F2 · Low · Single-head cycle checking also charges the second union

`src/contracts/canonical/lineage.ts:64–67,129,463`. Run compare.mjs case `singles@35`, R4 lineageSet([[[1,2]],[[2,1]]]) in either order with {workLimit:35}. R4 reports lineage-cycle in 8 steps. With only grouping added, 8 + 27 = 35 would still decide it. R5 gives validation-budget-exceeded, then reports lineage-cycle at 39. Direct checkLineage charge attribution on this exact set gave R4 SCC 4 and closing traversal 4. R5 gave grouping 27, SCC 4, a further unionOf 4 **after** cyclicGroups returned, and closing traversal 4. The first union builds the grouping graph. Rebuilding the graph for closingEdges after grouping is separate work. Neither charging grouping nor sorting records requires that extra four-step change. It remains fail-closed. The guide's broad graph-work description allows counting it, but it exceeds the requested grouping delta.

### F3 · Low · Guide omits the individual-error ordering exception

`docs/contracts/records.md:213–215,288–292` and `src/contracts/canonical/record-set.ts:126,138–150`. Run compare.mjs case `invalid` with [null,{...sample("model"),trusted:true},sample("model-version")] and its reverse. Expect the guide to scope canonical ordering to the relationship and cycle stages and say invalid members stay in caller order. The guide says validation uses a canonical order without this qualification. Both builds actually give type /0 then additionalProperties /1/trusted, reversed to additionalProperties /1/trusted then type /2. Zero steps, no dangling model. The code comment correctly describes this behavior. The multiset is unchanged. Keep this R4 behavior and clarify the guide.

### F4 · Low · A colliding revision can give a predecessor issue to a record without a predecessor

`src/contracts/canonical/record-set.ts:117,158–162,348–353`. In compare.mjs `tieCycle`, append the minimal source with revisionId replaced by the minimal model's revisionId to R4 `sets/invalid/predecessor-cycle.json`, then reverse the four records. Expect predecessor-cycle to identify records whose predecessor links form the cycle. The source at index 0 has no previousRevisionId. R4 reversed gives duplicate-id /3/revisionId and wrong-kind /2/previousRevisionId. R5 reversed gives duplicate-id /0/revisionId and predecessor-cycle at /3, /0, /2, /1, each with suffix /previousRevisionId. This includes the missing source field. R4 original also points to the source at /3. Both builds use the first revision representative for lookup and then report every record with a member ID. Requirement 5 explains the change of representative. The over-reporting predates R5. The comment that records are never chosen between needs qualification for diagnostics on duplicate IDs. No acceptance change.

## Caller-visible differences

All case names below are exact builders or fixture stems in `review/callers/compare.mjs`. R4 visits array positions. R5 sorts indexes by UTF-16 revisionId, then lexicographically by recursively key-sorted JSON content for equal IDs, then by caller index. R5 uses this order for first-seen maps, relationship checks, cycle inputs and predecessor reporting. It keeps the original array. All changes in diagnostic selection, multiplicity, messages, parameters and order below follow requirement 5, subject to the findings above. Requirement 1 changes whether graph diagnostics fit. It does not choose the record blamed.

Both versions first check members in caller order, including holes. Any member failure returns only those issues. On individually valid sets, both emit in phases. First come revision and subject duplicates, then per-record relationship checks including artifact/revision collisions, then derivation followed by lineage or one root budget issue, finally predecessor cycles. There is no final path sort. Within a record, field and nested array traversal stayed the same. Both path and instancePath use caller indexes. R5 maps the first segment of graph paths back from the sorted view. A missing member property can have its containing object as instancePath. Root errors have no index.

| Finding | Which record or field is named | Observed comparison |
|---|---|---|
| duplicate-id on revision | All after the first representative, on revisionId | Reversed duplicate-revision-id [source,model] goes from /1 on model to /0 on source. Equal copies in identical still flag /1 for both revisionId and modelId. |
| duplicate-id on subject | Later first revisions of that kind or repeated changes, on their own ID | Reversed duplicate-subject-id goes from /1/modelId to /0/modelId. In change the later array item /3/changeId becomes /2/changeId because revision 39 sorts before the fixture revision. |
| duplicate-id across kinds | Each subject whose kind differs from the first kind, using its own field | Reversed subject-of-two-kinds goes from /1/modelId (already an artifact) to /0/artifactId (already a model). An opaque artifact ID equal to a revision always flags the artifact, /1/artifactId reversed. |
| ambiguous-model | Each resolved version disagreeing with the first resolved model, on modelId | Reversed ambiguous moves /3 to /2 and params.model changes from model 9 to 1. Reversed majority changes one /4 report into /3 and /2. The conformance test change at line 51 matches the observed fork at /2. |
| dangling-reference | Referring record, exact missing field | Reversed dangling-model-version keeps /1/memberships/0/modelVersionId. In reversed multi the /3/previousRevisionId issue now precedes the wrong-kind issue. |
| wrong-kind | Referring field or pin | Reversed wrong-kind-model keeps /0/modelId. Reversed cross loses wrong-kind /0/modelId because model wins over artifact. Reversed tiePin loses wrong-kind /0/previousRevisionId because model wins over source. |
| wrong-subject | Referrer with mismatched subject on an exact revision | Reversed predecessor-of-other-subject keeps /0/previousRevisionId. Reversed tieSubject loses that issue when model 1 wins the duplicate revision. |
| consistency | Record making the inconsistent claim | In change the /scope/1 and /scope/2 pairs move from records 2,3 to 3,2. Reversed coverage still names assessment /2/entries/{0,1}/entryKey. Reversed occurrence still names transformation /3/occurrences/0/occurrenceRevisionId. |
| predecessor-cycle | All records with member IDs, on previousRevisionId | Reversed predecessor-cycle changes index order 0,1,2 to 2,1,0. See F4 for a duplicate. |
| derivation-cycle | Selected artifact edge, derivedFrom/item/artifactId | Reversed deriv goes from /3 to /2 at item 0. Reversed optional stays /3. |
| lineage-cycle | Selected assertion parent, parents/item/modelId or modelVersionId according to endpoint kind | Reversed singles goes from /5 to /4 at parent 0. Reversed diamond1 changes 14,15 to 15,14. Reversed inter2 changes 8,9,14,15 to 15,14,12,11 at parent 1. |
| validation-budget-exceeded | Root, both paths empty and params.limit equal to the limit | Reversed mixed at 1,000 keeps /1/previousRevisionId dangling first, then the root. At default R4 gives that dangling issue, derivation at 54 and lineage at 29,30. R5 gives dangling, derivation at 53 and lineage at 50,49. |

Changing the chosen graph edge also changes params.id to its target. The count of cycle reports can change with the traversal, including for derivation where the step totals stayed fixed. On reversed generated lineage sets, 37 had fewer and 42 more reports in R5. On reversed generated derivation sets, 38 had fewer and 28 more. No default acceptance change occurred in the comparison groups.

## Steps and decisions

The public APIs expose the limit on exhaustion, not a running counter. A separate in-memory import of each compiled validator recorded spend arguments and forwarded them unchanged to the actual budget. Every measured result matched the unmodified validator. Counts marked * include the first charge crossing 10,000,000, not the cost of a completed decision. All other entries are completed totals. Each R5 column applies to both orders.

| Input | R4 original | R4 reversed | R5 |
|---|---:|---:|---:|
| All 18 record-set JSON fixtures | 0 | 0 | 0 |
| deriv / optional | 4 / 11 | 4 / 11 | 4 / 11 |
| singles / dangling / inter1 | 8 each | 8 each | 39 each |
| acyclic | 3 | 3 | 12 |
| unrelated forks 1,4,32,256 | 20,80,640,5120 | 20,80,640,5120 | 44,176,1408,11264 |
| diamond 1,2,4 | 188,521,3447 | 188,521,3447 | 278,650,3654 |
| diamond 6,8 | 35533,565283 | 35533,565283 | 35818,565646 |
| diamond 12 * | 10000004 | 10000008 | 10000007 |
| interlocked 2,3,4 | 426,2096,12202 | 428,2118,12294 | 518,2313,12622 |
| interlocked 5,6 | 170105,5807286 | 169915,5799448 | 170824,5808418 |
| interlocked 8 * | 10000007 | 10000003 | 10000005 |
| equal pigeons and holes 2,4,6 | 154,3786,25896 | 154,3862,27290 | 203,4073,26757 |
| shortcut95 * | 10000012 | 10000005 | 10000008 |
| mixed | 35537 | 35537 | 35822 |
| 600 generated lineage total | 184927 | 187443 | 240967 |
| 600 generated derivation total | 60870 | 60870 | 60870 |

For the already revision-ordered generated lineage inputs the increase was 56,040 steps from the changed lineage accounting, including F2. Canonicalizing reversed input removes the R4 reversal difference of 2,516 steps, giving a net increase of 53,524. Individually, R5 reversed took more in 538, less in 60 and the same in two. Generated derivation step counts changed in zero cases. Sorting and content-key construction themselves are outside the budget.

All eight accepting budget cases were retested at the R4 original total above. The one-edge acyclic set, all four unrelated sizes and all three equal pigeon/hole sizes passed R4 original and became undecided in R5. At each R5 total minus one R5 exhausted, and at the total it returned the same input. For 256 unrelated forks the failing 5,121st step at limit 5,120 was in groupOf. These are requirement 1 costs. Order can offset them under requirement 5. At 26,757 reversed square6 exceeded in R4 and passed in R5. Both builds still rejected the three default exhaustion cases in both orders. In mixed the derivation loop alone cost four. At 1,000 the R5 crossing stack included checkLineage at attempted step 1,001. Neither cycle code leaked.

## Errors, types and documentation

- Across the public comparisons success returned the original frozen array by identity through both entry points. Validation failures returned valid false. Parsing threw RecordValidationError with contract RecordSet and exactly the validator's ordered errors. The message concatenates path (or <root>), bracketed keyword and message in order. Thus reordering or reselecting issues also changes thrown text, and crossing a previously sufficient budget turns a parse success into that exception. No new exception class appeared.
- Non-array null gave a root type issue and a parse exception in both versions. The ten limits 0, -1, 1.5, NaN, Infinity, "9", null, false, 2n and Number.MAX_SAFE_INTEGER+1 each threw RangeError with message `workLimit must be a positive safe integer` even before validating null (40 assertions). Null as the whole options argument with [] gave TypeError (four assertions). Number.MAX_SAFE_INTEGER with [] passed both APIs in both builds.
- Omission, {}, {workLimit:undefined} and {workLimit:10000000} agreed on forks1, singles and diamond12 across both versions (24 validator/parser pairs). The documentation at records.md:267–286 matches. record-set.ts:108–110 states the default and line 133 implements undefined selection. The interface comment does not explicitly spell out undefined. lineage.ts:117–190 describes the charged grouping passes, size comparison and compression. Measured grouping exhaustion and the extra charge in F2 delimit that comment. The input sort, individual validation and claim collection are outside the graph counter.
- Both canonical indexes exposed the same 44 names, function names and arities and equivalent nonfunction values. The 18 emitted declaration paths matched. Only contracts/canonical/record-set.d.ts differed, entirely in comments. Both have readonly workLimit?: number, optional options, an unknown value input, ValidationResult<CanonicalRecord[]> for validateRecordSet and CanonicalRecord[] for parseRecordSet.
- **Note on consumer settings** at record-set.ts:110. The in-memory caller.mts line 2 in check-types.mjs is `const options: RecordSetOptions = { workLimit: undefined };`. Expected unchanged type behavior. TypeScript 6.0.3 strict with exactOptionalPropertyTypes off accepted it in both builds. With that flag on both reported exactly TS2375 on line 2 because undefined is not assignable to number. This compile-time restriction predates the documented runtime equivalence.

## Reproduction and exact checks

Commands below start from the goal checkout. All completed with exit 0. Use fresh scratch directories for cloning. The fixed clone is solely for testing the proposed patch.

```sh
git clone -b tessera-r5 candidate/tessera-r5.bundle test/scratch/r5
git -C test/scratch/r5 log -1 --format='%H %T %P'
git bundle list-heads candidate/tessera-r5.bundle
git clone -q test/scratch/r5 test/scratch/r4
git -C test/scratch/r4 checkout -q --detach HEAD^
node -v
npm -v
git -C test/scratch/r5 diff --name-only HEAD^ HEAD
git -C test/scratch/r5 diff HEAD^ HEAD --check
git clone -q test/scratch/r5 test/scratch/fixed
git -C test/scratch/r5 apply --check ../../../review/callers/fix-1.patch
git -C test/scratch/fixed apply ../../../review/callers/fix-1.patch
export npm_config_cache="$PWD/test/scratch/cache"
for v in r4 r5 fixed; do
  (cd test/scratch/$v && npm ci --offline --ignore-scripts --no-audit --no-fund && TESSERA_STRICT_RUNTIME=1 npm run check) > test/scratch/$v.log 2>&1 || exit 1
done
bash review/callers/verify.sh
node review/callers/paths.mjs
```

I created the fix in the separate fixed clone and exported its git diff. Applying it as shown reproduces that edit. verify.sh checks that clone's diff byte for byte against the patch and checks applicability on clean R5. Both review checkouts had empty git status. The versions were Node v24.21.0 and npm 11.19.0. Offline installation added nine packages per clone. Local strict check results follow. Durations are the test runner's reported milliseconds.

| Checkout | Typecheck / build | Strict check | Tests passed | Failed / cancelled / skipped / todo | ms |
|---|---|---|---:|---|---:|
| R4 | pass / pass | OK, 23 suite(s) | 765 | 0 / 0 / 0 / 0 | 34573.288555 |
| R5 | pass / pass | OK, 23 suite(s) | 794 | 0 / 0 / 0 / 0 | 36670.678295 |
| R5 plus fix-1 | pass / pass | OK, 23 suite(s) | 794 | 0 / 0 / 0 / 0 | 33958.427089 |

`bash review/callers/verify.sh` passed the identity, version, clean status, patch and log checks and ran the following scripts.

- `node review/callers/tie.mjs r4 r5 fixed` checked 72 permutations across the three builds through both APIs. Counts appear in F1.
- `node review/callers/check-types.mjs` checked four compilations with the exact results above.
- `node review/callers/compare.mjs --verbose` checked 5,130 public validator/parser pairs and 5,130 corresponding counted validations with zero mismatches, plus the invalid-option checks above. It extracts R4 builders and the seeded generator directly from R4's canonical-lineage-budget.test.mjs in memory. Original and reversed caller arrays use the same records. Reversal checks compare R5 verdict, steps, ordered keywords and full issues after translating both indexes. Individual-error cases exempt ordering and identical copies exempt physical identity. The separate F1 probe deliberately tests a tie outside this matrix. An earlier run without --verbose passed 5,104 pairs before adding tieSubject, tieCycle, four limit cases and two parameter checks.

In the matrix each group ran in both orders on both builds. Four-value cells are R4 original, R4 reversed, R5 original, R5 reversed. Two-value cells count cases whose full ordered errors or keyword sequence changed between builds in original, reversed order.

| Group | Sets | Accepted | Total issues | Errors changed | Keywords changed |
|---|---:|---|---|---|---|
| R4 sets/valid and sets/invalid | 18 | 4,4,4,4 | 16,16,16,16 | 0,4 | 0,0 |
| Crafted | 14 | 0,0,0,0 | 32,32,32,32 | 2,8 | 0,6 |
| Budget cases at default | 26 | 8,8,8,8 | 109,109,109,109 | 0,14 | 0,0 |
| Explicit limits | 13 | 9,6,1,1 | 6,9,14,14 | 9,9 | 9,8 |
| R4 seeded lineage | 600 | 319,319,319,319 | 882,877,882,882 | 0,197 | 0,79 |
| R4 seeded derivation | 600 | 189,189,189,189 | 1039,1062,1039,1039 | 0,287 | 0,66 |

Separately, `node review/callers/paths.mjs` passed eight validator/parser pairs. A reversed model-version loop moved from /4/parents/0/modelVersionId with params.id version 2 to /3/parents/0/modelVersionId with version 1. Both equal the caller's named parent. With a predecessor loop and a missing reference added at limit 1, the reversed result kept dangling at 0, then root exhaustion, then predecessor indexes 1,2,3 in R4 and 3,2,1 in R5.

## Scope and limits

The candidate diff contained only docs/contracts/records.md, src/contracts/canonical/{lineage,record-set}.ts, test/{canonical-conformance,canonical-lineage-budget}.test.mjs and test/support/canonical/shortcut95.json. No changes to persistence, API surface, workflows, Hub, network, blockchain, schema, identity or architecture docs appeared. No whitespace errors in the candidate diff. I found no other caller differences in the exercised cases.

This delivery adds REVIEW.md, compare.mjs, paths.mjs, tie.mjs, check-types.mjs, verify.sh and fix-1.patch under review/callers plus the matching result at artifacts/goal/batches/r5-review/items/callers/result.md. No candidate file was edited. I did not exhaustively enumerate all JSON inputs, permutations or limits, measure full costs past default exhaustion, audit solver correctness, test arbitrary JavaScript objects with getters or proxies, benchmark wall-clock performance, independently verify remote branch state, or audit the supplied patch, checksums or packaging. The patched clone received the full strict check and tie test, not the entire differential matrix. These are local checks only. No hosted CI, push, PR or merge.
