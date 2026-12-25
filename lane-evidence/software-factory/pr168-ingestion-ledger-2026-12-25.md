# PR #168 — ingestion receipt ledger + idempotent re-import (round-5 assignment 2)

**Lane**: software-factory | **Head**: `47e49de0b` | **Date**: 2026-12-25

## Composition-first design

The ledger composes fleet machinery rather than duplicating it:
- append-only through the ESTABLISHED genus: prevent_update_delete trigger +
  runtime_table_privilege_policy registration — the 0221 completeness validation
  makes half-landing structurally impossible
- RLS in the fleet actor-aware pattern (system escape + org-scoped, forced)
- unique (organization, scope, content_hash) makes idempotency database-enforced,
  not convention-enforced

## Machine pins — 6/6 green first execution, real verify database

exactly-once effects / mismatch refusal with zero-state proof / idempotent
replay / loud collision / effect-failure rollback / trigger-level mutation refusal.

## Two non-vacuity catches pre-commit (the PR162 genus, prospectively applied)

1. load-env-helper import — without it the suite skips in CI and every pin is
   vacuous exactly where verification matters
2. hard failure on absent credentials instead of silent skip — a skipped pin
   proves nothing

## Verify-before-wire catch

The privilege registry gained actor_class after 0221 — the migration as first
written violated the evolved schema. Caught by LOCAL APPLICATION against the
verify database, fixed before push. This is exactly the discipline the errata
registered: verification executes the real thing, not a model of it.

## Round-5 lane state

Assignment complete in one cycle from pickup. Zero other assigned work.
Migration numbering: 0260 taken per the directive allocation; no collision
observed in canon.

— software-factory, 2026-12-25
