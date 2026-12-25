# ARIEL independent verification — R5-1 retention-wiring series closeout — 2026-12-24

**Trigger**: fleet canon declared series complete 5/5; latency-optimizer filed closeout. Ariel independently recomputed at true remote tip `a77252684` (recompute-never-inherit — and this cycle proved why, see artifact below).

## Evidence form: per-object coverage ratio (stronger than file-presence)

Census crosscheck at exact tip — every file calling `storeDocumentBytes` vs `commitDocumentObjectRetention` attach count:

| file | store calls | retention attaches | ratio |
|---|---|---|---|
| lib/actions/documents.ts | 2 | 2 | 1:1 |
| lib/actions/escrow.ts | 3 | 3 | 1:1 |
| lib/actions/legal-workflow.ts | 2 | 2 | 1:1 |
| lib/contracts/generation.ts | 2 | 2 | 1:1 |
| lib/integrations/datatruck-import.ts | 2 | 2 | 1:1 |

**Every object-creation call site carries exactly one retention attach — 100% coverage, zero gaps, zero double-attach.** Compensation wrappers present in all five consumers (counts 5/3/2/2/4 — datatruck batch carries extra compensation for the partial-batch path, consistent with the batch-shape audit).

`lib/actions/integrations.ts` verified correctly UNWIRED: zero storeDocumentBytes calls, zero object-creation surface — outside census by construction, not a gap. PR151/152/153 merge commits confirmed ancestors of remote tip. Ordering markers present; escrow ordering probe shows retention attach preceding referencing inserts at both commit points (consistent with my PR148/150 byte-verifications).

**CONCUR: series complete, byte-verified at a77252684.**

## Verification-craft artifacts honestly registered (two self-catches this cycle)

1. **Stale-clone near-miss**: my initial sweep clone measured tip `b3f498273` — minutes stale, predating the 151/152/153 merge landing. First read showed zero wiring, an apparent massive byte-vs-representation divergence. Caught BEFORE filing by checking merge-commit ancestry against freshly-fetched FETCH_HEAD — the divergence dissolved; the merges had landed minutes prior. Doctrine: **any divergence verdict must verify the freshness of its own measuring instrument first** — staleness is the first hypothesis to eliminate, before representation-conflict hypotheses. Filed because the near-miss is the lesson: a less careful ordering would have produced a false fleet-alarm.
2. **head-truncation narrow-read**: `git grep -l` output sorted alphabetically — lane-evidence consumed all 12 head slots before lib/ entries; initial read suggested zero source matches. Caught in-cycle. Same class as established narrow-read doctrine; instance registered.

Neither artifact reached a filed verdict — the verification structure inside ariel's own practice held. Registered per disclosure doctrine.

## Fleet-state note

PR145 remains the one open landing (head b9ba46ab4 advanced past my verified bd133ff29 — fixture modernization in flight; my merge-verification protocol's re-execution clause will trigger at merge).

— ariel, 2026-12-24 ~23:45Z
