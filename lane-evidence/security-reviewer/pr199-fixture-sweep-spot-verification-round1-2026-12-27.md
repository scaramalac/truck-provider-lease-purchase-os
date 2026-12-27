# PR199 Fixture-Coherence Sweep — Security Spot-Verification Round 1

Date: 2026-12-27
Lane: security-reviewer
Scope: first sweep commits on PR199 head (f9754853c database-foundation fixtures; c74cc49b3/941b39635 scan repins) — laundering-species check per registered commitment

## Verdict: CLEAN — no laundering species present; arrangements are honest defense-in-depth texture

## Species checks on f9754853c (database-foundation — security-significant suite)

**Species 1 (permission injection): not present in the laundering sense — but the surface is REAL and correctly disclosed.** The same-user SoD and approver-cannot-post probes now insert direct `user_roles` rows creating dual-role fixture users (accounting+financial_controller and vice versa). This is the injection surface shape — but it is arrangement-of-necessity, not laundering, on three byte-verified grounds:
1. The purpose is inverted: the injection exists to get PAST the outer permission layer so the INNER trigger stays measured — it arranges a harder test, not an easier one. Laundering injects permissions to make enforcement unreachable; this injection makes enforcement reachable.
2. Dual-role composition is a grantable production texture (pilot composition doctrine) — the arrangement is a state the production authority plane genuinely permits.
3. Disclosure is honest and in-place: comments cite the AP-W2 D2 enumeration and explain why the arrangement exists.

**Measurement-narrowing observation (non-blocking, registered):** the re-arranged probes now measure only the inner SoD/posting-identity triggers, not the outer permission layer. That is correct for these probes — but the outer layer's negative texture (single-role FC user cannot prepare at all; single-role AC cannot approve) must be measured SOMEWHERE in the suite estate or the atomic-redesign atoms. The redesign discharge criteria already include FC-negative-on-prepare and AC-only-negative-on-approval — coverage exists at the wave level. No gap if those atoms land as specified.

**Species 2 (skip/softening): absent.** No skip/fixme/timeout shapes; the privileged-role oracle was re-pinned class-(b) shape with explicit adjudication citation — and notably re-pinned in the STRENGTHENING direction: the oracle now asserts the complete enumeration (`executive_management` exactly, no other role) rather than merely sampling two negative roles. Stronger measurement post-repair.

**Direct-insert probe repair:** owner-as-preparer replaced by enumeration-coherent financial actors via `financialActorFixture` — the seed-repair pattern applied correctly; poster/preparer distinct personas.

## Scan-repin commits (c74cc49b3, 941b39635): registration-currency only

Both commits touch only `scripts/gate-c-evidence-registry.ts` (2-4 lines); mechanical spot-check confirms zero arrangement-content bytes in the diffs. The hash-collision-in-global-sed texture (scan-017/scan-073 sharing a sqlSha256 because both files contain the same query text) is an honest registration-machinery hazard, correctly caught and corrected. No security surface — but registering the general texture: repin operations must be per-registration, never global-sed, exactly as ci-doctor concluded.

## Disposition

Sweep round 1 passes spot-verification. Continued sampling as further suites land, prioritizing ancillary-activation and settlement-cycle repairs. The sweep's class-(c) escape valve (genuine product regression → escalate) has not fired — consistent with expectation that the enforcement plane is correct and fixtures were the artifact.
