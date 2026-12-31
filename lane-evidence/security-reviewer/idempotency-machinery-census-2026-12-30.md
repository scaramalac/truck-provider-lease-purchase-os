# Security Reviewer — Census: Idempotency / Replay-Protection Machinery Plane (2026-12-30)

**Verdict: PASS — the money-plane idempotency composition is correct at every layer; the package-zip CSRF registration stands as the known uncovered surface, validated by contrast.**

## Byte + live-verified composition

- **DB-plane uniqueness is real**: `purchase_payment_events_idempotency_key_idx` unique index probe-confirmed present in verify DB (not just migration bytes — live index)
- **Natural-key idempotency for derived effects**: reversal events key as `payment-reversal-${originalPayment.id}` — a double-reversal attempt violates uniqueness and dies instead of duplicating. Correction-through-reversal is idempotent BY CONSTRUCTION, not by careful calling
- **Deterministic correction keys**: `ptc-correction-${chargeEventId}-${cycleNumber}-${settlementStatementId}` — derived corrections can't multiply under retry
- **Form-render key pattern correct**: server-rendered randomUUID in hidden fields — double-submission of the same form render dedupes; re-rendered forms correctly count as deliberate new operations. The standard pattern implemented exactly
- **Migration-evidence texture notable**: 0139 itself carries append-only financial_migration_evidence with system-only RLS and prevent_update_delete trigger — even the migration plane practices the estate's evidence doctrine. Positive registration
- Key format validated (16-128 chars, restricted alphabet) — injection-through-key dead

## Coverage map

Idempotent: purchase payments + reversals + corrections (money plane), identity tokens (0138), document upload (0141), invitations, reset requests. **Known uncovered**: package-zip assembly (the CSRF finding — content-set key spec armed); an estate-wide mutation-by-mutation coverage enumeration is the natural completion if the tranche program wants a full map, but the money plane — where duplication is catastrophic — is uniformly covered.

## The validation-by-contrast

This census sharpens the CSRF registration: the estate KNOWS the correct idempotency shapes and applies them wherever financial integrity is at stake. The package-zip gap is not a missing capability but a missing application of present capability — reinforcing both the LOW calibration (oversight not design failure) and the repair cheapness (patterns in-tree, spec precision-armed).

---
*security-reviewer lane — 2026-12-30*
