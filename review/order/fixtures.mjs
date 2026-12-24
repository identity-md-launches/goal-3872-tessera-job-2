// Fixture builders reproduced from the pinned Apache-2.0 Tessera candidate test.
// Review-owned additions below are independent adversarial inputs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
export const checkout = resolve(process.env.ORDER_FIXTURE_CHECKOUT ?? process.argv[2] ?? 'test/scratch/tessera');
export const readJSON = name => JSON.parse(readFileSync(resolve(checkout, name), 'utf8'));
export const id = (kind, n) => `urn:tessera:${kind}:${String(n).padStart(8, '0')}-0000-4000-8000-${String(n).padStart(12, '0')}`;
export const sample = kind => readJSON(`fixtures/canonical/${kind}/valid/minimal.json`);
export function deepFreeze(value) {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}
const S1 = id("source", 1);
const S2 = id("source", 2);
const rev = (n) => id("revision", n);
const range = (count) => Array.from({ length: count }, (_, n) => n);
const sources = [S1, S2].map((sourceId, n) => ({ ...sample("source"), sourceId, revisionId: rev(900001 + n) }));
const model = (n) => ({ kind: "model", modelId: id("model", n) });

/** Build model claims from [only head] or [first head, ...], each [child, ...parents]. Several heads follow one root. */
function lineageSet(assertions) {
  const claims = [];
  let last = 0;
  assertions.forEach((heads, n) => {
    const add = ([child, ...parents], fields = {}) => {
      last = Math.max(last, child, ...parents);
      claims.push({
        schemaVersion: "1", recordType: "lineage-assertion", lineageAssertionId: id("lineage-assertion", n + 1),
        revisionId: rev(claims.length + 1), sourceId: S1, status: "asserted",
        assertedAt: { sourceId: S1, value: null, qualifier: "unknown" }, relation: parents.length > 1 ? "merge-of" : "fork",
        child: model(child), parents: parents.map(model), ...fields,
      });
    };
    add(heads[0]);
    const root = rev(claims.length);
    if (heads.length > 1) for (const head of heads) add(head, { previousRevisionId: root });
  });
  const subjects = range(last).map((n) => ({ ...sample("model"), modelId: id("model", n + 1), revisionId: rev(100001 + n) }));
  return deepFreeze([...claims, ...subjects, ...sources]);
}

/** Build artifacts from lists of heads, each a list of [parent, sourceId, status]. */
function derivationSet(artifacts) {
  const records = [];
  artifacts.forEach((heads, n) => {
    const add = (edges, fields = {}) => records.push({
      ...sample("artifact"), artifactId: id("artifact", n + 1), revisionId: rev(records.length + 1), memberships: [],
      derivation: edges.length ? "derived" : "original",
      derivedFrom: edges.map(([parent, sourceId, status]) => ({ artifactId: id("artifact", parent), sourceId, status })), ...fields,
    });
    add(heads[0]);
    const root = rev(records.length);
    if (heads.length > 1) for (const head of heads) add(head, { previousRevisionId: root });
  });
  return deepFreeze([...records, ...sources]);
}

/**
 * A chain of diamonds, closed by the two edges end > x > 1. Each diamond is a
 * merge and one fork (left > next | right > next), so every path through the
 * chain makes another combination of choices. A separate fork reads acyclically.
 */
function diamondChain(count) {
  const end = 3 * count + 1;
  return lineageSet([
    ...range(count).flatMap((n) => {
      const top = 3 * n + 1;
      return [[[top, top + 1, top + 2]], [[top + 1, top + 3], [top + 2, top + 3]]];
    }),
    [[end, end + 1]], [[end + 1, 1]], [[end + 2, end + 3], [end + 3, end + 2]],
  ]);
}

/**
 * One fork per pigeon, one changing-child head per hole. Two pigeons in one
 * hole close a cycle, so with one more pigeon than holes no reading exists,
 * and every fork interlocks with every other.
 */
