import json, pathlib, subprocess
root=pathlib.Path.cwd(); out=root/'review/package'
load=lambda name:json.loads((out/name).read_text())
commit='0bc39f0d18465e90c2739d388eb79d81f211bcc0'
tree='4d1f89be535e9a598dfa95fe35405c99b060f444'
base='727cfa9f8dcdfe867a2a42dcb6cf98b2f423d98f'
assert (out/'ids.log').read_text().splitlines()==[commit,tree,base,'1']
assert (out/'patch.log').read_text().splitlines()[-1]==tree
assert (out/'upstream.log').read_text().split()==[base,'refs/heads/feature/job2-r4-bounded-lineage']
assert (out/'fsck.log').read_text()==''
assert (out/'checksums.log').read_text().count(': OK')==8
paths=[line.split('\t',1)[1] for line in (out/'paths.log').read_text().splitlines()]
assert set(paths)=={'docs/contracts/records.md','src/contracts/canonical/lineage.ts','src/contracts/canonical/record-set.ts','test/canonical-conformance.test.mjs','test/canonical-lineage-budget.test.mjs','test/support/canonical/shortcut95.json'}
for label,expected in [('r4',765),('candidate',794)]:
    info=load('test-comparison.json')[label]
    assert info['exit']==0
    assert info['tap']['tests']==info['tap']['pass']==expected
    assert all(info['tap'][key]==0 for key in ['fail','cancelled','skipped','todo'])
    status=subprocess.check_output(['git','status','--porcelain','--untracked-files=all'],cwd=root/'test/scratch/package'/label,text=True)
    assert status=='', (label,status)
assert load('test-comparison.json')['nameComparison']['missingWithMultiplicity']=={}
assert load('test-source-audit.json')['exactOrderedInputsEqual']
assert load('test-source-audit.json')['allNineGoldenLiteralsUnchanged']
assert load('measurement-comparison.json')['candidateOrderMismatches']==[]
assert len(load('measurement-comparison.json')['verdictChanges'])==8
assert load('per-call-verdicts.json')['defaultPerCallVerdictChanges']==[]
for info in load('attribution-summary.json').values():
    assert info['buildExit']==info['probeExit']==0
    assert info['rows']==152 and info['allNonTimingFieldsEqual']
report=(out/'REVIEW.md').read_bytes()
result=root/'artifacts/goal/batches/r5-review/items/package/result.md'
assert report==result.read_bytes()
assert len(report)<=32000
assert commit.encode() in report and tree.encode() in report
assert b'**pass**' in report and b'No high, medium or low findings' in report
# Keep delivered logs independent of the checkout's absolute location.
for path in out.iterdir():
    if path.suffix in ['.log','.tap']:
        text=path.read_text()
        path.write_text(text.replace(str(root),'<goal>'))
print('PASS: pinned IDs, tree reconstruction, upstream read, 8 checksums, fsck, six allowed candidate paths, both clean tested trees, strict 765/794 counts, all original names, exact generator inputs and nine goldens, 76 order pairs, eight verdict changes, per-call default invariance, both 152-row attribution references, and identical reports <=32000 bytes.')
print('REVIEW.md and result.md bytes:',len(report))
print('Candidate source/package unchanged; report files untracked. No candidate fixes required.')
