# Tessera Job 2 R5 candidate

Commit `0bc39f0d18465e90c2739d388eb79d81f211bcc0` has sole parent
`727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f` and tree
`4d1f89be535e9a598dfa95fe35405c99b060f444`.
Before editing, `git ls-remote` and a full clone of `https://github.com/khaed1/Tessera`
confirmed `feature/job2-r4-bounded-lineage` at that R4 commit with sole parent
`6c15f1dc58863a3d0f23cb5351c3655adc7ab255`. No mismatch.

## Delivery and verification

Under `candidate/`, `tessera-r5.bundle` carries complete history with one advertised
ref, `refs/heads/tessera-r5`. Import locally with
`git clone -b tessera-r5 tessera-r5.bundle Tessera`.
The alternative `tessera-r5.patch` is a single format-patch against R4.
`manifest.json` identifies the commits, tree and six changed paths.
`SHA256SUMS` covers every other file including this report and the four
`measurements/` JSON files. Run `sha256sum -c SHA256SUMS` in that directory's parent.

Verified with `git bundle verify` in a new empty bare repository (complete history,
no prerequisites), `git bundle list-heads`, a fresh offline clone from the bundle,
`git fsck --full`, and `git rev-list --count R4..HEAD` (1). Checked tip, parent and
tree. At detached R4 in that clone, `git apply --check` and `git apply --index`
succeeded and `git write-tree` reproduced the tree above. No delivery files,
probe, dependencies, configuration or submodules added to Tessera. Local checks only.
No upstream writes. Independent review is a separate follow-up.

## Local checks

Node 24.21.0 and npm 11.19.0. Ran `TESSERA_STRICT_RUNTIME=1 npm run check`
in the pristine clone and on the exact final source tree. Both installed nine
vendored packages offline, typechecked, built cleanly and ran 23 test files
(13 nested suite counts reported by Node). No failures in either run.

| Build | Exit | Tests | Pass | Fail | Cancelled | Skipped | Todo | Node duration_ms | Command wall s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| R4 | 0 | 765 | 765 | 0 | 0 | 0 | 0 | 108130.333306 | 127.143 |
| R5 | 0 | 794 | 794 | 0 | 0 | 0 | 0 | 112449.014318 | 129.189 |

Wall time increased 2.046 s including 29 additional tests. Compared passing names
with multiplicity and all nine golden digest literals. All originals remain.

## Integration and review against the five findings

Applied the overlay, then appended grouping, shortcut95, mixed and options in that
order to `test/canonical-lineage-budget.test.mjs`. Scoped dynamic imports work
alongside the static meter import. The existing parity test now replays a seed-1
generator so both digest and permutation tests use identical 600 pairs without
shared state. Draw order, assertions, accepted counts and issue totals remain
intact, including digests `a7b54944c10ad2f3` and `f77338de61912129`.

The only other existing test edit is in `test/canonical-conformance.test.mjs`.
Revision 2 establishes the model first in canonical order. Revision 10 conflicts.
That same fork occupies index 1 forward and 2 reversed. The old reversed
`/3/modelId` named revision 2 under encounter order. The new `/2/modelId`
identifies revision 10 and keeps the ambiguous-model assertion.

For phase verification, a separate in-memory Node load hook logged the actual
budget crossing, stack and pre-lineage errors in the built code. The focused
`node --test` run for grouping, shortcut95 and mixed passed 3/3, exit 0,
4070.272123 ms. No hooks were written to the build or used for timing samples.

1. **Grouping.** `src/contracts/canonical/lineage.ts` charges union construction,
   graph projection, SCC member indexing, filtering, scans, root walks,
   compression, joins and group collection to the existing shared meter.
   Smaller trees attach to larger roots. The 74-record control accepts at 3,006
   steps. Excluding grouping leaves 1,364 steps, well within 2,186. With all
   charges enabled, `groupOf` requests 2,186 + 1 and both public entry points
   reject before search. One step below full cost also rejects.
2. **Explanation.** `test/support/canonical/shortcut95.json` is a reconstruction
   because the earlier review was unavailable. The fixed shortcut closes a
   cycle while explaining another edge requires incompatible fork choices.
   The 95-record case entered lineage at zero and crossed in `cycleThrough`
   at 9,999,996 + 12. Both orders give only `validation-budget-exceeded`.