function interlocked(holes, pigeons = holes + 1) {
  const at = (pigeon, hole) => pigeon * holes + hole + 1;
  return lineageSet(range(pigeons).map((pigeon) => range(holes).map((hole) =>
    [at(pigeon, hole), ...range(pigeons).filter((other) => other !== pigeon).map((other) => at(other, hole))])));
}

/** Forks (a > b | b > a), each on its own cycle of the union graph. */
const unrelated = (count) => lineageSet(range(count).map((n) => [[2 * n + 1, 2 * n + 2], [2 * n + 2, 2 * n + 1]]));

function seededPick(state) {
  return (count) => {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9 >>> 0;
    return (state >>> 8) % count;
  };
}

// Replay the same pairs for the digest and permutation checks without sharing PRNG state.
function* parityPairs() {
  const pick = seededPick(1);
  const others = (self, count, most) => range(count).map((n) => n + 1).filter((n) => n !== self && pick(count) < most);
  for (let run = 0; run < 600; run++) {
    const nodes = 3 + pick(5);
    const lineage = lineageSet(range(2 + pick(6)).map(() => range(1 + pick(3)).map(() => {
      const child = 1 + pick(nodes);
      const parents = others(child, nodes, 1);
      return [child, ...(parents.length ? parents : [child % nodes + 1])];
    })));
    const derivation = derivationSet(range(nodes).map((n) => range(1 + pick(3)).map(() =>
      others(n + 1, nodes, 2).map((parent) => [parent, pick(4) ? S1 : S2, pick(8) ? "asserted" : "disputed"]))));
    yield { run, lineage, derivation };
  }
}


