#!/usr/bin/env bash
set -euo pipefail
ROOT=$(pwd)
SCRATCH="$ROOT/test/scratch/package"
OUT="$ROOT/review/package"
(cd candidate && sha256sum -c SHA256SUMS) > "$OUT/checksums.log" 2>&1
git init --bare "$SCRATCH/empty.git" > "$OUT/bundle.log" 2>&1
git -C "$SCRATCH/empty.git" bundle verify "$ROOT/candidate/tessera-r5.bundle" >> "$OUT/bundle.log" 2>&1
git bundle list-heads candidate/tessera-r5.bundle >> "$OUT/bundle.log" 2>&1
git -C "$SCRATCH/candidate" fsck --full > "$OUT/fsck.log" 2>&1
git -C "$SCRATCH/candidate" show -s --format='%H%n%T%n%P' HEAD > "$OUT/ids.log"
git -C "$SCRATCH/candidate" rev-list --count 727cfa9..HEAD >> "$OUT/ids.log"
git -C "$SCRATCH/candidate" diff --name-status 727cfa9 HEAD > "$OUT/paths.log"
git clone --no-local "$SCRATCH/candidate" "$SCRATCH/r4" > "$OUT/r4-clone.log" 2>&1
git -C "$SCRATCH/r4" checkout --detach 727cfa9 >> "$OUT/r4-clone.log" 2>&1
git clone --no-local "$SCRATCH/r4" "$SCRATCH/patch" > "$OUT/patch.log" 2>&1
git -C "$SCRATCH/patch" apply --check "$ROOT/candidate/tessera-r5.patch" >> "$OUT/patch.log" 2>&1
git -C "$SCRATCH/patch" apply --index "$ROOT/candidate/tessera-r5.patch" >> "$OUT/patch.log" 2>&1
git -C "$SCRATCH/patch" write-tree >> "$OUT/patch.log"
git ls-remote https://github.com/khaed1/Tessera refs/heads/feature/job2-r4-bounded-lineage > "$OUT/upstream.log" 2>&1
git -C "$SCRATCH/candidate" diff --unified=5 727cfa9 HEAD -- test/canonical-conformance.test.mjs test/canonical-lineage-budget.test.mjs > "$OUT/tests.diff"
git -C "$SCRATCH/candidate" diff --unified=5 727cfa9 HEAD -- src docs > "$OUT/source.diff"
