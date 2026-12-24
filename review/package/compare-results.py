import collections, json, pathlib, re, shutil
root=pathlib.Path.cwd(); out=root/'review/package'; scratch=root/'test/scratch/package'
summary=json.loads((out/'check-summary.json').read_text())
names={}; suites={}
for label in ['r4','candidate']:
    tap=(scratch/label/'.npm-check-cache/test-results.tap').read_text()
    (out/f'{label}-tests.tap').write_text(tap.replace(str(root),'<goal>'))
    summary[label]['tap']={k:float(v) if k=='duration_ms' else int(v) for k,v in re.findall(r'^# (tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) ([\d.]+)$',tap,re.M)}
    # Match each completed TAP node, its diagnostic type, and its ancestor path.
    ancestry={}; current={}; tests=[]; suite_names=[]
    for line in tap.splitlines():
        sub=re.match(r'^( *)# Subtest: (.*)$',line)
        if sub:
            depth=len(sub[1])//4
            ancestry={k:v for k,v in ancestry.items() if k<depth}
            ancestry[depth]=sub[2]
        ok=re.match(r'^( *)(not ok|ok) \d+ - (.*)$',line)
        if ok:
            depth=len(ok[1])//4
            current={'name':' / '.join([ancestry[k] for k in sorted(ancestry) if k<depth]+[ok[3]]),'status':ok[2]}
        kind=re.match(r"^\s+type: '(test|suite)'$",line)
        if kind:
            (tests if kind[1]=='test' else suite_names).append(current.copy())
    assert len(tests)==summary[label]['tap']['tests'],(label,len(tests))
    assert all(t['status']=='ok' for t in tests)
    names[label]=collections.Counter(t['name'] for t in tests)
    suites[label]=collections.Counter(t['name'] for t in suite_names)
    (out/f'{label}-test-names.json').write_text(json.dumps(tests,indent=2)+'\n')
missing=names['r4']-names['candidate']; added=names['candidate']-names['r4']
assert not missing,missing
summary['nameComparison']={'r4Tests':sum(names['r4'].values()),'candidateTests':sum(names['candidate'].values()),'missingWithMultiplicity':dict(missing),'addedWithMultiplicity':dict(added),'suiteNamesEqual':suites['r4']==suites['candidate']}
(out/'test-comparison.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps(summary,indent=2))

# Compare all non-timing fields, including hashes, exact crossings, and inputs.
measurement={}; fresh={}
for label,ref in [('r4','r4'),('candidate','combined')]:
    actual=json.loads((out/f'{label}-probe.json').read_text()); reference=json.loads((root/f'candidate/measurements/{ref}.json').read_text())
    assert len(actual['rows'])==len(reference['rows'])==152
    diffs=[]
    for i,(a,b) in enumerate(zip(actual['rows'],reference['rows'])):
        a={k:v for k,v in a.items() if k not in ['samplesMs','medianMs']}
        b={k:v for k,v in b.items() if k not in ['samplesMs','medianMs']}
        if a!=b: diffs.append({'row':i,'actual':a,'reference':b})
    assert not diffs,diffs
    fresh[label]=actual['rows']
    measurement[label]={'rows':152,'allNonTimingFieldsEqual':True,'sumRowMedianMs':sum(r['medianMs'] for r in actual['rows'])}
verdict_changes=[]; code_changes=[]; order_mismatches=[]
for i,(a,b) in enumerate(zip(fresh['r4'],fresh['candidate'])):
    identity={k:a[k] for k in ['fixture','parameters','order','limit','useDefault']}
    for k in ['fixture','parameters','order','limit','useDefault','inputSha256','sets','records']: assert a[k]==b[k]
    if any(a.get(k)!=b.get(k) for k in ['valid','accepted','rejected']):
        verdict_changes.append({'row':i,**identity,'r4':{k:a[k] for k in ['valid','accepted','rejected'] if k in a},'candidate':{k:b[k] for k in ['valid','accepted','rejected'] if k in b}})
    if a['issueCodes']!=b['issueCodes']: code_changes.append({'row':i,**identity,'r4':a['issueCodes'],'candidate':b['issueCodes']})
    if b['order']=='original':
        other=next(r for r in fresh['candidate'] if r['fixture']==b['fixture'] and r['parameters']==b['parameters'] and r['limit']==b['limit'] and r['useDefault']==b['useDefault'] and r['order']=='shuffle')
        for k in ['valid','accepted','rejected','issueCodes','verdictCodesSha256','stepsToDecision','crossing','decidedStepsSum','crossings','orderedChargesSha256']:
            if b.get(k)!=other.get(k): order_mismatches.append({'row':i,'field':k})
assert not order_mismatches,order_mismatches
measurement.update(verdictChanges=verdict_changes,codeChanges=code_changes,candidateOrderPairs=76,candidateOrderMismatches=order_mismatches)
(out/'measurement-comparison.json').write_text(json.dumps(measurement,indent=2)+'\n')
def step(r):
    if 'crossing' in r: return '>'+str(r['limit'])+' (requested '+str(r['crossing']['requested'])+')'
    if 'stepsToDecision' in r: return str(r['stepsToDecision'])
    return str(r['decidedStepsSum'])+' (sum; '+str(len(r['crossings']))+' crossings)'
lines=['# Fresh R4 / candidate measurements','', 'Every row matches all non-timing reference fields. Timing is median of five calls after two warmups; parity rows include 600 validations. Steps on exhaustion include the refused charge and do not give decision cost.','', '| Row | Input | Order | Limit | R4 steps | R5 steps | R4 median ms | R5 median ms |','|---:|---|---|---:|---|---|---:|---:|']
for i,(a,b) in enumerate(zip(fresh['r4'],fresh['candidate'])):
    lines.append(f"| {i} | {a['fixture']} {json.dumps(a['parameters'],separators=(',',':'))} | {a['order']} | {a['limit']} | {step(a)} | {step(b)} | {a['medianMs']:.6f} | {b['medianMs']:.6f} |")
(out/'measurement-comparison.md').write_text('\n'.join(lines)+'\n')
print(json.dumps(measurement,indent=2))
