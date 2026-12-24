# Commands used

Run from the goal checkout root. Disposable checkouts are under `test/scratch/package/`.
The scripts contain the exact subprocess argument arrays and output destinations.
These are local checks; no hosted CI or upstream writes were used.

1. Initial discovery and ID/runtime checks: commands preserved in `initial-commands.sh`.
2. `bash review/package/verify-package.sh` — checksums, empty-bare bundle verification,
   ref listing, fsck, one-commit count, path listing, offline R4/patch clones,
   patch application/tree reconstruction, upstream read via `git ls-remote`, and diffs.
3. `python3 review/package/run-builds.py` — serial clean R4 and candidate
   `TESSERA_STRICT_RUNTIME=1 npm run check`; wraps the command with a monotonic wall timer.
4. `node review/package/audit-test-sources.mjs` — initial attempt exited 1 because it
   imported candidate fixture support before candidate npm installation completed
   (`test/support/canonical/index.mjs:5`, missing `ajv`). The final script imports
   the unchanged, already-installed R4 support module for both inputs. Re-run exited 0.
5. `node review/package/conformance-path.mjs` — exact conformance input on both builds.
6. `python3 review/package/run-probes.py` — serial commands
   `node measure/probe.mjs test/scratch/package/r4 r4` and
   `node measure/probe.mjs test/scratch/package/candidate combined`
   (the script expands paths to absolute paths).
7. `python3 review/package/compare-results.py` — TAP names with multiplicity,
   all non-timing measurement fields, 76 candidate order pairs, changed verdicts,
   and the complete row-by-row fresh timing table.
8. `python3 review/package/reproduce-attribution.py` — optional disposable R4 clones
   with only `lineage.ts` or `record-set.ts` copied from the candidate. Each runs
   `npm run install:offline`, `npm run build`, and the same probe. This separately
   checks the two attribution measurement files; it is not an extra strict suite run.
9. `python3 review/package/check-per-call-verdicts.py` — separately capture each
   validation boolean, including each parity set, so aggregate counts cannot hide swaps.
10. `git -C test/scratch/package/candidate show -s --format='%H%n%P' 727cfa9`
   and `git -C test/scratch/package/candidate ls-tree -r HEAD` — base parent and
   zero gitlinks (Python assertion on mode 160000), recorded in corresponding logs.
11. `sha256sum -c SHA256SUMS` from the goal root — diagnostic exit 1,
    `SHA256SUMS: No such file or directory`. This is not the package verification:
    the correct `(cd candidate && sha256sum -c SHA256SUMS)` passed all eight files.

Source inspection used `cat`, `sed`, `nl -ba`, `head`, `tail`, and `rg` on the
package, probe, diffs, source files, test helpers and generated logs. `git status
--short` checked delivery scope. A process listing and `wc -l` inspected ongoing
checks; neither changed source nor provided review conclusions. Report-generation
and final assertions are in `write-review.py` and `final-check.py`.

Final generation: `python3 review/package/write-review.py` and
`python3 review/package/final-check.py > review/package/final-check.log`.
Delivered log/TAP files replace the absolute checkout root with `<goal>`; counts,
results, durations and diagnostics are unchanged.