3. **Options.** `docs/contracts/records.md` documents the shared budget, order
   and caller paths. Retained R4's complexity warning. Omitted options, `{}`
   and `{ workLimit: undefined }` select 10,000,000 in both public functions.
   Tested success by array identity and rejection with the default limit.
4. **Mixed rollback.** In all three orders the 55-record set entered lineage
   after four steps with `dangling-reference` and `derivation-cycle`. The
   1,000 limit crossed at 995 + 6 in lineage. Only the original dangling issue
   and one root budget issue survived. With sufficient work the two additional
   lineage findings and the derivation finding are present.
5. **Order.** `src/contracts/canonical/record-set.ts` checks relationships
   and cycles by revision ID, breaking ties by property-sorted content.
   Both cycle pointers map back through caller indexes. Successful calls preserve
   the input array. Tests cover reverse and seeded shuffles, distinct records
   tied on revision and subject, nested paths, exact limits and refused charges.
   Individual schema failures still report in caller order. Code multiplicity
   is the invariant. No lineage search or derivation algorithm was replaced.

## Four-build comparison

Ran `node <goal>/measure/probe.mjs . <label>` sequentially, exit 0 each.
Labels match the JSON stems in `candidate/measurements/`. R4 and combined used
the strict builds. For f1-only and canonical-only, ran clean `npm run build`
with only lineage.ts or record-set.ts changed respectively, reusing the R4
offline install. Verified identical input hashes, order, limits and parameters
across 152 rows per build. R4 reproduced every non-timing reference field.
Each count came from a separate process. Clean timings use two warmups and the
median of five calls per row. Each parity sample covers 600 validations.

| Build | Probe wall s | Sum of row medians ms | Rows exceeding limit |
|---|---:|---:|---:|
| r4 | 71.209 | 6628.140 | 45 |
| f1-only | 64.312 | 6328.481 | 72 |
| canonical-only | 53.048 | 5396.015 | 48 |
| combined | 59.972 | 6410.951 | 72 |

Both canonical builds matched all 76 order pairs on verdict and code hashes,
per-set step hashes or exact charges including crossings. All original-order
default result hashes matched R4. Shuffled parity now matches original totals,
879 → 882 lineage findings and 1,007 → 1,039 derivation findings. At fixed
small R4 boundaries, 27 additional rows exhausted in R5, including eight
previously accepted rows at limits 20/21 and 80/81 across both orders. These
are deliberate fail-closed results. Independent forks rose from 20 to 44 steps
each, within the unchanged linear test. Shuffled I 8,8 gained 1,935 steps
from grouping then 38,071 from ordering. The isolated ordering effect there
was 38,091. The two effects can interact through root walks.

The median sum fell 217.190 ms across the probe. Timing varies with scheduling,
JIT and early exits. These samples cannot establish a speedup. The cycle budget
does not bound schema checks, sorting, preparation, wall time or memory.
Interlocked forks and explanations can still exhaust it. The stack checks
depend on the pinned Node build. This integration review found no remaining
failure in the tested cases.

### Default-limit detail

D denotes diamond count, I holes and pigeons, U independent forks, B boundary
controls, P parity totals with seed 1. S marks the shuffle. F1 and Order are
isolated builds. Step deltas apply F1 first, then ordering to F1. Subtract R4
from Order for ordering alone. **×n** means the refused charge brought the
requested sum to 10,000,000 + n. The decision cost is unknown. Timing deltas
are R5 minus R4 before rounding. JSON includes every tight-limit row and sample.

