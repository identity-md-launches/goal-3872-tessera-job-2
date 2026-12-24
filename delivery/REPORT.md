# Tessera Job 2 R5 replacement

- Commit `e8292f45e5189b076bcb72cb92c1f7ba3cb69c07`
- Tree `dc9c1e2cfd4b1c422fa4f6994636c3e74d780f16`
- Sole parent R4 `727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f`, confirmed before editing, with parent `6c15f1dc58863a3d0f23cb5351c3655adc7ab255`
- Same author as candidate `0bc39f0`. One commit above R4 on `refs/heads/tessera-r5`.

## Changed files relative to R4

- `docs/contracts/records.md`
- `src/contracts/canonical/lineage.ts`
- `src/contracts/canonical/record-set.ts`
- `test/canonical-conformance.test.mjs`
- `test/canonical-lineage-budget.test.mjs`
- `test/canonical-order-ties.test.mjs`
- `test/canonical-relationships.test.mjs`
- `test/support/canonical/shortcut95.json`

Lineage now charges SCC projection, size-based union and path compression
to the shared cycle budget. Relationship and cycle checks run in canonical
order with caller indexes restored. The default stays at 10,000,000.

## Repairs relative to the candidate

1. Applied budget fix 1. Three exact grouping costs (39, 626, 167) must decide at the limit and reject one below.
2. Applied callers fix 1. Cached JSON layout breaks equal revision/content ties before the caller index. Included only the test file from order fix 2.
3. Kept each invalid record's issues in validator order. Stable-sorted the groups with compareText on newline-joined keywords. Added only the test from order fix 1. Both order regressions check caller paths and parser errors.
4. Updated the guide and source comments on cross-machine determinism, uncounted preparation, individual errors and explicit undefined selecting the default.
5. Clarified that shortcut95 reconstructs an unavailable review input. The fixture and algorithms are unchanged from the candidate.

The candidate's two existing-test edits remain justified. Canonical order makes
revision 10 the conflicting fork even in reverse, at /2/modelId instead of /3/modelId.
The parity generator is reusable for shuffles while retaining its seed, draws
and assertions. All nine budget digest literals and all R4 passing names with
multiplicity were preserved. The replacement adds three tests to the candidate's 794.

## Local strict checks

Node 24.21.0 and npm 11.19.0 ran `TESSERA_STRICT_RUNTIME=1 npm run check`.
Both installed nine vendored packages offline, typechecked, built and ran all tests.

| Build | Exit | Test files | Node suites | Tests | Pass | Fail | Cancelled | Skipped | Todo | Node duration ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| R4 | 0 | 23 | 13 | 765 | 765 | 0 | 0 | 0 | 0 | 33574.236827 |
| R5 | 0 | 24 | 13 | 797 | 797 | 0 | 0 | 0 | 0 | 33775.515570 |

## Findings and limits

The five independent reviews covered the predecessor. See REVIEW.md for every
finding and the integrator's final review. The medium findings on charge
coverage and ordered diagnostics are addressed. The second single-head union
remains charged. Duplicate revisions can still over-report predecessor cycles
on already-invalid sets. Identical copies retain index ties. Preparation,
including potentially costly duplicate-key sorting, is outside the budget.
The original shortcut input and independent third-party sign-off on this new
commit were unavailable. Local checks only. No hosted CI claim or upstream action.

The single-ref bundle verified in an empty repository. A file-only clone
passed full fsck, ancestry and tree checks. Applying the patch to R4 reproduced
the commit tree. SHA256SUMS covers every other delivery file.

## Four builds

Each `node <goal>/measure/probe.mjs . <label>` exited 0. The isolated builds
replace only lineage.ts (F1) or record-set.ts (Order) on R4. Across all four
152-row files every non-timing field matched the corresponding candidate file.
Separate checks compared ordered keywords, verdicts and requested steps for
1,274 original/shuffle set pairs and passed 360 multi-error validator/parser cases.

| Label | Exhausted rows | Sum of row medians, ms |
|---|---:|---:|
| r4 | 45 | 2510.182 |
| f1-only | 72 | 2480.477 |
| canonical-only | 48 | 2423.265 |
| combined | 72 | 2490.532 |

All original-order default result hashes matched R4. F1 raised independent
fork cost from 20 to 44 per fork. On shuffled I 8,8, F1 added 1,935 steps
and ordering then added 38,071. Ordering alone added 38,091. The effects
interact through group walks. R5 exhausted on 27 additional tight-limit rows,
including eight R4 acceptances. Every crossing rejected.

Each cell gives **steps / median ms**. Counts use a separate instrumented process.
Timings use five clean samples after two warmups and vary with scheduling and
JIT. They do not establish a speedup. D counts diamonds, I gives holes,pigeons,
U counts independent forks, B names a boundary control, P totals 600 seed-1
parity calls. S means shuffled. ×n means the rejected charge requested the
limit plus n, with full decision cost unknown. The default applies unless
@ specifies a limit. All limits and raw samples are in measurements/.