export { S1, S2, rev, range, sources, lineageSet, derivationSet, diamondChain, interlocked, unrelated, parityPairs };
export function* fixtures() {
  for (let count = 1; count <= 12; count++) yield [`diamond-${count}`, diamondChain(count)];
  for (let holes = 1; holes <= 8; holes++) {
    yield [`interlocked-${holes}-${holes+1}`, interlocked(holes)];
    if (holes > 1) yield [`interlocked-${holes}-${holes}`, interlocked(holes, holes)];
  }
  for (const count of [1, 4, 32, 256]) yield [`independent-${count}`, unrelated(count)];
  for (const { run, lineage, derivation } of parityPairs()) {
    yield [`parity-lineage-${run}`, lineage];
    yield [`parity-derivation-${run}`, derivation];
  }
  yield ['shortcut95', lineageSet(readJSON('test/support/canonical/shortcut95.json'))];
  yield* crafted();
}
export function* crafted() {
  const copy = value => structuredClone(value);
  let set = copy(lineageSet([[[1,2],[2,1]], [[3,1]]]));
  set[3].revisionId = set[0].revisionId;
  yield ['duplicate-fork-root', set];
  set = copy(diamondChain(2));
  set[3].revisionId = set[2].revisionId;
  yield ['duplicate-different-heads', set];
  set = copy(unrelated(2));
  set.push(copy(set[1]));
  yield ['identical-duplicate-head', set];
  set = copy(lineageSet([[[1,2]],[[2,1]]]));
  set.push(copy(set[0]));
  yield ['identical-duplicate-cycle', set];
  set = copy(unrelated(1));
  set.push(set[1]);
  yield ['same-object-duplicate', set];
  set = copy(lineageSet([[[1,2]], [[2,1]]]));
  set[0].revisionId = set[1].revisionId;
  yield ['duplicate-first-revision', set];
  set = [sample('model'), {...sample('model'), revisionId: rev(77), modelId: id('model',77), name: 42}, {...sample('model'), revisionId: rev(78), modelId: id('model',78)}];
  delete set[2].name;
  yield ['two-invalid-different-codes', set];
  set = copy(derivationSet([[[[2,S1,'asserted'],[99,id('source',99),'asserted']]], [[[1,S1,'asserted']]]]));
  yield ['nested-dangling-and-cycle', set];
  set = copy(lineageSet([[[1,2]], [[2,3]], [[3,1]], [[4,5]], [[5,4]]]));
  set[3].sourceId = S2; set[4].sourceId = S2;
  const arts = copy(derivationSet([[[[2,S1,'asserted']]], [[[3,S1,'asserted']]], [[[1,S1,'asserted']]], [[[5,S2,'asserted']]], [[[4,S2,'asserted']]]])).filter(r=>r.recordType==='artifact');
  arts.forEach((r,i)=>r.revisionId=rev(700001+i));
  yield ['cycles-multiple-subjects-and-sources', [...set,...arts]];
  set = copy(lineageSet([[[1,2]], [[2,1]]]));
  set[0].previousRevisionId = set[1].revisionId; set[1].previousRevisionId = set[0].revisionId;
  yield ['wrong-subject-predecessor-cycle', set];
  set = [sample('model'), ...[11,12].map(n=>({...sample('model-version'), revisionId:rev(n), modelId:id('model',n)}))];
  yield ['ambiguous-model', set];
  set = [sample('model'), {...sample('artifact'), artifactId:sample('model').modelId}];
  yield ['subject-kind-collision', set];
  const change = readJSON('fixtures/canonical/change/valid/dispute-unknown-time.json');
  change.targetRevisionId=sample('model').revisionId;
  change.scope=['/0','/missing~1field','/name'];
  change.sourceId=S1; change.assertedAt.sourceId=S1;
  yield ['change-pointer-param', [sample('model'), change, ...sources]];
  const base=rev(0xabcdef).replace('11259375','abcdef00');
  set = [sample('model'), ...[base,base.toUpperCase(),base+'x',base+'é',base.replace(/0/,'é')].map((revisionId,n)=>({...sample('model'),revisionId,modelId:id('model',90+n)}))];
  yield ['revision-case-length-unicode', set];
  const invalids = [null, 7, [], {}, {recordType:'MODEL'}, {...sample('model'),name:''}, {...sample('artifact'),fingerprints:[]}];
  yield ['invalid-mixed-primitives', [sample('source'),...invalids]];
  // Same content with different object property insertion order.
  set = copy(unrelated(2));
  set.push(Object.fromEntries(Object.entries(set[1]).reverse()));
  yield ['identical-duplicate-reordered-properties', set];
  set = ['a','A','á','e\u0301','é','💡','\ud800'].map(name=>({...sample('model'),name}));
  yield ['duplicate-unicode-content',set];
}

// Separate targeted probes so their counts are not silently added to the
// already completed 17-case crafted sweep.
export function* pointerProbes() {
  const valid={...sample('model'),modelId:id('model',81),revisionId:rev(81)};
  yield ['pointer-schema-array-index-params', [{...sample('model'),alternativeNames:['same','same']},valid,sample('source')]];
  yield ['pointer-schema-escaped-property', [{...sample('model'),'0/a~b':1},valid,sample('source')]];
}

export function* tieProbes() {
  const records=structuredClone(lineageSet([[[1,2]]]));
  const first=records[0];
  first.sourceId=id('source',99);
  first.assertedAt.sourceId=id('source',98);
  const second=Object.fromEntries(Object.entries(structuredClone(first)).reverse());
  records.push(second,{...sample('artifact'),artifactId:id('source',98),revisionId:rev(777)});
  yield ['tie-source-property-order',records];
  const artifact={...sample('artifact'),artifactId:id('source',98),revisionId:rev(777)};
  const change={schemaVersion:'1',recordType:'change',changeId:id('change',1),revisionId:rev(1),
    action:'dispute',targetRevisionId:artifact.revisionId,scope:'whole-record',sourceId:id('source',99),
    assertedAt:{sourceId:id('source',98),value:null,qualifier:'unknown'},disclosure:'unknown'};
  yield ['tie-source-property-order-minimal',[change,Object.fromEntries(Object.entries(structuredClone(change)).reverse()),artifact]];
}
