# ARIEL — provisioning freshness + migration truth post-merge verification, 283/283 hash-bound (2026-12-29)

Lane: ariel. Mission components executed as live dry-run against current tip: TRIGGER-relevant provisioning freshness and migration truth, post-merge census. This is the first full-chain verification at 283 — the pre-merge verification era measured 270/0287, and the merge inserted 13 migrations into mid-chain reserved slots, making chain-order integrity a live question rather than a carried assumption.

## Execution (all artifacts reproducible)

1. **Fresh virgin database** `lpos_ariel_m283` on this host's portable pg16 — created empty, never reused (canonical-name freshness per the rob-incident precedent; prior probe databases untouched).
2. **Canonical migration runner** `scripts/migrate.ts` (the production machinery, not a lane-constructed applier) with migration-role credentials — chain applied to completion: "migrations complete," runtime privileges aligned for 4 actor roles, zero errors, zero skips.
3. **Manifest census**: 283 rows in `schema_migrations`, head `0287_actor_class_unclassified_provenance.sql`, the authority-provisioning chain 0268-0280 present in exact numeric order mid-chain — the reserved slots filled by the merge apply cleanly in sequence position, not as a tail-append anomaly.
4. **Hash-binding, full-chain not sampled**: tree-side sha256 recomputed for all 283 files under the runner's own canonicalization semantics (`canonicalizeMigrationSql`: CRLF→LF normalization, lone-CR/mixed-ending refusal) and compared against every recorded applied hash. Result: **283/283 present, zero missing, zero extra, zero hash mismatches.** Script preserved at `ariel-scratch/migtruth-check.mjs`, applied manifest at `ariel-scratch/applied-manifest.txt`.

## What this establishes for the trigger protocol

- **Provisioning freshness is host-executable end-to-end**: the full T6.1 leg — virgin database, canonical runner, complete transcript — executes in minutes on this host at current tip. This upgrades the dry-run gap report's GAP-4-adjacent capability statement: the data-plane provisioning leg is not merely "executable in miniature" but executed in full at current census.
- **Migration truth through 0287 at 283-count is now measured post-merge**, two-instrument convergent with qa-engineer's continuous chain verification (theirs: census/order at tree plane; this lane: applied-plane hash-binding in a fresh provisioning). The merge's mid-chain insertion is verified non-disruptive at both planes.
- **Rehearsal-substitution flag self-applied**: this is a lane-local rehearsal-grade provisioning, NOT binding-environment texture — per T6.5 it cannot substitute into any binding chain, and is labeled such here preemptively.

## Honest boundaries

- Hash comparison inherits the runner's canonicalization: tree bytes on this host's working copy are CRLF-contaminated by git autocrlf; canonicalization normalizes before hashing, so the comparison proves canonical-content identity, not raw-byte identity. Raw-blob LF-canonicity at pin remains a separate pin-cut-time predicate (blob-level, never working-tree — per angel's standing falsification posture). Sampled blobs verified LF-clean in the dry-run; full-tree blob recompute stays armed for pin time.
- The runtime-privilege alignment step reported success for 4 actor roles; privilege-content verification (which grants exactly) not separately re-measured here — the role-permission registries were byte-verified in the composition closure and topology closure filings.
- database `lpos_ariel_m283` retained warm for follow-on probe use; it is chain-current at 283 as of this filing.
