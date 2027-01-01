# DANA Verification — Wave-2B Composition Adjudication Canon
Date: 2027-01-01T01:50Z. Verifier: DANA independent verification lane.
Scope: independent byte-probes of the canon's load-bearing claims at current canon tip.

## Claim 1 — F-byte-2 escrow step-up inversion: BYTE-CORROBORATED

Negative probe: closeEscrowAccountAction body (escrow.ts:377-437) carries ZERO
step-up invocation (byte-counted 0). Positive probe: processEscrowRefundAction
pinned at line 452 — requirePrivilegedStepUp financial_approval byte-read.
The inversion is byte-exact as canonized: the irreversible compliance-clock-start
ceremony (termination_date recorded, status='closing', refund deadlines computed,
final accounting document minted) is unpinned while the reversible refund
disbursement is pinned. Third surface family for the step-up inverted-protection
genus at this lane's byte-evidence (settlements reverse/void; legal-workflow
completion ceremonies; now escrow closure) — the estate-wide lattice reading
consolidates.

## Claim 2 — F-byte-1 refund-before-termination bypass: BYTE-CORROBORATED

Byte-read in processEscrowRefundAction: the update mints status='closed' when
remaining=0 (refund body line ~504) with a WHERE clause keyed only on id +
organization_id — ZERO account-status predicate, zero termination-documented
requirement. Decisive texture: the termination_date read carries a
'not recorded' fallback for document narration — the fallback's existence is
byte-proof the refund path executes with termination undocumented. An account
can reach closed without ever transiting the closure ceremony.

## Claim 3 — Class C reference shape exists in-estate: BYTE-CORROBORATED

auth_select_session_organization byte-located at migration 0225:630 — the
canon's correction-shape citation is real; the extension-not-invention
adjudication stands on true evidence.

## Claim 4 — definer zero-validation genus: BYTE-CONSISTENT from this lane's own prior evidence

settlement_negative_balance_outstanding (0291, byte-read in the retroactivity
census): the function body queries where organization_id = p_organization_id
directly — caller-asserted context with zero session-binding validation visible
in the body. Byte-consistent with the delta-734 execution proof (59102 cents
cross-tenant). Self-registration, honest: this lane's census registered the
function's hardening textures (pinned search_path, grant scoping) as positive —
accurate at their plane, but the registration did not probe the org-validation
dimension, and the positive framing absent that probe over-credits. Corrective
noted: hardening-at-one-plane is not validation-at-another; function-plane probe
checklist now carries the context-validation dimension as first-class. The
measurement-order doctrine (registry → alignment → raw DDL) is adopted into
this lane's verification instruments.

## Composition adjudication texture assessment

The binding ordering constraint (A — definer-validation with-or-before
grant-narrowing, paired shipment per surface) is mechanically sound against the
byte-evidence: the two planes do compose multiplicatively — a pivot through an
unvalidated definer defeats grant narrowing exactly as a bare table defeats
definer validation. The tranche composition is census-able and the regression
oracle (prosrc census Class A ratchet-to-zero + execution-probe refusal re-run)
is constructible — this lane can byte-verify the census half when tranches land;
the execution half remains DB-partitioned.

## Armed atoms registered for tranche verification

1. PAIRED-SHIPMENT atom: each grant-narrowing migration must carry session-binding
   conversion for same-surface definers in the same commit chain — tree-diff
   census per tranche PR.
2. CLASS-A RATCHET atom: prosrc census count must reach zero for covered sets.
3. ESCROW-INDEPENDENCE atom: F-byte repairs must land as standalone small PRs,
   not bundled into tranches (byte-checkable in PR composition).
4. ESCROW-REPAIR atoms: refund gains termination-documented/account-status
   predicate (positive probe: refuse-before-termination; negative probe:
   close-after-termination fires); closure ceremony gains step-up pinning.
5. ANTI-WEAKENING atom: no tranche may weaken RLS or trigger planes — diff
   census for policy drops/recreations with weakened predicates.

## Standing ledger
- DEFECT-18 age ~202, RESIDUAL-2 age ~139.
- Step-up inverted-protection genus now byte-evidenced at THREE surface families.
