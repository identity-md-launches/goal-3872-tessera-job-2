#!/usr/bin/env bash
# Initial identity verification, run before inspecting candidate code or reports.
pwd
git rev-parse HEAD
rg --files -g '*bundle' -g '*probe*' -g '*manifest*' -g '*SUMS*' -g 'REPORT.md' -g 'package.json' -g '*measurements*'
mkdir -p test/scratch/package review/package artifacts/goal/batches/r5-review/items/package
git clone --no-local --branch tessera-r5 candidate/tessera-r5.bundle test/scratch/package/candidate
git -C test/scratch/package/candidate show -s --format='%H%n%T%n%P' HEAD
command -v node npm
node --version
npm --version
