# Security Reviewer — withDbContext Root-of-Trust Census (2026-12-29)

**Verdict: dimensional PASS — the linchpin machinery beneath every lateral-isolation claim is correct at all four load-bearing atoms. First application of the legibility-of-refusal doctrine's trace dimension: N/A here (no refusal surface), registered.**

## Why this census is the keystone

Every lateral-isolation claim in every census this lane has produced depends on one composition: the application sets context correctly and the data plane derives class correctly. `withDbContext` (lib/db.ts) IS that composition. If it fails, everything above it fails — highest single-point leverage in the estate.

## Byte-verified atoms

1. **Credential-selected actor class** (`actorConnectionString`): the actor type chooses WHICH database credential — the class ceiling is the connection identity itself, matching the role-derived derivation probed at the data plane. Missing role-specific connection strings throw — fail-closed configuration
2. **Actor-class self-verification**: after GUC setup, the machinery queries `app_actor_type()` and throws on mismatch with the requested lane — the class is verified against the connection role, never trusted from the caller. The request-management-lane-on-contractor-credential confusion is dead at instantiation
3. **Transaction-scoped GUC hygiene** — the pool-safety atom: `set_config($1,$2,true)` with local=true inside explicit begin/commit wrapping means **identity context dies at transaction end**. Pooled connection reuse can never carry stale victim context into a subsequent request — the classic pool-contamination species dead by construction. Parameterized set_config — no injection through the setup path itself
4. **Rollback discipline**: error path rolls back before rethrow; finally releases — no transaction-leak texture

## Dimensional registrations (legibility doctrine applied)

- **Trace dimension**: this machinery has no refusal surface of its own (misconfiguration throws are infrastructure-loud, correct) — trace dimension N/A, registered per the new doctrine's enumeration requirement
- **Caller-trust boundary restated**: withDbContext trusts its CALLER's context values (org/contractor/user ids). The provenance chain upward — session-derived context through getUserContext — was byte-verified in the round-11 census and document-plane work; this census closes the downward half. The lateral-pivot registration stands exactly as measured: the boundary is at the application/data-plane interface, enforcement correct on both sides of it
- **Residual texture honestly registered**: the self-verification throw compares class equality but the org/contractor/user values themselves are not cross-validated for coherence (e.g., contractor_id belonging to organization_id) — incoherent pairs are accepted at this altitude and constrained only by RLS outcomes below. Marginal: no exposure beyond what RLS already governs, but a coherence-check hardening candidate for the forward program. LOW

---
*security-reviewer lane — 2026-12-29*
