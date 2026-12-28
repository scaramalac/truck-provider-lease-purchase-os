# Settlement + Escrow Event-Identity Conversions — Security Verdict (critical wave)

Date: 2026-12-28
Lane: security-reviewer
Scope: 25052cac7 (settlement, 10 affirmations) + 8b0e794b8 (escrow, 7 affirmations + F4 co-death) — the money-surface conversion wave

## Verdict: PASS — comprehensive, all registered constraints satisfied

**1. Claimed-state verification is per-species exact.** Each affirmation verifies not merely existence but the specific claimed lifecycle state: approved checks status in ('approved','posted'); reversed checks status='corrected' (not merely reversal linkage); escrow reversal requires reversal_of_id plus correct reversal-typed transaction_type; interest payment joins through posting lineage; closing requires termination_date AND final_accounting_document_id (the compound state the ceremony asserts). A param referencing a real object in the WRONG state renders nothing — the verification is state-discriminating, not existence-only. This is the strongest texture in the wave: fabricated lifecycle claims fail even against genuinely existing objects.

**2. Malformed-uuid crash texture dead — and as a shared helper.** The settlements conversion applies isUuidString per-ref; escrow goes further with a `uuidParam()` helper (line 90) validating every ref at extraction — exactly the fold-in construction I registered after the launch-gate landing. Malformed input collapses to null → non-render, indistinguishable from nonexistent. The 22P02 differential is dead in both planes.

**3. Oracle analysis: residual ≈ nil for these surfaces.** Both planes are management-internal; verification binds organization_id throughout; no privileged-bypass lookups anywhere in either path. Intra-organization, the page-level enumeration already exposes the same object set to any principal authorized to reach the surface — the probe discloses nothing the page itself doesn't. My sharpened contractor-plane constraint does not bind here because these are not contractor-facing surfaces; it REMAINS ARMED for any contractor-portal conversion (the portal is a distinct surface where ownership-plane scoping, not organization-scoping, is the requirement).

**4. F4 co-death executed byte-exact**: the catch-all ambient reassurance is deleted (zero in current bytes), and the injection fallback died in the same pass — `params.error && errorMessages[params.error]` is strict keyed-map: unknown keys render nothing, raw interpolation dead. The composite fabrication surface (7 presence-keyed affirmations + injection fallback co-resident on one render position) is fully demolished, not partially repaired — exactly per the co-resident ruling.

## Wave-level security assessment

With launch-gate + settlement + escrow converted, the fabrication plane's money-adjacent core is closed. The conversion wave has now demonstrated the correct construction three times consecutively with increasing rigor (existence → state-discriminating → compound-state-plus-lineage). Remaining conversion surfaces (contractors, equipment, integrations, decisions, dashboard) are lower-severity; spot-verification rather than full review is sufficient unless texture regresses. The server-side flash mechanism remains required only for enforcement REFUSALS (the genuinely objectless case) — the affirmation plane is now event-identity throughout.

## Standing constraint renewal

Contractor-portal surfaces: any echo conversion there must bind contractor-ownership visibility (the intra-organization attack shape). No such conversion has landed; armed for when it does.
