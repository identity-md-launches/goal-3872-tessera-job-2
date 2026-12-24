import assert from "node:assert/strict";
import { isDeepStrictEqual as equal } from "node:util";
import { registerHooks } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { sample, id, listJson, readJson, deepFreeze } from "../../test/scratch/r4/test/support/canonical/index.mjs";

const root = new URL("../../test/scratch/", import.meta.url);
const dist = version => new URL(version + "/dist/contracts/canonical/", root);
const versions = ["r4", "r5"];
const apis = await Promise.all(versions.map(v => import(new URL("index.js", dist(v)))));
const keys = Object.keys(apis[0]);
assert.deepEqual(keys, Object.keys(apis[1]));
for (const k of keys) {
  const signature = x => typeof x === "function" ? [x.name,x.length] : x;
  assert.deepEqual(signature(apis[0][k]), signature(apis[1][k]));
}
const declarations = v => readdirSync(new URL(v+"/dist/",root),{recursive:true}).filter(f=>f.endsWith(".d.ts")).sort();
assert.deepEqual(declarations("r4"),declarations("r5"));
let changedComments = [];
for (const f of declarations("r4")) {
  const [a,b] = versions.map(v=>readFileSync(new URL(v+"/dist/"+f,root),"utf8"));
  if (a !== b) changedComments.push(f);
  const strip = s=>s.replace(/\/\*[\s\S]*?\*\//g,"");
  assert.equal(strip(a),strip(b));
}
console.log("runtime exports, declarations, comment changes",keys.length,declarations("r4").length,changedComments);

// Separate in-memory module instances. Observe each charge before forwarding
// it to the real budget. Neither public API import above is instrumented.
const hooks = registerHooks({load(url, ctx, next) {
  const out = next(url,ctx);
  if (!url.endsWith("?probe")) return out;
  let source = String(out.source);
  if (url.endsWith(".js?probe")) {
    source = source.replace("workBudget }", "workBudget as realBudget }") + `
export let steps, crossing;
function workBudget(limit) {
  steps=0; crossing="";
  const spend=realBudget(limit);
  return n=>{ steps+=n; try { spend(n); } catch(e){crossing=e.stack.split("\\n").slice(3,6).map(l=>l.trim().split(" ")[1].split("/").pop()).join("/"); throw e} };
}`;
  } else {
    // Reuse R4's original generators and seeded loop, retaining the input arrays.
    const loop = source.slice(source.indexOf("  let state = 1;"),source.indexOf("  const summary ="));
    source = source.slice(0,source.indexOf("const digest")) +
      "export {lineageSet,derivationSet,diamondChain,unrelated,interlocked,S1}; export function pairs() {" +
      loop.replaceAll("validateRecordSet(","(") + "return results;}";
  }
  return {...out,source};
}});
const probes = await Promise.all(versions.map(v=>import(new URL("record-set.js?probe",dist(v)))));
const {lineageSet,derivationSet,diamondChain,unrelated,interlocked,S1,pairs} =
  await import(new URL("r4/test/canonical-lineage-budget.test.mjs?probe",root));
hooks.deregister();
const budget = "validation-budget-exceeded";
let calls = 0;
function run(i, set, ...args) {
  calls++;
  const api = apis[i], p = probes[i];
  const result = api.validateRecordSet(set,...args);
  assert.deepEqual(p.validateRecordSet(set,...args),result);
  const {valid,errors} = result;
  if (valid) {
    assert.equal(result.value,set);
    assert.equal(api.parseRecordSet(set,...args),set);
  } else {
    assert.throws(()=>api.parseRecordSet(set,...args), e=>{
      assert(e instanceof api.RecordValidationError);
      assert.equal(e.contract,"RecordSet");
      assert.deepEqual(e.errors,errors);
      assert.equal(e.message,"RecordSet: "+errors.map(x=>(x.path||"<root>")+" ["+x.keyword+"] "+x.message).join("; "));
      return true;
    });
  }
  const exhausted = errors.some(e=>e.keyword===budget);
  assert.equal(exhausted, Boolean(p.crossing));
  if(exhausted) {
    assert(!valid);
    assert.equal(errors.filter(e=>e.keyword===budget).length,1);
    assert(!errors.some(e=>["lineage-cycle","derivation-cycle"].includes(e.keyword)));
    const e = errors.find(e=>e.keyword===budget);
    assert.equal(e.path,""); assert.equal(e.instancePath,"");
    assert.equal(e.params.limit,args[0]?.workLimit ?? 10000000);
  }
  return {valid,errors,steps:p.steps,crossing:p.crossing};
}
const summary = r=>[r.steps,r.valid?"OK":r.errors.map(e=>e.keyword+e.path).join(" "),r.crossing].filter(x=>x!=="").join(" ");
const codes = r=>r.errors.map(e=>e.keyword);
const normalized = (r,n)=>r.errors.map(e=>{
  const fix=x=>x.replace(/^\/(\d+)(?=\/|$)/,(_,i)=>"/"+(n-1-i));
  return {...e,path:fix(e.path),instancePath:fix(e.instancePath)};
});
const stats = {};
function compare(group,name,set,options,invalid=false) {
  deepFreeze(set);
  const [a,b,c,d]=[0,1].flatMap(i=>[set,set.toReversed()].map(s=>run(i,deepFreeze(s),options)));
  assert.equal(c.valid,d.valid);
  assert.equal(c.steps,d.steps);
  if(!invalid) {
    assert.deepEqual(codes(c),codes(d));
    if(new Set(set.map(r=>JSON.stringify(r))).size===set.length)
      assert.deepEqual(c.errors,normalized(d,set.length),name);
  }
  const bucket=stats[group]??={n:0,changes:[0,0],codeChanges:[0,0],stepChanges:[0,0],accepted:[0,0,0,0],steps:[0,0,0,0],issues:[0,0,0,0]};
  bucket.n++;
  [a,b,c,d].forEach((r,i)=>{
    bucket.accepted[i]+=Number(r.valid);bucket.steps[i]+=r.steps;bucket.issues[i]+=r.errors.length;
  });
  for(const [i,x,y] of [[0,a,c],[1,b,d]]) {
    bucket.changes[i]+=Number(!equal(x.errors,y.errors));
    bucket.codeChanges[i]+=Number(!equal(codes(x),codes(y)));
    bucket.stepChanges[i]+=Number(x.steps!==y.steps);
  }
  if(!group.startsWith("generated") || process.argv.includes("--verbose"))
    console.log(name,[a,b,c,d].map(summary).join(" | "));
  return [a,b,c,d];
}
const fixture = f=>readJson("fixtures/canonical/"+f+".json");
for(const kind of ["valid","invalid"]) {
  const dir="fixtures/canonical/sets/"+kind;
  for(const f of listJson(dir)) compare("fixtures",f,readJson(dir+"/"+f));
}
const rev=n=>id("revision",n);
const m=sample("model"), v=sample("model-version"), a=sample("artifact"), s=sample("source");
const second={...m,modelId:id("model",9),revisionId:rev(9)};
const fork={...v,revisionId:rev(10),previousRevisionId:v.revisionId,modelId:second.modelId};
const change={...fixture("change/valid/correction"),sourceId:S1,targetRevisionId:m.revisionId};
change.assertedAt.sourceId=S1;
delete change.evidenceRevisionIds;
const assessment=sample("completeness-assessment"), manifest=sample("package-manifest");
assessment.manifest.manifestRevisionId=manifest.revisionId;
const source=sourceId=>({...s,sourceId});
const event=fixture("occurrence/valid-complete-receipt"), t=fixture("transformation/valid-unresolved-input");
const pinned=pin=>({...a,artifactId:pin.artifactId,revisionId:pin.artifactRevisionId});
t.occurrences=[{occurrenceId:event.occurrenceId,occurrenceRevisionId:event.revisionId}];
const loop=[[[2,S1,"asserted"]],[[1,S1,"asserted"]]].map(edges=>[edges]);
const deriv=derivationSet(loop);
const mixed=structuredClone([...deriv.slice(0,2).map((r,i)=>({...r,revisionId:rev(700001+i)})),...diamondChain(6)]);
mixed.at(-2).previousRevisionId=rev(800001);
const craft = {
  ambiguous:[v,fork,second,m],
  majority:[v,fork,{...fork,revisionId:rev(11)},second,m],
  cross:[m,{...a,artifactId:m.modelId},v],
  tiePin:[m,{...s,revisionId:m.revisionId},{...m,revisionId:rev(7),previousRevisionId:m.revisionId}],
  tieSubject:[m,{...second,revisionId:m.revisionId},{...m,revisionId:rev(7),previousRevisionId:m.revisionId}],
  tieCycle:[...fixture("sets/invalid/predecessor-cycle"),{...s,revisionId:m.revisionId}],
  identical:[m,{...m}],
  change:[m,s,change,{...change,revisionId:rev(39)}],
  coverage:[manifest,assessment,source(manifest.sourceId),{...source(assessment.assessor.sourceId),revisionId:rev(5)}],
  occurrence:[event,t,pinned(event.artifact),pinned(t.output),source(event.originSourceId)],
  multi:[{...m,previousRevisionId:rev(77)},v,{...a,artifactId:m.modelId},{...s,previousRevisionId:m.revisionId}],
  invalid:[null,{...m,trusted:true},v],
  sparse:[,m,{...v,modelId:undefined}],
  mixed,
};
for(const [name,set] of Object.entries(craft)) compare("craft",name,set,undefined,["invalid","sparse"].includes(name));
compare("limits","mixed1000",mixed,{workLimit:1000});
const cases={
  singles:lineageSet([[[1,2]],[[2,1]]]),deriv,optional:derivationSet([[[],[[2,S1,"asserted"]]],loop[1]]),
  acyclic:lineageSet([[[1,2]]]),
  shortcut:lineageSet(JSON.parse(readFileSync(new URL("r5/test/support/canonical/shortcut95.json",root)))),
};
const dangling=structuredClone(cases.singles);
dangling[0].previousRevisionId=rev(999);
cases.dangling=dangling;
for(const n of [1,2,4,6,8,12]) cases["diamond"+n]=diamondChain(n);
for(const n of [1,2,3,4,5,6,8]) cases["inter"+n]=interlocked(n);
for(const n of [2,4,6]) cases["square"+n]=interlocked(n,n);
for(const n of [1,4,32,256]) cases["forks"+n]=unrelated(n);
for(const [name,set] of Object.entries(cases)) {
  const [a,b,c,d]=compare("budget",name,set);
  if(c.valid && a.valid && c.steps>a.steps && a.steps>0) {
    const low=compare("limits",name+"@"+a.steps,set,{workLimit:a.steps});
    assert(low[0].valid && low[2].crossing);
    assert(run(1,set,{workLimit:c.steps-1}).crossing);
    assert(run(1,set,{workLimit:c.steps}).valid);
  }
}
compare("limits","square6@26757",cases.square6,{workLimit:26757});
compare("limits","singles@35",cases.singles,{workLimit:35});
compare("limits","singles@39",cases.singles,{workLimit:39});
compare("limits","dangling@1",cases.dangling,{workLimit:1});
for(const i of [0,1]){
  const result=run(i,craft.ambiguous.toReversed());
  console.log("ambiguous params",result.errors[0].params);
  assert.equal(result.errors[0].params.model,i===0 ? second.modelId : m.modelId);
  const {checkLineage}=await import(new URL("lineage.js",dist(versions[i])));
  const charges={};
  checkLineage(cases.singles,new Map(cases.singles.map(r=>[r.revisionId,r])),[],n=>{
    const stack=new Error().stack;
    const phase=stack.includes("stronglyConnected (")?"scc":stack.includes("cyclicGroups (")?"group":
      stack.includes("unionOf (")?"secondUnion":"closing";
    charges[phase]=(charges[phase]??0)+n;
  });
  console.log("singles charges",charges);
}
for(const [name,set] of Object.entries({diamond:cases.diamond12,ok:cases.forks1,cycle:cases.singles})) {
  for(const i of [0,1]) {
    const expected=run(i,set);
    for(const opt of [{},{workLimit:undefined},{workLimit:10000000}]) assert.deepEqual(run(i,set,opt),expected,name);
  }
}
for(const api of apis) for(const fn of [api.parseRecordSet,api.validateRecordSet]) {
  for(const workLimit of [0,-1,1.5,NaN,Infinity,"9",null,false,2n,Number.MAX_SAFE_INTEGER+1])
    assert.throws(()=>fn(null,{workLimit}),{name:"RangeError",message:"workLimit must be a positive safe integer"});
  assert.throws(()=>fn([],null),TypeError);
}
for(const i of [0,1]) {
  console.log("nonarray",summary(run(i,null)));
  assert(run(i,[],{workLimit:Number.MAX_SAFE_INTEGER}).valid);
}
for(const [kind,sets] of Object.entries(pairs())) {
  assert.equal(sets.length,600);
  let saved=0,extra=0,smaller=0,larger=0;
  sets.forEach((set,i)=>{
    const [a,b,c,d]=compare("generated"+kind,kind+i,set);
    assert.deepEqual(a.errors,c.errors);
    if (b.steps>d.steps) saved++;
    if (b.steps<d.steps) extra++;
    if (b.errors.length>d.errors.length) smaller++;
    if (b.errors.length<d.errors.length) larger++;
  });
  console.log(kind,"R5 reversed relative to R4 reversed",{saved,extra,smaller,larger});
}
console.log(JSON.stringify(stats,null,2),"public pairs + measured validations",calls);
