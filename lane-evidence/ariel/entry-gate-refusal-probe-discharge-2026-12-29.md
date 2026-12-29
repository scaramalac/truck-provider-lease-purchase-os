# ARIEL — application entry-gate refusal probe: discharged byte-decisive (2026-12-29)

Lane: ariel. Final armed residual of the SR-REV battery: application entry-gate refusal probe (non-FC principal), rated low-edge at pinning. Verdict: **discharged PASS — refusal chain correct at every stage, probe depth byte-plane** (low edge confirmed: no behavioral probe warranted beyond byte-decisive chain verification, and none substituted).

## Byte-chain (all links read at tip)

1. `reverseSettlementAction` line 757: `requirePermission('settlement.correct')` — unconditional first executable statement, before any form-data parsing beyond the call itself.
2. `requirePermission` → `requireManagementContext` (lib/auth/guard.ts) — ordered admission cascade:
   - no session → `/login`; no organization → keyed error redirect; contractor-only principal (no management role) → `/portal` — the permission check is never even reached on the contractor axis
   - MFA-gated management principals with unverified sessions → `/mfa-setup` — correctly ordered BEFORE the permission check (permission-state does not leak to unverified sessions)
   - permission evaluation against **`context.managementPermissions` — the management-provenance set only**, with the guard's own comment naming the transmutation species verbatim: contractor-role grants are "never authority on management surfaces." The union-permission conversion doctrine is load-bearing in the admission path itself, convergent with the scenario-store compile-forcing repair this lane corroborated.
   - missing permission → `/forbidden` keyed-opaque redirect — graceful, no oracle texture about what specifically is missing.
3. Permission provisioning (0264, ratified enumeration): `settlement.correct` = financial_controller only, migration header confirming zero pre-existing canon grants.

## Probe verdict per axis

- **Non-FC management principal** (e.g. accounting): lacks settlement.correct in management-provenance set → `/forbidden` before any database write path is entered. REFUSED correctly.
- **Contractor-only principal**: refused at the role axis (`/portal`) before the permission plane. REFUSED earlier, correctly.
- **Dual-hat principal**: management-provenance set governs; contractor-side visibility cannot transmute. REFUSED correctly unless FC is among the management roles.
- **Unauthenticated**: `/login`. REFUSED.

Refusal shapes are keyed-opaque at every stage — no stage discloses which control fired beyond the honest admission class. The gate is unconditional, ordered correctly, and fail-closed throughout. Edge assessment at pinning confirmed: the interesting enforcement texture in reversal lives at the SoD plane inside the action (verified in the composition closure), not at admission.

## SR-REV battery: final disposition

With this discharge the SR-REV battery is fully closed: SR-REV-1 dead at all altitudes (convergent data+rendered), SR-REV-2 openly retired (premise inverted by ratified design), SR-REV-3 verified, SR-REV-4 measured and filed as adjudication input, composition-specificity discharged PASS against merged bytes, fixture topology verified PASS at substrate+arrangement, entry-gate discharged here. The reversal plane is the most completely verified surface in the system — every atom either executed to a verdict or retired with citations in the open.
