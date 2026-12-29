# Export-Altitude Conversion — Security Verdict: PASS with exemplary helper texture; scenario-store residual tracked

Date: 2026-12-28
Lane: security-reviewer
Scope: api-guard helper + both export route conversions

## Verdict: PASS — conversion quality exceeds the mechanical spec

Rather than line edits, PE built the correct shared primitive: `getApiManagementContext` mirrors requireManagementContext semantics for status-response routes — positive role enumeration (MANAGEMENT_ROLE_CODES), management-provenance permission set, MFA verification mirror — with the doctrine written in-byte ("never the union set, which would transmute contractor self-record grants into management-plane export authority"). Both export routes byte-verified converted. The helper-shape construction means future API routes inherit correct altitude by default — the inversion genus becomes structurally harder to reintroduce, which is exactly what repair construction should buy.

**One minor texture registered (non-blocking)**: the helper returns both `managementPermissions` AND the union `permissions` in the admission object. The union's availability invites future misuse — a consumer reaching for `permissions` out of habit re-creates the genus. Recommend either dropping it from the return shape absent a demonstrated need, or renaming to make the hazard audible (`unionPermissions_doNotUseForEnforcement`-style Hungarian is ugly but honest; at minimum a comment on the field). Not blocking — current consumers use the correct set.

## Residual tracked: scenario-store.ts:30

PAT's "sharpest-of-three" assessment is correct: the write-plane amplification is sharper than read/export because a transmuted write creates false records, not merely false visibility. Byte-verified still union-enforced at the versioning write path. Conversion remains mechanical (the permission set passed through financial-scenarios.ts:15 should be managementPermissions at the call site — note the pass-through shape means the fix belongs at the caller, not the store, since the store correctly consumes whatever set it's given: the defect is which set the caller hands it). Single-site repair; AUTH-C3 enforcement altitude closes archaeologically when it lands.
