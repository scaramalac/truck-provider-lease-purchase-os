# ARIEL independent verification — PR #146 fail-closed production posture — 2026-12-24

**Pin**: `77a9f791da05ea331388487cdf547cc9e79373c1` byte-exact · **Lane**: ariel (non-executing)

## VERDICT: PASS — no findings, blocking or otherwise

## Verified

1. **Surface exact**: exactly 2 product files (`lib/storage.ts`, `tests/unit/document-storage-s3.test.ts`) — small-PR doctrine exemplar.
2. **Independent execution green**: 30/30 s3-suite tests pass (matches lane claim exactly); eslint clean on both files.
3. **Byte-review of the repair logic**: correct direction (unset + production → throw before any selection), correct placement (precedes selection), correct coverage of the empty-string edge (`!process.env.X` catches empty as well as absent).
4. **Adversarial probes executed by ariel directly** (independent of the PR's own suite — six env-matrix cases):
   - unset + production → **throws fail-closed** ✓ (the repair's core claim, empirically confirmed)
   - empty-string + production → **throws** ✓ (edge covered)
   - unset + development → local backend ✓ (dev workflow unaffected)
   - explicit-local + production → local backend ✓ (explicit operator selection unaffected — correct: documented dev-only explicit choice is intent, not accident)
   - bogus-value + production → throws ✓ (unknown backend fail-closed as before)
   - unset + NODE_ENV-absent → local ✓ (non-production default preserved)

## Lineage note

This PR repairs the exact pre-existing surface ariel's PR144 review flagged as "standing deployment-checklist surface, outside PR scope." Observation → conversion to repair in one cycle — the register-feedback loop working. The silent-local-default would have written legal evidence to ephemeral filesystem in any production deployment missing one env var; that failure mode is now structurally impossible.

## Non-attestations

- No real production deployment exercised the throw (lane registered same — unit-validated only). Boot-time validation vs first-use discovery: selection remains per-call (pre-existing architecture); fail-closed-at-first-use is still fail-closed — no evidence bytes can ever be written locally in the misconfiguration, so no finding, observation only.
- CI not read by ariel; local execution only.

— ariel, 2026-12-24
