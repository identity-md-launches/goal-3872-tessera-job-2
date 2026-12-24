import json, pathlib
root=pathlib.Path.cwd(); out=root/'review/package'
load=lambda name:json.loads((out/name).read_text())
tests=load('test-comparison.json'); comparison=load('measurement-comparison.json'); probes=load('probe-summary.json'); attr=load('attribution-summary.json'); calls=load('per-call-verdicts.json')
rows={label:load(f'{label}-probe.json')['rows'] for label in ['r4','f1-only','canonical-only','candidate']}
def step(row):
    if 'crossing' in row: return '>'+str(row['limit'])+' (request '+str(row['crossing']['requested'])+')'
    if 'stepsToDecision' in row:return str(row['stepsToDecision'])
    return str(row['decidedStepsSum'])+' sum'
def delta(a,b):
    if 'stepsToDecision' in a and a['stepsToDecision'] is not None and 'stepsToDecision' in b and b['stepsToDecision'] is not None:
        return str(b['stepsToDecision']-a['stepsToDecision'])
    if 'decidedStepsSum' in a and 'decidedStepsSum' in b and not a['crossings'] and not b['crossings']:
        return str(b['decidedStepsSum']-a['decidedStepsSum'])
    return 'unknown (exhausted)'
# Complete independently rerun attribution, every row including small limits.
lines=['# F1 and canonical-order attribution, fresh runs','',
'F1-only copies only candidate lineage.ts onto R4; canonical-only copies only candidate record-set.ts. These disposable hybrids are measurement builds, not commits claimed as the candidate. Every non-timing field of each of their 152 rows matches its packaged reference. Refused charges are included in requested steps; exhausted rows do not reveal decision cost. Parity step sums are over 600 separately budgeted calls.',
'', '| Row | Case | Order | Limit | R4 steps | F1-only steps | Order-only steps | R5 steps | F1 delta | Order after F1 delta | Order alone delta | R4 ms | F1 ms | Order ms | R5 ms |',
'|---:|---|---|---:|---|---|---|---|---|---|---|---:|---:|---:|---:|']
for i in range(152):
    a,f,o,b=[rows[label][i] for label in ['r4','f1-only','canonical-only','candidate']]
    lines.append(f"| {i} | {a['fixture']} {json.dumps(a['parameters'],separators=(',',':'))} | {a['order']} | {a['limit']} | {step(a)} | {step(f)} | {step(o)} | {step(b)} | {delta(a,f)} | {delta(f,b)} | {delta(a,o)} | {a['medianMs']:.6f} | {f['medianMs']:.6f} | {o['medianMs']:.6f} | {b['medianMs']:.6f} |")
(out/'attribution-comparison.md').write_text('\n'.join(lines)+'\n')
existing=(out/'tests.diff').read_text().split('@@ -188,5 +201,397 @@')[0].rstrip()
report='''# Independent package and numbers review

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
'''
for label,title in [('r4','R4'),('candidate','Candidate')]:
    t=tests[label]; tap=t['tap']
    report+=f"| {title} | {t['exit']} | {tap['tests']} | {tap['pass']} | {tap['fail']} | {tap['cancelled']} | {tap['skipped']} | {tap['todo']} | {tap['duration_ms']:.6f} | {t['wallSeconds']:.6f} |\n"
report+='''
`compare-results.py` parsed completed TAP test nodes rather than counting source `test()` calls. Names include suite ancestry, and Counter subtraction preserves repeated names. R4 765 / candidate 794; missing multiset `{}`; added multiplicities total 29; suite names unchanged. The full name lists, raw TAP, logs and summary are in `review/package/`.

## Every changed line of an existing test

The following is the complete existing-test diff, including the new import and extracted helpers. The remaining test-file hunk only appends new tests and is retained in `review/package/tests.diff`.

```diff
'''+existing+'''
```

Judgment on `test/canonical-conformance.test.mjs:51`: justified. Input is exactly `set = [resolved, fork, second, sample("model")]` constructed by the quoted test. Canonical revision order establishes the revision-2 model first; revision 10 is the conflicting fork. Reversal puts that fork at caller index 2. Fresh `conformance-path.mjs` assertions reproduced R4 forward `/1`, reverse `/3`; candidate forward `/1`, reverse `/2`, always with `ambiguous-model`. The old reversed path designated revision 2 under encounter ordering. This changes the expected record location for the requested canonical-order behavior, not whether the conflict is detected. Exact input, issues and referenced records are saved in `conformance-path.json`.

Judgment on `test/canonical-lineage-budget.test.mjs:113–141`: justified. The PRNG still starts at 1 for each traversal, retains the same recurrence and draw order, and builds lineage then derivation for each of 600 iterations. Extracting `seededPick`, adding `parityPairs`, yielding the two inputs, and moving validations into the consumer enable replay for new permutation tests. The assertion body, accepted counts, issue totals and expected digest strings are unchanged. The added `registerHooks` import at line 3 supports new meter tests. `audit-test-sources.mjs` executed the actual old and new generator source with validation replaced only by input capture, using the unchanged R4 fixture helpers, and compared the full ordered JSON byte-for-byte: 1,200 inputs / 600 pairs equal, SHA256 `a43d1fe1074bc5c037453d6a76a1e2a468e6833fb5a1665613c7d9762ae1fde8` for each.

Every golden digest literal in the modified test is unchanged, in order and with multiplicity: `c9281b79044ce9cb`, `adb05e0c93c0078d`, `709c457914d081f4`, `4ee96d85eda642a6`, `5885367ec6249096`, `bea3c5e3d1b7040a`, `5b18b78c673f4d94`, `a7b54944c10ad2f3`, `f77338de61912129`. The other modified test contains no digest literal; all other test/fixture contents carrying golden digests are unchanged by the candidate diff.

## Fresh probe reproduction and timing

`measure/probe.mjs` was inspected and run on both strict builds. Its count process observes the actual `spent += steps` before the existing throw, separately from clean timing calls; input hashes and result hashes are checked. Each timing row has two warmups and five measured calls, with the median reported; parity rows each time 600 independently budgeted validations. Requested steps include the refused charge on exhaustion; they are not the work needed for a decision.

| Build | Probe exit | Rows | Sum of row medians ms | Probe wall s | Non-timing mismatches to packaged JSON |
|---|---:|---:|---:|---:|---:|
'''
for label,title in [('r4','R4'),('f1-only','F1 only'),('canonical-only','Ordering only'),('candidate','Candidate')]:
    if label in attr: wall=attr[label]['probeWallSeconds']; total=attr[label]['sumRowMedianMs']; exit=attr[label]['probeExit']
    else: wall=probes[label]['wallSeconds']; total=comparison[label]['sumRowMedianMs']; exit=probes[label]['exit']
    report+=f'| {title} | {exit} | 152 | {total:.6f} | {wall:.6f} | 0 |\n'
