# Freeze seed minimum-population semantics validation

Timestamp: 2026-12-17T03:15:00Z
Validation integration base: `b2e6fb47c3657c31ad05dbcd87cf6ebe72c8daac`
Scope: CTO-directed post-pause completion of consent-clean contractor seed semantics correctness.

## Implemented semantics repair

`tests/seed/freeze-seed-readiness.test.ts` now tests minimum population rather than exact-count population. The control:

1. selects active synthetic contractors with active portal links, excluding the reserved `UAT-` fixture namespace;
2. requires zero linked `electronic_consent_records` for every candidate subject;
3. resolves candidates through the governed `auth_identity_user_projection` controlled-system interface and keeps only active projected identities;
4. requires at least four distinct contractor ids and four distinct user ids — one subject for each of the `complete`, `decline`, and `suspend-then-consent` chain modes plus one spare;
5. explicitly exercises the distinct-subject selection logic for all three chain modes; and
6. preserves the named regression control for synthetic contractors 1 through 4, including exact invalid-domain email, active portal state, zero consent count, exact projected display name, and active identity state.

The test does not use direct runtime evidence reads from the auth control-plane `users` table. It uses the controlled-system lane and governed projection.

## Local validation

- Focused control: `node .tmp-qa-db-runner.cjs lease_purchase_os freeze-test`, which invokes `npm run test:freeze-seed-readiness` with all database URLs rewritten to the local synthetic `lease_purchase_os` database — exit 0; execution witness: 1 test file passed, 1/1 test passed. Duration was 80.59s because the shared lane host is saturated; the test itself is a lightweight read-only database probe.
- Validation database boundary: `lease_purchase_os` is an existing local synthetic seeded integration database, not a production-like database and not a fresh chain execution. It contains the canonical synthetic seed population plus accumulated local synthetic test fixtures. The probe is read-only.
- Per the CTO heavy-validation placement ruling, fresh migration-chain/full-seed validation is cloud-session work rather than lane-host work. This evidence therefore validates the repaired semantics against an existing locally seeded synthetic database but does not claim a fresh full-chain seed execution. The current repair changes only the test oracle; `scripts/seed.ts` is unchanged from the already validated F2 seed expansion at `c45029e` (`git diff --stat c45029e..HEAD -- scripts/seed.ts` empty at this base), so a fresh host seed rerun was not a purposeful use of the saturated lane host.

## Boundary

No production identifiers, real contractor data, real credentials, vendor-specific identifiers, or customer rows are used. The repair changes the seed-readiness control only; it does not alter product runtime code, migrations, or seeded production-like identities.
