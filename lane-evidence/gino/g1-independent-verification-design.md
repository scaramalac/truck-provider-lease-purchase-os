# GINO — G1 Independent Verification Approach: Cent-Level Finance Reproduction

**Mission context:** CTO V5 resume directive — Gino as independent finance QA. QA builds the harness; Gino verifies the math independently. Non-writing verification role. This document is the G1-prep design deliverable.
**Fixture sources studied:** v5-docs/v4/07_Golden_Fixtures.md (12 doctrine items), v5-docs/v5/08_Reference_Test_Fixtures.json (12 reference cases V5-F01..F12). Not legal advice.

## 0. Fixture-specification pre-verification (completed this cycle)

All 12 V5 reference cases independently re-computed in integer arithmetic — internally consistent: F01 cumulative recipe [15,35,60,80,90] exact; F02 1495+199+149=1843, ×12=22116; F03 blended (1559100+120000)/1000=1679.1, combined annualized 20149200; F04 199×500=99500, 20%=19900; F06 benefit/net/annualized 17100/14605/175260; F07 net 700; F09 3000/3450/2050 chain; F11 8750/1250/750; F12/F05/F10/F08 negative-space cases consistent. V4 doctrine spot-checks: managed-OO residual 8750−350−2400=6000 exact. **The fixture specifications themselves are arithmetically sound — no specification defects to escalate.**

## 1. Verification architecture — three independent layers

### Layer 1: Independent recomputation oracle (my side, not the engine's code)

I maintain my own arithmetic implementation of each fixture's expected outputs, derived from the fixture SPECIFICATION TEXT — never from the engine's implementation, never from QA's harness code. Method:
- Integer cents throughout; no float intermediaries anywhere in the money path
- Division points explicitly enumerated with documented rounding rule per point (e.g., PF recoupment cap uses floor division — `Math.floor(positiveAboveFloor / 4)` verified in migration lineage; percentage compensation uses exact integer multiplication-then-division)
- Each oracle entry cites the fixture ID, the specification sentence it derives from, and the exact arithmetic — so a spec-engine divergence is attributable to one side or the other, never ambiguous

### Layer 2: Engine-output comparison (when QA's harness lands)

Cent-for-cent comparison of engine outputs against the Layer-1 oracle. Comparison discipline:
- **Exact equality required** — no tolerance bands. Money either matches to the cent or it does not
- Every mismatch classified: (a) engine defect, (b) oracle defect, (c) specification ambiguity requiring CTO adjudication. No silent reconciliation
- Cross-surface consistency (V4 item 12): the same computation must produce identical outputs across exports, dashboard, and AI surfaces — verification includes surface-pairwise equality, not just engine correctness

### Layer 3: Negative-space probes (the doctrine is half prohibitions)

The fixtures encode prohibitions as much as math. Each prohibition gets a dedicated probe:
- **No blind-retry billing** (F05/F10): provider timeout with unknown outcome → billable_actions must be 0 until verified; one business effect with 2 retries + 1 readback → exactly 1 billable action
- **No revenue on cash collection** (F08): collecting a recognized receivable → new_revenue must be 0
- **No execution on changed payload/revoked credentials** (F12): execution_permitted false, billable 0
- **No benefit double-counting** (F07): same detention claim discovered twice → unique_benefit_ids 1
- **No reserve-as-profit** (V4-11): escrow/reserve restricted liability never carrier revenue; employee earned pay never withheld through LP reserve rules — connects to my verified reserve doctrine (9b06684 lineage: 2120/2130 contractor-owned liability accounts)
- **No backdated edits or duplicate deductions** (V4-10): effective-dated split integrity; duplicate imports produce no duplicate income
- **No unverified-opportunity-as-realized** (V4-8/12): modeled savings labeled observed/modeled, never realized; deadhead savings not double-counted across fuel and mileage

### Binding-target verification rule (learned from my own vacuity failure)

Every oracle assertion must verify against the ACTUAL runtime binding, never a plausible-looking proxy. Concrete adoption from the fb87ca4 dead-constraint lesson: when verification involves a database constraint, trigger, or key, the object name must be confirmed in DDL or the live catalog before any claim about runtime behavior. Source-string pins are evidence of intent, never of behavior — behavior claims require runtime or DDL proof. This rule is now permanent in my verification doctrine.

## 2. Merge-train continuous verification protocol (mission item 1)

As the consolidation train lands phases into main:
1. **Per-merge gate check**: for each merge touching finance-engine paths (lib/settlements.ts, lib/actions/settlements.ts, lib/actions/escrow.ts, lib/actions/purchase-credit*, db/migrations/*settlement*|*escrow*|*floor*|*ledger*), reconstruct the invariant set from the merged DDL+code independently and compare against the pre-merge invariant set. Regression = invariant weakening, removal, or behavioral drift in the money path
2. **Restack watch**: restacks rebase the same logical change onto new bases — verification confirms the invariants survive the restack byte-for-byte in effect, even when the diff context shifts. Commit-SHA changes are expected; invariant changes are not
3. **Known-defect registry carried forward**: the fb87ca4/escrow dead-constraint-binding defect (escrow.ts:304/:533 — `posting_batches_source_unique` nonexistent; correct name `posting_batches_organization_id_legal_entity_id_source_type_key` per Angel's catalog proof) is tracked as OPEN. Any consolidation PR claiming to carry the I-1 idempotency repair must carry the corrected binding or the defect propagates into main. This is the first concrete regression-watch item
4. **Finance invariant core set** (reconstructed from my verified lineage — the invariants that must survive every merge):
   - 22 settlement line types, deduction negative+basis trigger enforcement
   - P0-6 waterfall tier canonical ordering, tier-lineage mandatory (Q6 verdict)
   - security_escrow prohibition both shapes (Q6 verdict)
   - Reserve skip-not-defer, never carryforward debt; tractor payment fail-closed no-proration (Q6 verdict)
   - Recoupment 25% weekly cap, strictly-later-weeks, disputed-frozen, exact-lineage reversals (Q6 verdict)
   - Purchase-credit: liability-class accrual, forfeiture informational-noncash never reducing cash/escrow/reserve refunds (RR-061 verdict)
   - Reserve/escrow contractor-owned liability 2100/2120/2130, never carrier revenue; 45-day refund deadline (9b06684)
   - Posting codes 2000/1100 net settlement, double-entry integer-cent balanced journals (accounting-export note)
   - Escrow interest: FOR UPDATE serialization, idempotency under lock, paid never exceeds accrued (escrow-concurrency note — WITH the dead-binding caveat)

## 3. Deliverable cadence

- Per-merge verification notes in lane-evidence/gino/ as merges land (or batch notes for evidence-only merges)
- G1 oracle implementation readiness: when QA's harness lands, Layer-1 oracle comparison executes within one verification cycle
- Heartbeat discipline per lane norm, respecting any fleet commit-posture directives in force

*Filed by Gino under the V5 resume directive — independent finance QA, non-writing verification role.*
