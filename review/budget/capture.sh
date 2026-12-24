#!/bin/bash
# usage: capture.sh <scratch> ; run the R4 canonical suites on the instrumented R4 copy and keep every set with lineage that reaches checkLineage.
S=$(cd "$1"; pwd); cat > "$S/capture-hook.mjs" <<'H'
import { appendFileSync } from "node:fs";
const seen = new Set();
globalThis.PROBE = { sets(records) { if (!records.some((r) => r.recordType === "lineage-assertion")) return;
  const line = JSON.stringify(records); if (seen.has(line)) return; seen.add(line); appendFileSync(process.env.CAPTURE, line + "\n"); } };
H
rm -f "$S/captured.jsonl"; cd "$S/r4i"
CAPTURE="$S/captured.jsonl" NODE_OPTIONS="--import $S/capture-hook.mjs" node --test --test-reporter=tap test/canonical-*.test.mjs | grep -E '^# (tests|pass|fail)|^not ok'
wc -l "$S/captured.jsonl"