| Case | R4 | F1 | Order | R5 | Δ F1 | Δ order | ms R4 | ms F1 | ms order | ms R5 | Δ ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| D 1 | 188 | 278 | 188 | 278 | 90 | 0 | 0.960 | 1.759 | 2.323 | 1.187 | 0.226 |
| D 1 S | 188 | 278 | 188 | 278 | 90 | 0 | 0.539 | 0.808 | 2.575 | 0.973 | 0.434 |
| D 2 | 521 | 650 | 521 | 650 | 129 | 0 | 0.809 | 2.049 | 1.106 | 2.044 | 1.235 |
| D 2 S | 521 | 650 | 521 | 650 | 129 | 0 | 0.769 | 1.067 | 1.336 | 1.625 | 0.856 |
| D 3 | 1308 | 1476 | 1308 | 1476 | 168 | 0 | 1.046 | 1.815 | 1.406 | 1.112 | 0.066 |
| D 3 S | 1308 | 1476 | 1308 | 1476 | 168 | 0 | 1.016 | 1.199 | 1.010 | 1.195 | 0.179 |
| D 4 | 3447 | 3654 | 3447 | 3654 | 207 | 0 | 1.757 | 1.858 | 1.503 | 2.118 | 0.361 |
| D 4 S | 3447 | 3654 | 3447 | 3654 | 207 | 0 | 6.633 | 3.994 | 1.230 | 1.969 | -4.664 |
| D 5 | 10306 | 10552 | 10306 | 10552 | 246 | 0 | 5.870 | 4.440 | 2.687 | 4.855 | -1.015 |
| D 5 S | 10306 | 10552 | 10306 | 10552 | 246 | 0 | 3.522 | 4.257 | 4.169 | 6.440 | 2.918 |
| D 6 | 35533 | 35818 | 35533 | 35818 | 285 | 0 | 12.265 | 12.665 | 7.903 | 5.009 | -7.256 |
| D 6 S | 35533 | 35818 | 35533 | 35818 | 285 | 0 | 15.086 | 7.146 | 4.631 | 11.485 | -3.601 |
| D 7 | 136984 | 137308 | 136984 | 137308 | 324 | 0 | 52.964 | 62.962 | 33.941 | 16.868 | -36.095 |
| D 7 S | 136984 | 137308 | 136984 | 137308 | 324 | 0 | 11.124 | 15.422 | 43.502 | 27.051 | 15.927 |
| D 8 | 565283 | 565646 | 565283 | 565646 | 363 | 0 | 35.649 | 34.086 | 32.748 | 47.725 | 12.076 |
| D 8 S | 565283 | 565646 | 565283 | 565646 | 363 | 0 | 44.761 | 36.688 | 43.392 | 37.976 | -6.784 |
| D 9 | 2414190 | 2414592 | 2414190 | 2414592 | 402 | 0 | 146.888 | 118.333 | 115.437 | 233.463 | 86.574 |
| D 9 S | 2414190 | 2414592 | 2414190 | 2414592 | 402 | 0 | 131.658 | 116.772 | 135.863 | 136.506 | 4.848 |
| D 10 | ×2 | ×3 | ×2 | ×3 | — | — | 687.380 | 469.804 | 490.607 | 536.563 | -150.817 |
| D 10 S | ×8 | ×9 | ×2 | ×3 | — | — | 586.021 | 731.090 | 476.896 | 590.810 | 4.789 |
| D 11 | ×4 | ×7 | ×4 | ×7 | — | — | 645.502 | 492.551 | 504.672 | 885.407 | 239.906 |
| D 11 S | ×4 | ×7 | ×4 | ×7 | — | — | 646.621 | 580.578 | 434.295 | 529.063 | -117.558 |
| D 12 | ×4 | ×7 | ×4 | ×7 | — | — | 495.874 | 493.749 | 512.973 | 667.257 | 171.383 |
| D 12 S | ×4 | ×7 | ×4 | ×7 | — | — | 643.115 | 638.209 | 515.243 | 484.106 | -159.009 |
| I 1,2 | 8 | 39 | 8 | 39 | 31 | 0 | 0.071 | 0.058 | 0.081 | 0.119 | 0.048 |
| I 1,2 S | 8 | 39 | 8 | 39 | 31 | 0 | 0.050 | 0.042 | 0.065 | 0.067 | 0.017 |
| I 2,3 | 426 | 518 | 426 | 518 | 92 | 0 | 0.356 | 0.291 | 0.396 | 0.204 | -0.152 |
| I 2,3 S | 422 | 518 | 426 | 518 | 96 | 0 | 0.332 | 0.234 | 0.302 | 0.199 | -0.134 |
| I 2,2 | 154 | 203 | 154 | 203 | 49 | 0 | 0.182 | 0.186 | 0.156 | 0.214 | 0.032 |
| I 2,2 S | 176 | 229 | 154 | 203 | 53 | -26 | 0.219 | 0.226 | 0.118 | 0.265 | 0.046 |
| I 3,4 | 2096 | 2313 | 2096 | 2313 | 217 | 0 | 2.157 | 0.911 | 0.802 | 1.273 | -0.884 |
| I 3,4 S | 2110 | 2331 | 2096 | 2313 | 221 | -18 | 0.846 | 0.715 | 0.643 | 0.732 | -0.114 |
| I 3,3 | 994 | 1129 | 994 | 1129 | 135 | 0 | 0.364 | 0.437 | 0.400 | 0.403 | 0.040 |
| I 3,3 S | 903 | 1046 | 994 | 1129 | 143 | 83 | 0.548 | 0.419 | 0.401 | 0.508 | -0.039 |
| I 4,5 | 12202 | 12622 | 12202 | 12622 | 420 | 0 | 1.866 | 2.212 | 1.750 | 2.883 | 1.017 |
| I 4,5 S | 12092 | 12524 | 12202 | 12622 | 432 | 98 | 5.251 | 1.860 | 1.881 | 5.631 | 0.379 |
| I 4,4 | 3786 | 4073 | 3786 | 4073 | 287 | 0 | 2.321 | 0.903 | 0.807 | 2.783 | 0.462 |
| I 4,4 S | 3277 | 3572 | 3786 | 4073 | 295 | 501 | 0.889 | 1.267 | 0.891 | 0.865 | -0.024 |
| I 5,6 | 170105 | 170824 | 170105 | 170824 | 719 | 0 | 8.245 | 10.971 | 11.413 | 10.541 | 2.297 |
| I 5,6 S | 169645 | 170384 | 170105 | 170824 | 739 | 440 | 8.125 | 8.587 | 9.035 | 8.146 | 0.021 |
| I 5,5 | 10830 | 11353 | 10830 | 11353 | 523 | 0 | 5.645 | 3.094 | 1.865 | 2.345 | -3.300 |
| I 5,5 S | 7944 | 8479 | 10830 | 11353 | 535 | 2874 | 1.445 | 1.662 | 1.124 | 1.639 | 0.194 |
| I 6,7 | 5807286 | 5808418 | 5807286 | 5808418 | 1132 | 0 | 183.632 | 293.389 | 164.467 | 203.366 | 19.734 |
| I 6,7 S | 5806853 | 5808005 | 5807286 | 5808418 | 1152 | 413 | 195.075 | 211.347 | 154.798 | 196.341 | 1.266 |
| I 6,6 | 25896 | 26757 | 25896 | 26757 | 861 | 0 | 3.455 | 3.512 | 2.839 | 3.014 | -0.441 |
| I 6,6 S | 19006 | 19883 | 25896 | 26757 | 877 | 6874 | 2.701 | 2.808 | 3.123 | 3.165 | 0.464 |
| I 7,8 | ×5 | ×4 | ×5 | ×4 | — | — | 448.500 | 280.755 | 246.926 | 274.613 | -173.886 |
| I 7,8 S | ×6 | ×5 | ×5 | ×4 | — | — | 229.464 | 234.086 | 256.955 | 267.733 | 38.269 |
| I 7,7 | 54685 | 56004 | 54685 | 56004 | 1319 | 0 | 4.592 | 5.649 | 5.363 | 5.840 | 1.248 |
| I 7,7 S | 35691 | 37034 | 54685 | 56004 | 1343 | 18970 | 5.210 | 4.303 | 5.223 | 6.049 | 0.839 |
| I 8,9 | ×7 | ×5 | ×7 | ×5 | — | — | 355.757 | 246.139 | 256.699 | 244.547 | -111.210 |
| I 8,9 S | ×3 | ×7 | ×7 | ×5 | — | — | 246.615 | 451.546 | 232.910 | 234.357 | -12.258 |
| I 8,8 | 105348 | 107263 | 105348 | 107263 | 1915 | 0 | 8.768 | 8.794 | 16.842 | 10.725 | 1.957 |
| I 8,8 S | 67257 | 69192 | 105348 | 107263 | 1935 | 38071 | 6.244 | 6.489 | 12.445 | 10.431 | 4.187 |
| U 32 | 640 | 1408 | 640 | 1408 | 768 | 0 | 1.200 | 1.328 | 1.573 | 1.265 | 0.064 |
| U 32 S | 640 | 1408 | 640 | 1408 | 768 | 0 | 1.380 | 1.331 | 1.422 | 1.938 | 0.558 |
| U 256 | 5120 | 11264 | 5120 | 11264 | 6144 | 0 | 12.017 | 17.358 | 16.852 | 15.502 | 3.484 |
| U 256 S | 5120 | 11264 | 5120 | 11264 | 6144 | 0 | 11.891 | 23.934 | 12.578 | 16.500 | 4.609 |
| B accepted | 80 | 176 | 80 | 176 | 96 | 0 | 0.143 | 0.170 | 0.175 | 0.174 | 0.031 |
| B accepted S | 80 | 176 | 80 | 176 | 96 | 0 | 0.175 | 0.162 | 0.143 | 0.143 | -0.032 |
| B search | 426 | 518 | 426 | 518 | 92 | 0 | 0.266 | 0.268 | 0.313 | 0.277 | 0.012 |
| B search S | 422 | 518 | 426 | 518 | 96 | 0 | 0.445 | 0.236 | 0.244 | 0.298 | -0.147 |
| B explanation | 521 | 650 | 521 | 650 | 129 | 0 | 0.359 | 0.361 | 0.318 | 0.285 | -0.074 |
| B explanation S | 521 | 650 | 521 | 650 | 129 | 0 | 0.306 | 0.365 | 0.384 | 0.427 | 0.121 |
| B singles | 8 | 39 | 8 | 39 | 31 | 0 | 0.031 | 0.053 | 0.062 | 0.032 | 0.001 |
| B singles S | 8 | 39 | 8 | 39 | 31 | 0 | 0.024 | 0.047 | 0.043 | 0.064 | 0.041 |
| B derivation | 4 | 4 | 4 | 4 | 0 | 0 | 0.121 | 0.103 | 0.093 | 0.145 | 0.025 |
| B derivation S | 4 | 4 | 4 | 4 | 0 | 0 | 0.055 | 0.047 | 0.112 | 0.096 | 0.041 |
| B derivation forks | 11 | 11 | 11 | 11 | 0 | 0 | 0.084 | 0.085 | 0.092 | 0.083 | -0.001 |
| B derivation forks S | 11 | 11 | 11 | 11 | 0 | 0 | 0.068 | 0.071 | 0.107 | 0.123 | 0.055 |
| B dangling | 8 | 39 | 8 | 39 | 31 | 0 | 0.068 | 0.104 | 0.265 | 0.106 | 0.038 |
| B dangling S | 8 | 39 | 8 | 39 | 31 | 0 | 0.055 | 0.086 | 0.125 | 0.126 | 0.072 |
| B one | 20 | 44 | 20 | 44 | 24 | 0 | 0.082 | 0.140 | 0.078 | 0.081 | -0.001 |
| B one S | 20 | 44 | 20 | 44 | 24 | 0 | 0.071 | 0.096 | 0.123 | 0.110 | 0.039 |
| P lineage,1 | 184927 | 240967 | 184927 | 240967 | 56040 | 0 | 217.073 | 239.137 | 174.679 | 151.374 | -65.699 |
| P lineage,1 S | 190798 | 246818 | 184927 | 240967 | 56020 | -5851 | 205.769 | 207.977 | 154.268 | 163.316 | -42.453 |
| P derivation,1 | 60870 | 60870 | 60870 | 60870 | 0 | 0 | 127.381 | 85.104 | 104.481 | 148.551 | 21.170 |
| P derivation,1 S | 60870 | 60870 | 60870 | 60870 | 0 | 0 | 95.139 | 87.768 | 101.926 | 108.739 | 13.600 |
