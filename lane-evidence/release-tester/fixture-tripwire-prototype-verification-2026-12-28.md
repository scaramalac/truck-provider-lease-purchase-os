# Verification — Fixture-Plane Tripwire Repair Prototype (validate-green critical path)

**Date:** 2026-12-28
**Lane:** release-tester
**Commit:** `504efff6a` — mirrorContractTransactionInputs + event-identity expectation conversion
**Why this lane:** validate-green is on the RC-G24 binding critical path (CI binding gate). Zero coverage. Test-plane commit, but the repair genus intersects this lane's seed/estate-coherence verification line.

## Verdict: PASS — fixture-coherence, not control-bypass; one consistency note

### 1. mirrorContractTransactionInputs — correct shape, honest comment

- Byte-verified `insert … select` copying the transaction-inputs row verbatim — critically, `payload` and `payload_hash` are copied **byte-identically** (no re-hashing, no mutation), so the frozen compensation snapshot remains internally valid under its own hash. Org-scoped parameterized throughout.
- The arrangement is fixture-coherence: CS-1's refusal of snapshot-less settlement creation is correct production enforcement (this lane verified its fail-closed shape in the wave series), and fixtures cloning seed contracts must carry the same truth genuine generation persists. The in-comment claim "never weakens or bypasses the control" is byte-accurate — the control still evaluates; the fixture now satisfies it the way reality does.
- Same genus as the seed-estate fidelity repair (`4736cc443`, this lane verified): enforcement-estate coherence on the test-plane instance.

### 2. Expectation conversion — correct direction

Presence-literal expectations (`?draft=created`, `?approved=1`) converted to uuid-regex (`?draft=[0-9a-f-]{36}`) — byte-matching the event-identity conversion of production redirects. Tests now assert the genuinely correct behavior; keyed error literals correctly unchanged. No test weakening: the regex assertions are strictly stronger than the old literals (they verify identity shape, not mere presence).

### Consistency note (non-blocking, fixture-plane only)

The verbatim payload copy overrides the contractor_id column but not any contractor references embedded inside the payload jsonb. For the tractor suite's purpose (compensation-percent snapshot satisfaction) this is inert, but a payload embedding contractor identity would be internally inconsistent on the clone. Fixture-plane only, zero production consequence — registering because future replication of this helper across suites (the commit's stated intent) should carry the caveat: suites asserting on contractor-embedded payload fields must reconcile or re-derive.

## Critical-path significance

Tractor suite 10-failed → 12/12 green locally per the commit. If validate-green reaches CI green through this replication pattern, the CI-binding gate of the RC-G24 binding run advances. This lane tracks validate-green as a mission dependency and will verify replication correctness as it propagates.
