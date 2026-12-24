// Independent record builders for this review (shape follows the candidate's own test inputs).
import { pathToFileURL } from "node:url";
export async function load(root) {
  const at = (path) => import(pathToFileURL(`${root}/${path}`).href);
  const { id, sample } = await at("test/support/canonical/index.mjs");
  const api = await at("dist/contracts/canonical/index.js");
  const internals = await at("dist/contracts/canonical/lineage.js");
  const rev = (n) => id("revision", n), S = [id("source", 1), id("source", 2)];
  const sources = S.map((sourceId, n) => ({ ...sample("source"), sourceId, revisionId: rev(900001 + n) }));
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** assertions: [head] or [first, ...competing]; head = [child, ...parents]. disputed: assertions given an extra disputed head. */
  function lin(assertions, { disputed = [], src = () => 0 } = {}) {
    const claims = []; let last = 0;
    assertions.forEach((heads, n) => {
      const add = ([child, ...parents], more = {}) => {
        last = Math.max(last, child, ...parents);
        claims.push({ schemaVersion: "1", recordType: "lineage-assertion", lineageAssertionId: id("lineage-assertion", n + 1),
          revisionId: rev(claims.length + 1), sourceId: S[src(n)], status: "asserted", assertedAt: { sourceId: S[src(n)], value: null, qualifier: "unknown" },
          relation: parents.length > 1 ? "merge-of" : "fork", child: { kind: "model", modelId: id("model", child) },
          parents: parents.map((p) => ({ kind: "model", modelId: id("model", p) })), ...more });
      };
      add(heads[0]); const root = rev(claims.length);
      if (heads.length > 1) for (const head of heads) add(head, { previousRevisionId: root });
      if (disputed.includes(n)) { if (heads.length === 1) add(heads[0], { previousRevisionId: root }); add(heads[0], { previousRevisionId: root, status: "disputed" }); }
    });
    return [...claims, ...range(last).map((n) => ({ ...sample("model"), modelId: id("model", n + 1), revisionId: rev(100001 + n) })), ...sources];
  }
  /** artifacts: list of heads; head = list of [parent, source index]. Returns artifacts only. */
  function der(artifacts, base = 700000) {
    const records = [];
    artifacts.forEach((heads, n) => {
      const add = (edges, more = {}) => records.push({ ...sample("artifact"), artifactId: id("artifact", n + 1), revisionId: rev(base + records.length + 1),
        memberships: [], derivation: edges.length ? "derived" : "original",
        derivedFrom: edges.map(([p, s = 0]) => ({ artifactId: id("artifact", p), sourceId: S[s], status: "asserted" })), ...more });
      add(heads[0]); const root = rev(base + records.length);
      if (heads.length > 1) for (const head of heads) add(head, { previousRevisionId: root });
    });
    return records;
  }
  const diamond = (count) => { const end = 3 * count + 1; return [...range(count).flatMap((n) => { const t = 3 * n + 1;
    return [[[t, t + 1, t + 2]], [[t + 1, t + 3], [t + 2, t + 3]]]; }), [[end, end + 1]], [[end + 1, 1]], [[end + 2, end + 3], [end + 3, end + 2]]]; };
  const interlocked = (holes, pigeons = holes + 1) => range(pigeons).map((p) => range(holes).map((h) =>
    [p * holes + h + 1, ...range(pigeons).filter((o) => o !== p).map((o) => o * holes + h + 1)]));
  const unrelated = (n) => range(n).map((i) => [[2 * i + 1, 2 * i + 2], [2 * i + 2, 2 * i + 1]]);
  return { ...api, internals, id, rev, sources, range, lin, der, diamond, interlocked, unrelated };
}
