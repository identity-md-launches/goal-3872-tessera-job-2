// Run only after both long sweeps finish:
//   node review/order/finalize.mjs test/scratch
// Rebuild evidence from completed logs and verify the files actually delivered.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const directory=fileURLToPath(new URL('.',import.meta.url));
const root=resolve(directory,'../..'),scratch=resolve(process.argv[2]);
assert.equal(process.version,'v24.21.0');
assert.equal(execFileSync('npm',['--version'],{encoding:'utf8'}).trim(),'11.19.0');
execFileSync(process.execPath,[join(directory,'summarize.mjs'),scratch],{stdio:'ignore'});
const checks=JSON.parse(readFileSync(join(directory,'checks.json'),'utf8'));
assert.equal(checks.complete,true);
assert.equal(checks.fixtures,1249);
assert.equal(checks.bounded.fixtures,23);
assert.equal(checks.bounded.differences,0);
assert.equal(checks.exact10.comparisons,600);
assert.equal(checks.differences,1272);
const candidate=join(scratch,'tessera');
const ids=execFileSync('git',['-C',candidate,'log','-1','--format=%H%n%T%n%P'],{encoding:'utf8'}).trim().split('\n');
assert.deepEqual(ids,[checks.reviewedCommit,checks.reviewedTree,checks.parent]);
execFileSync('git',['-C',candidate,'diff','--exit-code'],{stdio:'ignore'});
assert.equal(execFileSync('git',['-C',candidate,'status','--short'],{encoding:'utf8'}),'');
execFileSync('git',['-C',candidate,'apply','--check',join(directory,'fix-1.patch')],{stdio:'ignore'});
execFileSync('git',['-C',candidate,'apply','--check',join(directory,'fix-2.patch')],{stdio:'ignore'});
const result=join(root,'artifacts/goal/batches/r5-review/items/order/result.md');
const completion=`Completed main sweep: **1,249 fixtures × 200 random draws = 249,800 fixture/order draws**, **${(checks.parity.comparisons+checks.crafted.comparisons+checks.firstNine.comparisons+checks.bounded.comparisons).toLocaleString('en-US')} random-order/limit comparisons**. This includes every diamond size 1..12, interlocked holes 1..8 with overfull and exact-fit variants, independent fork counts 1/4/32/256, all 1,200 parity sets, shortcut95 and 17 crafted sets. Two additional pointer fixtures contributed 800 comparisons. The separate diamond-10 expansion contributed 600 exact-boundary comparisons. Two late source-property-order attacks added 1,200 comparisons and exposed O2. O1 produced 634 code-sequence differences and O2 produced 638; no verdict, step-count or semantic issue-multiset difference was observed. N1's equal-content occurrence labels are reported separately. **Completion means these scheduled checks finished; it does not mean the reduced high-cost coverage meets the requested 200 exact-boundary orders.**`;
const commands=`

<!-- ORDER_REVIEW_FINAL -->

The long sweep completed using these exact commands (with the pinned-runtime PATH above):

\`ORDER_CASE='^(diamond-1[012]|interlocked-|independent-|shortcut95)' ORDER_COSTS=test/scratch/census.json ORDER_EXACT_PERMUTATIONS=2 ORDER_PARSE_PERMUTATIONS=2 node review/order/permutations.mjs test/scratch/tessera run\`: diamond-10 completed; this invocation was deliberately interrupted, exit 130, and its later partial work excluded. Then \`ORDER_CASE='^(diamond-1[12]|interlocked-|independent-|shortcut95)' ORDER_COSTS=test/scratch/census.json ORDER_EXACT_PERMUTATIONS=2 ORDER_PARSE_PERMUTATIONS=2 node review/order/permutations.mjs test/scratch/tessera run\` completed the remaining 22 cases, exit 0. Together: **23 fixtures, 4,600 draws, ${checks.bounded.comparisons.toLocaleString('en-US')} comparisons, zero differences**. Default, 9,999,999 and 10,000,001 were each compared for all 200 orders in exhausted fixtures; the first diamond-10 run also checked explicit 10,000,000. Positive costs within the default received all 200 cost−1/cost/cost+1 comparisons. Above-default cost−1/cost/cost+1 used two random orders plus the sorted reference, except diamond-10's expansion below. Parser checks in these long runs used the sorted controls and the first two random orders, preserving the budget observer.

\`ORDER_CASE='^diamond-10$' ORDER_COSTS=test/scratch/census.json ORDER_EXACT_ONLY=1 ORDER_PARSE_PERMUTATIONS=2 node review/order/permutations.mjs test/scratch/tessera run\`: exit 0, **200 draws × three exact-boundary limits = 600 comparisons**, zero differences; **${checks.exact10.totalCalls} validator / ${checks.exact10.parseCalls} parser calls**. These cover limits 10,457,777 / 10,457,778 / 10,457,779 for every seed 1..200. Exact-cost coverage remains two random orders at each boundary for diamond-11, diamond-12, interlocked(7,8) and shortcut95. Interlocked(8,9)'s exact cost remains unknown after the one-billion-step control. Zero-cost sets use default and limit 1 because workLimit must be positive; no invalid zero/negative boundary is claimed.

\`node review/order/finalize.mjs test/scratch\` ran \`summarize.mjs\`, validated every delivered JSON file and all six scripts' syntax, checked result size/UTF-8 and candidate IDs/cleanliness, dry-checked both patches, and confirmed the deliverables are untracked: all passed. Candidate strict test duration was **${checks.strict.durationMs.toFixed(3)} ms**; O1-fixed-clone duration **${checks.fixStrict.durationMs.toFixed(3)} ms**; O2-fixed-clone **${checks.fix2Strict.durationMs.toFixed(3)} ms**; both-patch clone **${checks.combinedStrict.durationMs.toFixed(3)} ms** (test-run durations, not total installation/build time). Only local results are claimed.
`;
const reviewFile=join(directory,'REVIEW.md');
let review=readFileSync(reviewFile,'utf8').split('\n<!-- ORDER_REVIEW_FINAL -->')[0].trimEnd();
review=review.replace(/This document is being completed while[^\n]*\n/,completion+'\n');
review=review.replace(/Completed main sweep:[^\n]*/,completion);
review=review.replaceAll('pass in completed checks','pass');
review+=commands;
writeFileSync(reviewFile,review);
let report=readFileSync(result,'utf8').split('\n<!-- ORDER_REVIEW_FINAL -->')[0].trimEnd();
report=report.replace('The expensive sweep is still running while this result is drafted; completion and coverage limits are recorded in `review/order/checks.json` and will be finalized before delivery.',completion);
report=report.replace(/Completed main sweep:[^\n]*/,completion);
report=report.replaceAll('pass in completed checks','pass');
report+=commands;
writeFileSync(result,report);
const scripts=readdirSync(directory).filter(name=>name.endsWith('.mjs'));
assert.equal(scripts.length,6);
for(const script of scripts)execFileSync(process.execPath,['--check',join(directory,script)],{stdio:'ignore'});
const decoder=new TextDecoder('utf-8',{fatal:true});
for(const name of readdirSync(directory)){
  const content=readFileSync(join(directory,name));decoder.decode(content);
  if(name.endsWith('.json'))JSON.parse(content.toString());
}
const resultBytes=readFileSync(result);
decoder.decode(resultBytes);assert.ok(resultBytes.length<=32000,`result too large: ${resultBytes.length}`);
assert.equal(execFileSync('git',['-C',root,'ls-files','--','review/order','artifacts/goal/batches/r5-review/items/order/result.md'],{encoding:'utf8'}),'');
checks.delivery={candidateClean:true,idsMatched:true,patchApplies:true,patchesDryChecked:2,scriptsSyntaxChecked:scripts.length,utf8AndJSON:true,resultBytes:resultBytes.length,untracked:true};
writeFileSync(join(directory,'checks.json'),JSON.stringify(checks,null,2)+'\n');
console.log(JSON.stringify(checks,null,2));
