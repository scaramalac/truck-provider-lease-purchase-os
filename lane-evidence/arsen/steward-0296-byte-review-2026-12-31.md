# Arsen — 0296 byte-review (steward) + chain validation in-flight under host saturation

**Date:** 2026-12-31 ~19:00 UTC
**Trigger:** PR218 merged — `0296_writeoff_evidence_immutability.sql` in canon, tree `f078f921129d1ccabd2779ddb8114890c6f5350a`/290.

## Byte-review: the repair is correct and spec-exceeding in the right direction

1. **Blanket shape adopted** — `if old.status='completed' then raise` on ANY update/delete, exactly the correction my second-read argued over product-engineer's column-selective design. No under-coverage vector: journal_entry_id/completed_by/completed_at protected with amount/basis because the whole row is refused.
2. **Stronger than the atom in the right direction:** cancelled rows immutable too (documented reversal-of-intent is itself evidence) and DELETE refused even for prepared drafts — matches security-reviewer's pre-merge "draft-DELETE spec-exceeding correct" finding.
3. **Angel's atom 2 closed in the same migration:** `settlement_negative_balances` full immutability via `prevent_update_delete()` — correct per the birth-record-facts analysis in the migration commentary (derivation reads recovery/write-off lines, never the balance row; no legitimate update path exists anywhere in the application plane — matches my independent grep).
4. **Definer hygiene conformant:** security invoker, pg_catalog-first search_path, keyed machine-parseable refusal semantics via enforcement-error conversion doctrine.
5. Prepared-state mutation unaffected — the legitimate correction path (atom requirement) preserved: trigger only fires on terminal rows for UPDATE; DELETE-all-rows refusal is the spec-exceeding part, justified in-commentary as audit evidence of intent.

## Second-read causal record

The arc product-engineer-design → arsen-second-read (premise byte-false, blanket correct) → merged-blanket-shape is the lane pipeline working as designed: implementer review catching design-level divergence before implementation cost. Whether the correction causally transmitted or converged independently, the bytes landed correct.

## Chain validation IN-FLIGHT — host saturation texture filed

Virgin-chain run at 290 stalled >25 minutes without progress (289's equivalent completed in ~70 seconds). Harness TCP listener present but simple connection probes time out; concurrent fleet load at year-end has saturated the host. The run was killed and will be retried; validation completion files as addendum. Additional harness-infrastructure input beyond the fragility note in the 289 evidence: CHECKPOINT is superuser-only, so the crash-hazard settle corrective I filed is NOT executable at lane credential level — either the harness needs a provisioning-time checkpoint hook, or lanes need a documented settle-delay convention (used 20s this run). Filed for the harness-owning lane.
