#!/usr/bin/env bash
# From the goal checkout after both checks and the patched check.
set -eu
r4=727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f
r5=0bc39f0d18465e90c2739d388eb79d81f211bcc0
tree=4d1f89be535e9a598dfa95fe35405c99b060f444
test "$(git bundle list-heads candidate/tessera-r5.bundle)" = "$r5 refs/heads/tessera-r5"
test "$(git -C test/scratch/r5 log -1 --format='%H %T %P')" = "$r5 $tree $r4"
test "$(git -C test/scratch/r4 rev-parse HEAD)" = "$r4"
test "$(git -C test/scratch/fixed rev-parse HEAD)" = "$r5"
test "$(node -v)" = v24.21.0
test "$(npm -v)" = 11.19.0
for version in r4 r5; do
  test -z "$(git -C test/scratch/$version status --porcelain)"
done
git -C test/scratch/r5 diff --name-only HEAD^ HEAD
git -C test/scratch/r5 apply --check ../../../review/callers/fix-1.patch
git -C test/scratch/fixed diff --check
git -C test/scratch/fixed diff | cmp - review/callers/fix-1.patch
for version in r4 r5 fixed; do
  grep -F '[check] OK:' "test/scratch/$version.log"
done
node review/callers/tie.mjs r4 r5 fixed
node review/callers/check-types.mjs
node review/callers/compare.mjs --verbose
