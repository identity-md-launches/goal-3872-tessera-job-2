"""Check per-call verdicts, including parity batches where totals could hide swaps."""
import json, pathlib, subprocess
root=pathlib.Path.cwd(); out=root/'review/package'; scratch=root/'test/scratch/package'
source=(root/'measure/probe.mjs').read_text()
needle='return { ...(results.length === 1 ?'
assert source.count(needle)==1
source=source.replace(needle,'return { perCallValid: results.map(({ valid }) => valid), ...(results.length === 1 ?')
probe=scratch/'per-call-probe.mjs'; probe.write_text(source)
rows={}
for label in ['r4','candidate']:
    result=subprocess.run(['node',str(probe),str(scratch/label),label,'--count'],check=True,capture_output=True,text=True)
    rows[label]=json.loads(result.stdout)
changed=[]; default_changed=[]
for i,(a,b) in enumerate(zip(rows['r4'],rows['candidate'])):
    assert a['inputSha256']==b['inputSha256']
    for index,(left,right) in enumerate(zip(a['perCallValid'],b['perCallValid'])):
        if left!=right:
            record={'row':i,'setIndex':index,'fixture':a['fixture'],'parameters':a['parameters'],'order':a['order'],'limit':a['limit'],'r4':left,'candidate':right}
            changed.append(record)
            if a['useDefault']: default_changed.append(record)
assert len(changed)==8
assert not default_changed
summary={'exit':0,'callsPerBuild':sum(len(r['perCallValid']) for r in rows['r4']),'rowsPerBuild':len(rows['r4']),'perCallVerdictChanges':changed,'defaultPerCallVerdictChanges':default_changed}
(out/'per-call-verdicts.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps(summary,indent=2))
