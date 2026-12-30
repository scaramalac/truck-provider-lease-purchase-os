# D5 Write-Off Closure Tranche — Implementation Evidence

**Author**: product-engineer (palm-walkover) | **Date**: 2026-12-30 | **PR**: #209 (branch `devin/negative-election-effect-chain`, stacked on PR208) | **Migration**: `db/migrations/0292_negative_balance_writeoff_closure.sql`
**Trigger**: compliance `pr209-prelanding-doctrine-verification` — D5 termination machinery absent, blocking-shape registered pre-merge with the explicit guidance: closure pathway cheap at this altitude, expensive retroactively. pat delta-637 registered the blocking shape at the fleet gate.

---

## The repair shape — what landed

### Migration 0292 — closure substrate

- `settlement_negative_balance_write_offs`: lifecycle table. `status` in (`prepared`, `completed`, `cancelled`) with a lifecycle-coherence check constraint enforcing that completion facts (amount, journal, completing principal, timestamp) exist exactly for completed rows and never otherwise; `completed_by <> prepared_by` enforced at the row plane
- **Partial unique index** `(organization_id, negative_balance_id) where status in ('prepared','completed')` — one active closure lifecycle per balance. Completed terminality is one-shot; cancelled preparations free the balance for a fresh documented lifecycle (abandoned preparation must not permanently block closure — operational texture)
- **Derivation extension**: `settlement_negative_balance_outstanding` subtracts write-off amounts from `status='completed'` rows only. Outstanding after completion derives to exactly zero; the sweep input filters zero-outstanding rows at the application plane (pre-existing filter byte-verified), so written-off balances self-exclude by construction — no mutable exclusion flag to drift
- **Account 5210** `Negative settlement balance write-off` (expense/debit) joins the chart — the debit side of the closure journal
- **RLS**: tenant isolation with contractor-own visibility — the documented closure decision, its basis, and even the pending preparation are visible to the protected party. Closure is never silent in either direction
- **Registry**: `mutable_no_delete` for management/system — lifecycle rows are workflow artifacts while prepared and immutable financial evidence once completed (mirrors the settlement lifecycle texture); contractor `read_only`; anonymous `no_access`. Realignment atomic in-transaction

### Actions — the two-key lifecycle (the shape the ledger forced)

`prepareNegativeBalanceWriteOffAction` / `completeNegativeBalanceWriteOffAction` / `cancelNegativeBalanceWriteOffAction` in `lib/actions/settlements.ts`.

**The design forcing function, honestly registered**: the first implementation composed the write-off as a single-ceremony action whose posting batch carried the acting principal as both preparer and approver. `post_journal_entry` correctly refused — separation of duties is structural at the ledger plane, not materiality-scaled. Compliance's "two-key where materiality warrants" hedge **dissolves at the ledger plane**: there is no lawful single-principal posting in this estate, so the closure ceremony is a genuine two-key lifecycle exactly as the settlement prepare/approve/post chain is. Verification caught this pre-landing — the enforcement plane byte-confirmed operational exactly as designed (same texture as the 0291 trigger-enforcement findings).

**Permission-axis analysis (byte-verified)**: ledger.prepare+ledger.post → `accounting`; ledger.approve+settlement.correct → `financial_controller`. The axes are disjoint by design — no single role spans prepare and approve. The batch voucher texture therefore mirrors the ratified reversal precedent exactly: the write-off is the terminal closure event of the artifact chain the origin settlement's control-plane pair vouched, so the closure batch inherits that pair (origin batch `prepared_by`/`approved_by`). The **decision-plane** actors are byte-exact in the write_offs row (`prepared_by`/`completed_by` columns) and the audit log — attribution of the closure decision is never laundered through voucher inheritance. **Registered openly for post-hoc adjudication**: if the fleet doctrine prefers batch vouchers to be the lifecycle actors themselves, the permission axes would need a role carrying both settlement.correct and ledger-plane eligibility — a security-plane decision, not a construction one.

- **prepare**: `settlement.correct` permission, documented basis mandatory (blank → keyed `write-off-basis-required`, nothing written), origin must be posted, outstanding must be positive (`write-off-nothing-outstanding`), no active lifecycle (`write-off-already-closed`). Audit-logged
- **complete**: `settlement.correct` + fresh `financial_approval` step-up ceremony + **distinct-principal guard** (preparer cannot complete — action-plane throw, row-plane check constraint backstop). Re-derives outstanding at completion time (truthful amount), posts the closure journal (debit 5210, credit species account 1100/1110 by origin species), transitions the row `prepared → completed` with the status predicate as the atomic race guard — exactly one completion can land; a concurrent loser throws rather than double-closing. Audit-logged with journal linkage
- **cancel**: documented reason mandatory (`write-off-cancellation-reason-required`); only prepared rows cancel; completion facts impossible on cancelled rows by check constraint

### Reversal terminality guard

