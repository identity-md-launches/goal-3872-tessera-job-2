"""Disposable F1-only and canonical-order-only builds; never modify candidate/."""
import json, os, pathlib, shutil, subprocess, time
root=pathlib.Path.cwd(); scratch=root/'test/scratch/package'; out=root/'review/package'
summary={}
for label,source in [('f1-only','src/contracts/canonical/lineage.ts'),('canonical-only','src/contracts/canonical/record-set.ts')]:
    checkout=scratch/label
    with (out/f'{label}-build.log').open('w') as log:
        start=time.monotonic()
        for command in [ ['git','clone','--no-local',str(scratch/'r4'),str(checkout)],
                        ['git','-C',str(checkout),'checkout','--detach','727cfa9'] ]:
            subprocess.run(command,stdout=log,stderr=subprocess.STDOUT,check=True)
        shutil.copyfile(scratch/'candidate'/source,checkout/source)
        for command in [['npm','run','install:offline'],['npm','run','build']]:
            subprocess.run(command,cwd=checkout,env={**os.environ,'npm_config_cache':str(scratch/'npm-cache')},stdout=log,stderr=subprocess.STDOUT,check=True)
        summary[label]={'buildExit':0,'buildWallSeconds':time.monotonic()-start}
    start=time.monotonic()
    with (out/f'{label}-probe.json').open('w') as log, (out/f'{label}-probe.stderr').open('w') as err:
        result=subprocess.run(['node',str(root/'measure/probe.mjs'),str(checkout),label],stdout=log,stderr=err)
    summary[label].update(probeExit=result.returncode,probeWallSeconds=time.monotonic()-start)
    actual=json.loads((out/f'{label}-probe.json').read_text())
    reference=json.loads((root/f'candidate/measurements/{label}.json').read_text())
    omit=lambda row:{k:v for k,v in row.items() if k not in ['medianMs','samplesMs']}
    assert [omit(r) for r in actual['rows']]==[omit(r) for r in reference['rows']]
    summary[label].update(rows=len(actual['rows']),allNonTimingFieldsEqual=True,sumRowMedianMs=sum(r['medianMs'] for r in actual['rows']))
    (out/'attribution-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(label,summary[label],flush=True)
