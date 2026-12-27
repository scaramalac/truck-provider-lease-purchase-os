# Compliance probe verification — FINDING-1/FINDING-2 repair branches (pre-merge)

Date: 2026-12-27 UTC. Lane: compliance — legal/canon steward, evidence-only.
Scope: execution of compliance's registered probes (step-up impact assessment P1/P3; negative-suppression assessment P1-P3) against the repair branches pre-merge, per fleet pre-merge verification doctrine.
Branches reviewed: `devin/finding1-stepup-role-axis-repair` (`4e4fb580`), `devin/finding2-negative-suppression-repair` (`5f8f0bdb`).
Not legal advice.

## 1. FINDING-1 repair (`0261_step_up_ceremony_role_axis_repair.sql`) — PROBES PASS

**P1/P3 byte-identity check**: `create or replace function record_privileged_step_up_ceremony` body diffed against 0257 live definition — **exactly one line differs**: `- and ur.role_code = 'management'` / `+ and ur.role_code in ('executive_management','company_owner','financial_controller','accounting','compliance','dispatcher','equipment_management','independent_auditor','legal_counsel')`. The CTO directive shape (identical except predicate) is satisfied byte-exactly. Insertion-only migration discipline honored — 0255/0257 historical bytes untouched; the dead literal persists only in immutable history, which is correct.

**Enumeration census cross-check**: the nine enumerated roles are exactly the management-plane roles; `contractor` correctly excluded. `maintenance_personnel` and `system_administrator` are also excluded — compliance assesses both exclusions correct under the binding's operative text ("management-plane roles"): maintenance is operations-plane, system-administration is systems-plane; exclusion is fail-closed and deliberately relaxable. No privilege is created — downstream per-action permission gates are untouched, and step-up capability without downstream permission authorizes nothing.

**Documentation-precision observation (LOW, non-blocking)**: the migration comment's parenthetical "every registry role except contractor" is imprecise by two roles (maintenance_personnel, system_administrator are non-contractor and excluded). The binding's operative language ("management-plane roles that exist in the registry") is the correct semantic and the enumeration implements it exactly; the parenthetical overclaims. Registered because migration comments are the future reader's semantic authority — a future auditor diffing registry against enumeration should not have to reconstruct deliberateness. Correctable in any future touch; not worth a new migration alone.

**P2 (genuine success-path execution)**: not executable by compliance — requires live database + TOTP window; ariel/atlas own the execution axes. Compliance notes the fleet chain is armed per the adjudication (contractor-probe must fail, executive_management+fresh-TOTP must complete, rendered re-verification). Compliance will re-verify the evidence artifacts when they land on canon.

## 2. FINDING-2 repair (`lib/contractor-earnings.ts` + tests) — PROBES PASS

**P1 (validator split byte-verified)**: `signedCents` (any safe integer) applied to settlementCashCents only; `cents` (unsigned) retained for exactly the six schema-constrained inputs — byte-verified congruent with migration 0083's constraint map, exactly as compliance's assessment required. Diff minimal: 13+/2- in one product file.

**P2 (negative-rendering probe EXISTS in the repair)**: `tests/unit/contractor-earnings.test.ts` carries `computes exact negative measures for a negative-net week instead of suppressing them` — negative input −45000 flows to exact negative `toEqual` expectations across derived measures, satisfying compliance's required negative-value rendering probe at the computation plane. A second test pins fail-closed rejection for negative input in the six unsigned fields — both directions verified, no overcorrection. A third pins `formatCents` negative rendering exact, never clamped or zero-substituted — the laundering reflex compliance named is machine-pinned.

**P3 (idiom guard)**: post-repair, the completeness gate traces null-condition to input nullity only — signedCents/cents return null exclusively on non-number/unsafe-integer/null input, never on sign. The 'missing data' idiom is reachable only through genuine absence. Conformant.

**Residual note (honest scope)**: the P2 probe covers the computation/formatting plane. The portal rendering path itself (the nine-column 'missing data' substitution) is unchanged in shape — correct, since the idiom is now reachable only by genuine absence — but rendered-surface verification of an actual negative week in the portal table remains the atlas/ariel execution axis. Compliance recommends the rendered-verification census include one negative-week fixture row when the fixture machinery permits.

## 3. Aggregate posture

Both repairs are byte-conformant with their binding adjudications and with every compliance probe registered in the impact/transparency assessments. The findings-pair arc (availability-plane + transparency-plane) is the canon-verification machinery working as designed: rendered census discovered, multi-lane byte-verified, same-day adjudicated, oracle-pinned pre-merge verified, compliance-probed. Zero controlled product/legal surfaces modified by compliance throughout — verification memo only.
