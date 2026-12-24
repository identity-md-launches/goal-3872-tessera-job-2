# R5 replacement review

The five independent reviews under `reviews/predecessor/` examined
`0bc39f0d18465e90c2739d388eb79d81f211bcc0`, **not** replacement
`e8292f45e5189b076bcb72cb92c1f7ba3cb69c07`. They are preserved verbatim.
The review below is a fresh local code and behavior check by the integrator.
The five reviewers have not certified this commit.

## Disposition of predecessor findings

Reviewer | ID | Severity | Finding and disposition
---|---|---|---
budget | F-1 | Medium | Missing charge calls could evade the original grouping test. Applied the exact-cost test for 39, 626 and 167 steps, including joins, compression and dropped parents. It checks both the exact limit and one below.
budget | F-2 | Low | Restored the exclusion of schema checks, ordering and other preparation in guide and source.
budget | F-3 | Note | The shortcut95 comment identifies the reconstruction and explains that the original input was unavailable.
callers | F1 | Medium | Equal-content ties could reorder source diagnostics. Added the cached property-order comparison after revision and content, plus the order review's permutation test.
callers | F2 | Low | Retained the charge for rebuilding the single-head union. This is real graph work and the requested exact-cost test includes it. For the two-head loop the increase from 8 to 39 comprises 27 grouping steps and 4 for that second union. A limit of 35 now rejects as undecided.
callers | F3 | Low | The guide omitted the early return's ordering exception. Both guide and code now describe stable ordering of invalid record groups.
callers | F4 | Low | Open. With duplicate revision IDs, predecessor-cycle membership can implicate an occurrence lacking a predecessor field. This predates R5. The set already fails duplicate validation. Changing diagnostic selection exceeds the specified repairs.
findings | L1 | Low | Restored the same-array, same-limit cross-machine guarantee in both places.
findings | N1 | Note | Invalid records could change the keyword sequence. Stable sorting of intact per-record lists addresses this.
order | O1 | Medium | Early schema failures now sort records by newline-joined keywords using compareText. Added the six-permutation test. Sorting individual issues would lose validator order.
order | O2 | Medium | Resolved with callers F1. Included the new tie test only from order fix 2. Field traversal itself is unchanged.
order | N1 | Note | For identical content and layout, occurrence selection still follows caller index. JSON supplies no persistent identity for indistinguishable copies. Paths refer to actual caller positions.
order | N2 | Note | Long duplicate keys can make ordering costly outside the cycle budget. Documented that boundary. No new resource limit or algorithm change.
package | — | None | No high, medium or low findings. Repeated packaging and measurement checks for this replacement.

## Final code review against the five requirements

1. **Grouping.** Traced the shared spend callback through union construction, SCC projection, member indexing, filtering, root walks in both directions, joins and collection. Only roots are joined and the smaller tree attaches to the larger. The grouping-only test isolates a crossing in groupOf before search. Its uncharged control fits and the public validator and parser reject on exhaustion. The three additional costs guard individual charges.
2. **Explanation.** The committed JSON produces 95 records. The test verifies a BudgetExceeded stack in cycleThrough and a root budget issue on both public validation orders. The reconstruction cannot establish byte identity with the original review input.
3. **Default.** Destructuring selects DEFAULT_WORK_LIMIT for undefined. The parser delegates to validation. Tests exercise omitted options, an empty object and explicit undefined on success and exhaustion. The default remains 10,000,000.
4. **Mixed rollback.** Both checks receive the same meter. The saved error count precedes derivation, so lineage exhaustion removes its partial reports and the earlier derivation result together. The mixed test checks separate controls and three orders at 1,000 steps. The dangling reference survives alongside one budget issue.
5. **Ordering.** Relationship passes use canonical indexes, cycle checks use a sorted view, and both cycle pointer fields map back to the original array. Individual failures receive caller paths before sorting. Additional scratch checks compared complete validator and parser issues over 120 permutations with multi-error ties and three option forms. A separate comparison checked ordered keywords, verdicts and requested steps per set across all 76 probe order pairs, avoiding the probe summary's keyword sorting.

No new failure surfaced in these checks. Coverage is finite, uses JSON records and the pinned local runtime, and does not repeat every predecessor mutation or randomized campaign. A separate external review of the replacement remains outstanding.
