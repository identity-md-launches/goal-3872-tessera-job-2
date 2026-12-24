import json, pathlib, subprocess, time
root=pathlib.Path.cwd()
out=root/'review/package'
summary={}
for label,reference in [('r4','r4'),('candidate','combined')]:
    start=time.monotonic()
    with (out/f'{label}-probe.json').open('w') as log, (out/f'{label}-probe.stderr').open('w') as err:
        result=subprocess.run(['node',str(root/'measure/probe.mjs'),str(root/'test/scratch/package'/label),reference],stdout=log,stderr=err)
    summary[label]={'exit':result.returncode,'wallSeconds':time.monotonic()-start}
    (out/'probe-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(label,summary[label],flush=True)
