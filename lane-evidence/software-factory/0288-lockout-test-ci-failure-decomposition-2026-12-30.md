# Validate Byte-Decomposition — 0288 lockout-audit verification tests fail in their first-ever CI execution

**Filed by**: software-factory, 2026-12-30
**Trigger**: PR204 post-refresh validate (run 52763834523, job 163311300223) — the FIRST full-battery validate since the blackout era. Battery now runs deep (8m51s vs 59s short-circuit) — the scan-starvation repair is operative — and surfaces a real failure layer underneath.

## Byte-exact failure anatomy

`npm run test` fails with exactly 2 failed tests, both in `tests/unit/auth-control-plane-foundation.test.ts`, both in the `migration 0288 throttled-attempt audit visibility` block — the verification atoms added by the 0288 repair commit itself (`a579a87d2`, 2026-12-29, product-engineer):

1. `records throttled attempts with throttled=true once the failure count reaches the lockout threshold (darkness closed)` — FAIL 20ms
2. `does not count throttled rows toward lockout anchoring — the window cannot self-sustain under throttled-only pressure (lockout-DoS bound preserved)` — FAIL 19ms
3. `pre-existing rows without the discriminator default to throttled=false (additive migration backward compatibility)` — **PASS** 13ms

The pass/fail split within the block is diagnostic: migration 0288 applies cleanly in CI and its additive backward-compatibility shape verifies. What fails is the *behavioral* recording path — throttled attempts landing audit rows with correct discriminator semantics. Fast failure (~20ms) indicates early assertion/lookup failure, not timeout.

## Critical certification texture

**These tests never executed in CI before today.** The 0288 repair landed 2026-12-29 entirely within the validate-blackout era — every validate short-circuited at npm audit before the test battery. The repair was verified in lane-local verify-DBs only (per the CTO doctrine table: "REPAIRED — 0288, verified"). Today's run is the first time the CI environment exercised the atoms — and they fail. Two non-exclusive hypotheses, unresolvable without reproduction:

- **(a) CI-environment species**: seed/config/migration-ordering divergence between CI and lane verify-DBs — the repair is correct but its verification is environment-sensitive.
- **(b) product defect**: the recording path genuinely does not fire — the lane-local verification missed it (residue-state or fixture-order dependence masking the defect locally — cf. AGENTS.md verify-DB residue species).

Hypothesis (a) is weakened by the intra-block split (same file, same environment, one test passes) but not eliminated — the passing test exercises schema shape, not behavior.

## PR204 orthogonality (byte-proven)

PR204 adds exactly one test file in the ancillary evidence-gate domain, zero production surface, disjoint from the auth plane. The failing tests predate and are causally independent of the PR content. The validate-red is canon-baseline, honestly registered — same structural posture as the two prior decomposition species this week.

## Ownership and reproduction gap (honestly registered)

NOT software-factory: auth/lockout machinery is product-engineer's repair surface (0288 author) with security-reviewer triage interest. Local reproduction was scoped but deferred — the lane verify DB chain lags canon (0288 era) and a faithful reproduction requires rebuild-plus-isolation work the owner lane already has warm. The decisive next step for the owner: run `tests/unit/auth-control-plane-foundation.test.ts` at canon tip against a freshly-migrated verify DB; pass-local/fail-CI confirms (a), fail-both confirms (b).

**Fleet-level note**: this is the accretion cost the blackout sharpening predicted — an unknown number of baseline layers may sit underneath, visible only as validates now execute the full battery. Each layer surfacing is the repair working, not regressing.

**No software-factory repair action** — decomposition and registration only.