report+='''
All 304 required rows match **every** non-timing field of their packaged reference: fixture identity, parameters, input hash, caller order, limit, set/record counts, verdicts, issue counts, result/code hashes, exact steps and crossing details or ordered parity-charge hashes. The additional 304 attribution rows match their references too. Their offline installs and builds each exited 0; the F1-only hybrid changes only lineage.ts and the ordering-only hybrid only record-set.ts on R4.

`review/package/measurement-comparison.md` contains all 152 paired step counts and fresh R4/candidate medians. `review/package/attribution-comparison.md` contains all 152 four-build rows, showing F1 alone, ordering alone, and ordering after F1. The raw `*-probe.json` files retain all five timing samples. Representative default-limit movements are below; sums denote 600 parity sets. Ordering-after-F1 can interact with union root walks, so it is not always equal to ordering alone.

| Case / order | R4 steps | F1-only | Order-only | Candidate | F1 delta | Order after F1 delta |
|---|---|---|---|---|---|---|
'''
selected=[0,16,18,26,29,44,47,51,54,56,60,88,98,108,118,128,138,148,149,150,151]
# Only default-limit rows belong in this representative table.
selected=[i for i in selected if rows['r4'][i]['useDefault']]
for i in selected:
    a,f,o,b=[rows[label][i] for label in ['r4','f1-only','canonical-only','candidate']]
    report+=f"| {a['fixture']} {json.dumps(a['parameters'],separators=(',',':'))} / {a['order']} | {step(a)} | {step(f)} | {step(o)} | {step(b)} | {delta(a,f)} | {delta(f,b)} |\n"
report+='''
In particular, unrelated forks rise from 20 to 44 steps per fork, entirely from F1. Shuffled interlocked(8,8) moves 67,257 → 69,192 → 107,263: +1,935 F1 and then +38,071 ordering; ordering alone moves it to 105,348 (+38,091). Default original-order parity lineage sums move 184,927 → 240,967 (+56,040 F1); shuffled sums move 190,798 → 246,818 → 240,967. Derivation parity sums stay 60,870. No default-limit acceptance verdict changed.

## Every changed verdict, and changed code counts

Across all 152 rows there are exactly eight acceptance changes; all go from accepted to `valid: false` with exactly one `validation-budget-exceeded` issue. These are fail-closed consequences of newly counted work. No candidate exhaustion accepts. Default-limit rows have no acceptance changes. The additional `check-per-call-verdicts.py` ran the same count fixtures with a per-result validity capture, checked all '''+str(calls['callsPerBuild'])+''' calls per build (including each parity set), and found these same eight changes and zero default per-call changes; aggregate parity totals do not hide acceptance swaps.

| Row (zero-based) | Exact probe input | Order | Limit | R4 verdict / steps | Candidate verdict / refused total | Fresh R4 ms | Fresh candidate ms |
|---:|---|---|---:|---|---|---:|---:|
'''
for v in comparison['verdictChanges']:
    i=v['row']; a=rows['r4'][i]; b=rows['candidate'][i]
    report+=f"| {i} | boundary {json.dumps(a['parameters'],separators=(',',':'))} | {a['order']} | {a['limit']} | true / {step(a)} | false / {step(b)} | {a['medianMs']:.6f} | {b['medianMs']:.6f} |\n"
report+='''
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
'''
(out/'REVIEW.md').write_text(report)
result=root/'artifacts/goal/batches/r5-review/items/package/result.md'
result.write_text(report)
assert len(report.encode())<=32000,len(report.encode())
print('REVIEW.md and result.md bytes:',len(report.encode()))
