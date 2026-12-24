import json, os, pathlib, subprocess, time
root=pathlib.Path.cwd()
out=root/'review/package'
summary={}
for label in ['r4','candidate']:
    checkout=root/'test/scratch/package'/label
    assert not subprocess.check_output(['git','status','--porcelain'],cwd=checkout).strip()
    start=time.monotonic()
    with (out/f'{label}-check.log').open('w') as log:
        result=subprocess.run(['npm','run','check'],cwd=checkout,env={**os.environ,'TESSERA_STRICT_RUNTIME':'1','npm_config_cache':str(root/'test/scratch/package/npm-cache')},stdout=log,stderr=subprocess.STDOUT)
    summary[label]={'exit':result.returncode,'wallSeconds':time.monotonic()-start}
    (out/'check-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(label,summary[label],flush=True)
