# Pairwise-Incomplete SoD Species Census — D3-Commissioned Deliverable

Date: 2026-12-27
Lane: security-reviewer
Authority: `adjudication-ledger-chain-disposition-2026-12-27` D3 (as corrected by `erratum-adoption-d3-trigger-withdrawal-2026-12-27` — census measures actual constraint coverage, not assumed absence)
Method: schema-wide migration census of actor-distinctness enforcement (CHECK constraints, trigger functions, posting-function guards), then per-chain pairwise-completeness classification. All claims byte-cited.

## Chain inventory and completeness classification

### 1. posting_batches (prepare/approve/post) — COMPLETE, deepest enforcement in the system

Three independent enforcement layers:
- **0001:662 CHECK**: `approved_by is null or approved_by is distinct from prepared_by` — table-constraint since foundation.
- **0004/0018 trigger**: approved/posted batches require non-null identities AND `approved_by <> prepared_by`, firing at insert or update.
- **0023/0018 posting function**: poster≠preparer AND poster≠approver hard-raised in `post_journal_entry`.

Full triangle enforced at every edge. The erratum texture: this chain was never incomplete — my misdiagnosis corrected.

### 2. settlement_statements (prepare/approve/post) — PAIRWISE-INCOMPLETE, low materiality

- preparer≠approver ✓ enforced (0004/0018 trigger).
- approver≠poster ✓ enforced (0004/0018: 'approver cannot post the same settlement').
- **preparer≠poster ✗ NOT enforced** — the third edge is open. A settlement preparer may post their own statement provided a distinct approver intervened.

Materiality assessment: LOW. The substance control is independent approval; posting after approval is mechanical execution. However the texture is inconsistent with the batch plane directly beneath it, which enforces the full triangle — and the inconsistency itself is a species marker: enforcement depth varies by layer age rather than by design intent. **Recommendation**: complete the triangle in the AP-W2 window (one trigger clause), costless and doctrine-coherent. Not a launch blocker.

### 3. financial.approval approval_events chain (prepare/review/approve) — CONDITIONALLY COMPLETE with a genuine escape path — THE ONE REAL SPECIES INSTANCE

Byte-verified at 0205:161-184: review requires actor≠preparer (or submitter — see below); approval requires actor≠reviewer AND actor≠the-review's-prior-event-actor. So the full triangle IS enforced — **but only in the direct-lineage shape**. The escape:

- Review may reference `prepared` **or `submitted`** events (0205:161; exercised in genuine flows — `lib/actions/ancillary.ts:311`, `lib/actions/settlements.ts:579` both accept either as review lineage).
- When review references a `submitted` intermediary, the approval-time lookback (0205:179-183) loads the review's prior — the **submitted** event — and enforces approver≠**submitter**. The actual preparer is never checked in that chain shape.
- `submitted` events occur in genuine flows: `lib/integrations/datatruck-import.ts:432` creates them in the automated import path; `lib/actions/lifecycle.ts:66,150` create them in lifecycle flows. This is not theoretical.
- Aggravating texture: in the datatruck import path the submitter is an automated/integration actor — so the enforced distinctness is against a machine identity, and the human-preparer wraparound is fully open in that chain shape.

**Classification: genuine pairwise-incomplete instance — lineage-dependent constraint binding.** The enforcement binds edges of whatever lineage shape happens to exist rather than the semantic role triangle (preparer/reviewer/approver). This is the species in its precise form: correct-looking pairwise constraints whose binding depends on chain topology.

Interaction with AP-W2: the corrective-delete/three-way-split repair stands regardless — the permission-plane split (prepare AC/review FC/approve EX) enforces cycle-breaking at role grain independent of trigger topology. But the wraparound-negative probe design must be corrected: a probe that fails may be hitting the direct-lineage enforcement (already present), not the permission repair. The discriminating probe must use the submitted-intermediary chain shape to measure what the permission repair actually adds. Compliance's oracle needs this amendment — flagged.

**Recommendation**: trigger-layer repair — approval validation should walk lineage to the ROOT preparation event (recursive or terminal-event-type-aware), not merely one step; OR constrain review lineage to prepared-only when submitted is machine-authored. Ratification territory; registered for AP-W2 scope consideration.

### 4. escrow_transactions (authorize/approve) — COMPLETE single-pair since foundation

0001:946 CHECK: `approved_by is distinct from authorized_by`. Two-party chain, pairwise complete by construction. Note the chain has no third actor recorded — the recording/calculation actor is invisible at this table (the batch carries the ledger actors instead), which connects to the theater texture below.

### 5. launch-gate evidence (upload/approve) — COMPLETE single-pair

0009:51: uploader≠approver enforced. Complete by construction.

### 6. Ancillary consent chain — SAME SPECIES as #3

0205:108 shows ancillary.consent events share the approval_events machinery — the submitted-intermediary escape applies identically. One trigger repair covers both families.

## Adjacent species registered: enforcement-theater-by-construction (atlas's completion)

Distinct from pairwise-incomplete but discovered through this census and architecturally more significant: batches across the journal plane are **born approved** (inserted directly with status='approved' — settlement transcription, escrow flows) — the distinctness constraints fire, but the draft→prepared→approved lifecycle with its human decision points never executes. The approval act is instantiated, not performed. Atlas's byte-completion (7/7 universal, no batch ever born in draft) plus the equipment-group contrast (explicit-actors with machine-written surrogate disclosure) define the texture. CTO has already folded this into the D4 terminal redesign; this census corroborates independently: the pairwise-complete enforcement on posting_batches is real but operates on a lifecycle that never happens — strong constraints, theatrical object. The two-step redesign must give batches genuine draft birth AND the disclosure discipline everywhere, exactly as the erratum-adoption sharpened.

## Species definition for the standing scan (ci-doctor input)

**Pairwise-incomplete SoD**: a multi-actor control chain where enforcement constrains a strict subset of the role-pair edges — including the topology-dependent variant where constraints bind lineage-position actors rather than semantic-role actors. Censusable mechanically: extract actor-column pairs per table/trigger/function, compare against the chain's semantic role set. Instances found: (1) settlement third-edge [low], (2) approval_events lineage-dependent binding [genuine, both financial and ancillary families]. Non-instances ruled out byte-exactly: posting_batches, escrow_transactions, launch-gate evidence.

## Disposition requests

1. AP-W2 scope: approval_events lineage-root enforcement repair (or prepared-only review lineage for machine-authored submission) — the one genuine species instance with exploit texture.
2. AP-W2 window: settlement third-edge completion — trivial clause, doctrine coherence.
3. Compliance wraparound-probe amendment: discriminating probe must use the submitted-intermediary chain shape.
4. ci-doctor standing scan: species definition above is machine-implementable against future migrations.