| Case | R4 | F1 | Order | R5 |
|---|---:|---:|---:|---:|
| D 1 | 188 / 1.121 | 278 / 1.696 | 188 / 1.639 | 278 / 1.480 |
| D 1 S | 188 / 0.790 | 278 / 0.730 | 188 / 1.147 | 278 / 1.191 |
| D 2 | 521 / 0.723 | 650 / 0.676 | 521 / 0.840 | 650 / 1.465 |
| D 2 S | 521 / 0.691 | 650 / 0.492 | 521 / 0.473 | 650 / 0.687 |
| D 3 | 1308 / 0.978 | 1476 / 0.702 | 1308 / 0.713 | 1476 / 0.844 |
| D 3 S | 1308 / 0.852 | 1476 / 0.805 | 1308 / 0.633 | 1476 / 0.626 |
| D 4 | 3447 / 0.822 | 3654 / 1.423 | 3447 / 1.119 | 3654 / 0.899 |
| D 4 S | 3447 / 1.065 | 3654 / 1.235 | 3447 / 0.800 | 3654 / 0.937 |
| D 5 | 10306 / 1.263 | 10552 / 1.991 | 10306 / 1.738 | 10552 / 2.029 |
| D 5 S | 10306 / 1.193 | 10552 / 1.094 | 10306 / 1.092 | 10552 / 1.113 |
| D 6 | 35533 / 2.679 | 35818 / 2.973 | 35533 / 2.931 | 35818 / 2.809 |
| D 6 S | 35533 / 2.721 | 35818 / 2.402 | 35533 / 2.391 | 35818 / 2.585 |
| D 7 | 136984 / 7.386 | 137308 / 7.394 | 136984 / 7.414 | 137308 / 7.500 |
| D 7 S | 136984 / 15.054 | 137308 / 6.659 | 136984 / 6.837 | 137308 / 6.968 |
| D 8 | 565283 / 24.334 | 565646 / 30.366 | 565283 / 15.230 | 565646 / 24.581 |
| D 8 S | 565283 / 17.054 | 565646 / 16.785 | 565283 / 15.035 | 565646 / 16.152 |
| D 9 | 2414190 / 56.060 | 2414592 / 56.610 | 2414190 / 57.864 | 2414592 / 53.024 |
| D 9 S | 2414190 / 58.064 | 2414592 / 53.808 | 2414190 / 53.941 | 2414592 / 52.581 |
| D 10 | ×2 / 228.014 | ×3 / 225.623 | ×2 / 228.984 | ×3 / 224.146 |
| D 10 S | ×8 / 244.290 | ×9 / 244.778 | ×2 / 220.490 | ×3 / 228.113 |
| D 11 | ×4 / 222.175 | ×7 / 214.790 | ×4 / 225.871 | ×7 / 223.453 |
| D 11 S | ×4 / 240.065 | ×7 / 241.009 | ×4 / 215.078 | ×7 / 219.829 |
| D 12 | ×4 / 216.070 | ×7 / 213.492 | ×4 / 212.822 | ×7 / 219.496 |
| D 12 S | ×4 / 232.727 | ×7 / 227.752 | ×4 / 212.231 | ×7 / 219.771 |
| I 1,2 | 8 / 0.028 | 39 / 0.029 | 8 / 0.036 | 39 / 0.041 |
| I 1,2 S | 8 / 0.025 | 39 / 0.024 | 8 / 0.029 | 39 / 0.027 |
| I 2,3 | 426 / 0.140 | 518 / 0.139 | 426 / 0.154 | 518 / 0.137 |
| I 2,3 S | 422 / 0.128 | 518 / 0.142 | 426 / 0.144 | 518 / 0.134 |
| I 2,2 | 154 / 0.078 | 203 / 0.084 | 154 / 0.098 | 203 / 0.085 |
| I 2,2 S | 176 / 0.088 | 229 / 0.087 | 154 / 0.082 | 203 / 0.089 |
| I 3,4 | 2096 / 0.491 | 2313 / 0.494 | 2096 / 0.491 | 2313 / 0.488 |
| I 3,4 S | 2110 / 0.491 | 2331 / 0.454 | 2096 / 0.499 | 2313 / 0.501 |
| I 3,3 | 994 / 0.244 | 1129 / 0.215 | 994 / 0.231 | 1129 / 0.250 |
| I 3,3 S | 903 / 0.212 | 1046 / 0.205 | 994 / 0.244 | 1129 / 0.221 |
| I 4,5 | 12202 / 1.082 | 12622 / 1.074 | 12202 / 1.077 | 12622 / 1.089 |
| I 4,5 S | 12092 / 1.032 | 12524 / 1.000 | 12202 / 1.077 | 12622 / 1.060 |
| I 4,4 | 3786 / 0.473 | 4073 / 0.469 | 3786 / 0.495 | 4073 / 0.465 |
| I 4,4 S | 3277 / 0.450 | 3572 / 0.411 | 3786 / 0.433 | 4073 / 0.478 |
| I 5,6 | 170105 / 6.391 | 170824 / 6.468 | 170105 / 6.182 | 170824 / 6.630 |
| I 5,6 S | 169645 / 4.415 | 170384 / 4.204 | 170105 / 4.255 | 170824 / 4.548 |
| I 5,5 | 10830 / 0.994 | 11353 / 0.814 | 10830 / 0.854 | 11353 / 0.899 |
| I 5,5 S | 7944 / 0.700 | 8479 / 0.663 | 10830 / 0.850 | 11353 / 0.862 |
| I 6,7 | 5807286 / 83.791 | 5808418 / 81.431 | 5807286 / 81.529 | 5808418 / 83.033 |
| I 6,7 S | 5806853 / 84.737 | 5808005 / 83.533 | 5807286 / 81.510 | 5808418 / 82.804 |
| I 6,6 | 25896 / 1.478 | 26757 / 1.426 | 25896 / 1.505 | 26757 / 1.550 |
| I 6,6 S | 19006 / 1.259 | 19883 / 1.255 | 25896 / 1.876 | 26757 / 1.528 |
| I 7,8 | ×5 / 121.523 | ×4 / 123.090 | ×5 / 120.640 | ×4 / 124.816 |
| I 7,8 S | ×6 / 121.025 | ×5 / 121.811 | ×5 / 122.223 | ×4 / 124.868 |
| I 7,7 | 54685 / 2.582 | 56004 / 2.566 | 54685 / 2.600 | 56004 / 2.707 |
| I 7,7 S | 35691 / 1.920 | 37034 / 1.925 | 54685 / 2.657 | 56004 / 2.659 |
| I 8,9 | ×7 / 118.428 | ×5 / 118.297 | ×7 / 114.615 | ×5 / 118.557 |
| I 8,9 S | ×3 / 118.307 | ×7 / 117.174 | ×7 / 113.829 | ×5 / 119.415 |
| I 8,8 | 105348 / 4.473 | 107263 / 4.376 | 105348 / 4.311 | 107263 / 4.685 |
| I 8,8 S | 67257 / 3.144 | 69192 / 3.281 | 105348 / 4.395 | 107263 / 5.459 |
| U 32 | 640 / 0.632 | 1408 / 0.625 | 640 / 0.622 | 1408 / 0.642 |
| U 32 S | 640 / 0.641 | 1408 / 0.666 | 640 / 0.687 | 1408 / 0.712 |
| U 256 | 5120 / 4.920 | 11264 / 4.966 | 5120 / 5.022 | 11264 / 5.465 |
| U 256 S | 5120 / 5.435 | 11264 / 5.149 | 5120 / 5.329 | 11264 / 5.949 |
| B accepted | 80 / 0.073 | 176 / 0.073 | 80 / 0.074 | 176 / 0.078 |
| B accepted S | 80 / 0.102 | 176 / 0.079 | 80 / 0.091 | 176 / 0.125 |
| B search | 426 / 0.120 | 518 / 0.102 | 426 / 0.132 | 518 / 0.235 |
| B search S | 422 / 0.135 | 518 / 0.101 | 426 / 0.104 | 518 / 0.230 |
| B explanation | 521 / 0.158 | 650 / 0.141 | 521 / 0.145 | 650 / 0.204 |
| B explanation S | 521 / 0.146 | 650 / 0.158 | 521 / 0.145 | 650 / 0.161 |
| B singles | 8 / 0.016 | 39 / 0.017 | 8 / 0.018 | 39 / 0.047 |
| B singles S | 8 / 0.018 | 39 / 0.020 | 8 / 0.018 | 39 / 0.023 |
| B derivation | 4 / 0.073 | 4 / 0.064 | 4 / 0.076 | 4 / 0.113 |
| B derivation S | 4 / 0.032 | 4 / 0.025 | 4 / 0.028 | 4 / 0.060 |
| B derivation forks | 11 / 0.077 | 11 / 0.042 | 11 / 0.046 | 11 / 0.080 |
| B derivation forks S | 11 / 0.041 | 11 / 0.040 | 11 / 0.045 | 11 / 0.046 |
| B dangling | 8 / 0.040 | 39 / 0.041 | 8 / 0.041 | 39 / 0.049 |
| B dangling S | 8 / 0.035 | 39 / 0.075 | 8 / 0.045 | 39 / 0.040 |
| B one | 20 / 0.049 | 44 / 0.072 | 20 / 0.061 | 44 / 0.061 |
| B one S | 20 / 0.044 | 44 / 0.066 | 20 / 0.045 | 44 / 0.117 |
| P lineage | 184927 / 67.704 | 240967 / 65.448 | 184927 / 68.789 | 240967 / 75.181 |
| P lineage S | 190798 / 68.308 | 246818 / 65.846 | 184927 / 77.493 | 240967 / 74.639 |
| P derivation | 60870 / 42.908 | 60870 / 43.008 | 60870 / 43.798 | 60870 / 51.580 |
| P derivation S | 60870 / 45.438 | 60870 / 45.329 | 60870 / 47.322 | 60870 / 51.362 |