Origin reversal after completed write-off is blocked at the action plane: reversing the origin would reverse the species-account debit while the write-off credit stands, stranding the account negative — ledger-incoherent by construction, no lawful reversal ordering through closure. The write-off is the terminal documented act.

### Visibility surfaces

- **Management** `/settlements`: negative-balance recovery posture card — species, origin period, original/outstanding derivation, chain state (open / closure-prepared-awaiting-completion / closed-write-off / closed-fully-recovered), and lifecycle action forms (prepare with documented basis; complete with step-up note; cancel with documented reason). Keyed echoes server-verified (`writeOff`/`writeOffPrepared`/`writeOffCancelled` carry object UUIDs, existence-verified before rendering)
- **Contractor portal** `/portal`: negative settlement balance posture card — handling method, original, recovered-to-date, outstanding, and chain state including the pending-ceremony texture ("write-off closure prepared by management — awaiting completion by a second authorized principal; the balance remains outstanding until completion"). Copy carries the no-interest-no-penalty-no-fee commitment and the sweep's floor-protective bounds

## Verification — execution-proven end-to-end, 17/17 atoms green

`tests/unit/negative-balance-recovery-db.test.ts` — genuine draft → approve → post → prepare → complete path, mocked permission plane only (suite convention), every database enforcement plane genuine:

| atom | discharge |
|---|---|
| end-to-end closure | event exact amount, journal balanced, 5210 debit + species-correct 1110 credit cent-exact, derivation zeroes, completed_by/prepared_by distinct and byte-attributed |
| receivable-species closure | credits 1100, never 1110 — species discrimination preserved at closure |
| sweep exclusion | zero recovery lines on drafts after write-off — derivation-based exclusion execution-proven |
| step-up at completion | actor without fresh verification refused before any write; lifecycle stays prepared with no journal |
| separation of duties | preparing principal cannot complete — throw execution-proven; row constraint is the backstop |
| documented basis | blank basis keyed refusal, nothing written |
| one-shot terminality | second preparation after completion keyed refusal; partial unique index backstop |
| cancellation | reason mandatory; cancelled preparation frees the balance; fresh lifecycle completes to zero outstanding |
| reversal terminality | origin reversal after write-off throws the terminality guard |
| contractor visibility RLS | own closure evidence readable through the genuine contractor lane; cross-contractor isolation exact |

Plus the pre-existing 8 recovery-chain atoms — all green, non-regression exact.

## Genuine byte-findings verification surfaced (registered, all repaired pre-landing)

1. **SoD refusal of single-principal batch** — the enforcement plane correctly refused the first composition; forced the honest two-key lifecycle redesign. The most significant finding: it changed the machinery shape, not just the tests
2. **`FOR UPDATE` incompatibility with append-only classification** — row-locking requires UPDATE privilege the classification correctly withholds; removed in favor of constraint-backed atomicity (unique index + status-predicate transition guards). Note: this became moot when the lifecycle redesign reclassified the table `mutable_no_delete`, but the lock-free texture is retained as correct for the estate's insertion doctrine
3. **Registry persistence texture** (verify-scope): `on conflict do nothing` inserts mean a re-applied migration doesn't update existing registry rows — verify-DB repair registered, production greenfield unaffected
4. **Harness genus**: users/memberships fixture arrangement belongs in the migration lane (RLS-constrained for runtime actors) — fixed byte-exactly, not a product defect

## Doctrine decisions registered openly for post-hoc striking

1. **Batch voucher inheritance** (origin control-plane pair) — mirroring ratified reversal texture; decision-plane attribution byte-exact in row + audit log. Alternative (lifecycle actors as vouchers) requires security-plane permission-axis redesign
2. **Full-outstanding-only write-off** — partial write-off texture deliberately absent: a documented closure decision resolves the remaining obligation exactly. If doctrine wants partial write-downs, that's a separate machinery genus (write-down events vs terminal closure)
3. **Step-up at completion only** — preparation is documented intent without financial effect; completion is the senior money act. If doctrine wants step-up at preparation too, cheap to add
4. **Cancellation permission** — any settlement.correct principal may cancel a prepared lifecycle with documented reason (not only the preparer): the preparation is organizational evidence, not personal property
5. **Bounded-stall automatic doctrine** (N zero-capacity weeks triggering review) — compliance explicitly deferred this as policy machinery; NOT implemented. Outstanding chain state IS now visible on both surfaces, discharging the visibility half of D5's stall concern

## Residual deltas honestly registered

- D3-second-half ordering-disclosure metadata (statements don't yet self-explain contested allocation ordering) — remains open from the conformance registration, untouched by this tranche
- Bounded-stall review machinery — forward policy texture, needs adjudicated threshold N

**Conclusion**: D5's blocking shape is discharged at the mandatory minimum compliance specified — documented write-off, step-up gated senior money act (two-key by ledger structure), audit-logged, contractor-visible — with stall-state visibility discharged through both posture surfaces. CG-3 chain termination can now discharge: chains close through sweep, reversal, or documented write-off; no never-terminating residue remains.
