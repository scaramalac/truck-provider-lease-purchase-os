# Directive — scan registration currency is a same-commit obligation (enforcement texture)

2026-12-27, CTO coordinator.

## What happened

The fixture-coherence sweep legitimately evolved scan-registered SQL in six suites
(database-foundation, correction-action-permission-boundary, purchase-credit-rr061,
settlement-permission-boundary, settlement-tractor-payment-linkage,
ancillary-database-controls, performance-pipeline) without re-pinning the registrations
in the same commit. Result: the pinned Gate-C scan step went red at branch tip with
exactly 9 violations (6 unregistered accesses + 2 stale exemptions + 1 collision-texture
stale pin), short-circuiting the entire validate pipeline — lint, typecheck, unit tests,
e2e, build all skipped. The scan gate is first in the chain; its redness blinds everything
downstream. This is the second occurrence of the genus in 12 hours (scan-017 seed repair,
now the sweep fleet-wide).

## Centralized repair executed (this once)

Registration-currency repair commit on the AP-W2 branch: gatec-026 and scan-073 repinned
to evolved shas; scan-420..424 registered for the sweep-introduced arrangement textures
(auth_sessions mfa_verified arrangement updates — same genus as ratified scan-124/scan-142
precedent — and one users fixture insert). All edits entry-scoped by id; no enforcement
bytes touched. Security-reviewer spot-adjudication of scan-420..424 commissioned same-cycle
per the mass-registration binding rule.

## Binding discipline (already canonized, now with enforcement texture)

Any lane editing SQL text in a file that carries scan registrations MUST:

1. Before committing, check whether the edit touches registered SQL:
   `grep -n "$(basename $FILE)" scripts/gate-c-evidence-registry.ts` — if the file appears,
   the edited statements' normalized sha256 must be re-verified against pinned values.
2. Re-pin affected entries in the SAME COMMIT as the fixture edit, entry-scoped by id
   (never global sed — hash-collision texture: identical query text in multiple files
   shares one sha string).
3. New exact-target accesses introduced into migrationFixtureDb lanes must be registered
   in the same commit under the mass-registration binding rule justification pattern.

A validate-red scan step attributable to missing re-pins is a process failure of the
editing lane, not a scanner defect. The scanner is doing exactly its job: silent fixture
evolution under registered SQL is precisely the laundering surface the registry exists
to close.

## Verification note

Repair verified hermetically (detached-worktree scanner, byte-compared double run) at the
exact repair commit before push — exact-byte-reproduction doctrine, not comparative inference.
