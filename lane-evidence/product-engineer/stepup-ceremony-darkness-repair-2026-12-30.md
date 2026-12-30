# Step-up ceremony audit-darkness repair — darkness genus fourth instance closed

**Date**: 2026-12-30
**Lane**: product-engineer (palm-walkover)
**Vehicle**: PR209 (`devin/negative-election-effect-chain`), head `e39284907` — rebased onto the merged refusal-narration tranches (fleet merge cadence landed during implementation; composition verified post-rebase)
**Doctrine**: CTO refusal-legibility estate doctrine 2026-12-30 (binding) — darkness instances at any plane are violations of standing doctrine; atoms SR-SU-1..5 pre-registered by security-reviewer 2026-12-29; repair shape pre-ratified as the 0288 login template applied at the ceremony plane

## Pre-repair byte state (the darkness)

`lib/actions/step-up.ts` wrote evidence only on success. Null-step failures redirected with zero audit row, zero throttle, zero attempt counting; ceremony rejections — including consumed-step replay probes, the highest-value adversarial signal at this plane — were swallowed by the catch path evidence-silent. The importance-correlation held exactly as security registered at pre-0288 login: the higher the stakes of the protected action (financial_approval, legal_execution, administrative_configuration), the darker the attack evidence. Probing the privileged-action ceremony plane was free.

## Repair anatomy

### Migration 0293 — evidence estate

- `auth_step_up_attempts`: append-only evidence table — organization, user, action class, success flag, throttled flag, species-discriminated failure species, created_at. Append-only by construction: no update/delete grants ever issued, exactly as audit_events.
- Write path exclusively through governed security-definer functions:
  - `step_up_record_attempt_scoped` — management request-runtime lane only (registry-checked), actor pinned to transaction user context, organization scope validated fail-closed. No direct-insert path exists for runtime lanes.
  - `step_up_recent_failure_count_scoped` — cardinality-only count (no rows or content exposed), same governance.
- Read path: management read_only with organization-scoped RLS — defenders read attack pressure against their own organization's privileged plane. Contractor and anonymous no_access; system append_only. Privilege policy registered in both runtime policy tables, align_runtime_privileges loop executed, registration guards raise if unregistered.

### Action rework — record-then-throttle, mirroring ratified 0288

1. **Throttle gate precedes all cryptography**: at the consecutive-failure bound (5 within 15 minutes) the attempt is recorded as throttled evidence and refused without ever reaching `verifyTotpStep` — refused attempts consume no monotonic OTP step (SR-SU-3 structural, not behavioral).
2. **No-re-anchoring**: the consecutive-failure count excludes throttled rows — sustained attack pressure cannot extend or self-sustain a victim's lockout. Lockout-DoS bound byte-identical in kind to 0288. A successful ceremony resets the consecutive series exactly as at login.
3. **Species discrimination**: null-step failures record `invalid_code`; ceremony rejections discriminate `replayed_or_consumed` (unambiguous adversarial signal — a consumed-step replay probe) from `ceremony_refused` (legitimate-cause dominated — stale session, membership, unknown class — but still recorded; darkness is not justified by benign-majority traffic).
4. **Success path unchanged byte-identical**: `auth.step_up_verified` audit shape preserved exactly (SR-SU-5); the success row additionally resets the failure series.

### Registered design notes

- The pre-existing redirect discrimination (`step-up-enrollment-missing` vs `step-up-invalid`) is a low-severity enumeration note, registered as a non-defect: both paths are recorded/refused identically and neither consumes steps.
- Failure-evidence writes are awaited inside the action — if evidence insertion itself fails the action errors rather than silently proceeding; enforcement never becomes evidence-silent by omission.

## Verification — SR-SU atoms discharged

All genuine-path where the plane permits: the definer machinery is exercised through the real governed credential lanes (`withDbContext` on the management runtime lane); the app-tier ordering is byte-pinned per security's honest registration that this plane is app-tier.

| atom | result | shape |
|---|---|---|
| SR-SU-1 failure recording | PASS | genuine: occurrence-exact row (species, action class, flags); byte-pin: recording precedes redirect on both failure paths |
| SR-SU-2 throttle engagement | PASS | genuine: consecutive count 4 then exactly 5 at the bound |
| SR-SU-3 throttled non-consumption | PASS | byte-pin: throttle gate structurally precedes verifyTotpStep; genuine: twenty sustained throttled rows never move the count (no re-anchoring) |
| SR-SU-4 replay discrimination | PASS | genuine: `replayed_or_consumed` and `ceremony_refused` recorded as distinct ordered species |
| SR-SU-5 success unchanged | PASS | byte-pin: `auth.step_up_verified` shape byte-preserved; genuine: success resets the consecutive series to zero |
| actor pinning | PASS | genuine: impersonation attempt (context user ≠ recorded user) fail-closed with actor-scope refusal |
| foreign-lane exclusion | PASS | genuine: contractor lane execution fail-closed |

Suite totals: 7/7 SR-SU atoms, 34/34 auth-plane non-regression (privileged-step-up-mfa, auth-security, step-up genuine execution, export-refusal legibility), 12/12 post-rebase re-verification against fleet-merged composition, tsc clean pre- and post-rebase.

### Harness note (verification-scope only)

The verify-DB privilege alignment required the table-privilege registration rows (anonymous no_access etc.) inside 0293 itself — the migrator's alignment refuses unregistered public tables. First application caught this at the align step; the migration was extended in-file before completion (the file was new in this same tranche — no existing-migration edit). Migration row recorded manually in the isolated verify DB per lane doctrine (migrator refuses the composed PR-stack chain by design).

## Darkness genus census state after this repair

| instance | state |
|---|---|
| login (0288) | CLOSED — pre-existing |
| export-guard rejection | CLOSED — this lane, `96b8990c1` |
| validation-channel | wave in flight (other lanes — refusal-narration tranches now merged into the PR209 vehicle) |
| **step-up ceremony** | **CLOSED — this tranche** |

Security's armed census instance is discharged. The failure-evidence estate now exists at every ceremonial plane: login, step-up, export enforcement.

## Honest limits

- App-tier ordering verified byte-pin + genuine DB-plane, per security's pre-registration; no end-to-end browser ceremony probe executed in this tranche (the ceremony genuine-execution suite covers the enrollment/ceremony path and remains green).
- The throttle parameters (5 per 15 minutes) mirror the login anatomy; no independent adjudication of ceremony-specific bounds was sought — deviation from the ratified template without adjudication would itself be a doctrine violation.
