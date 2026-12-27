# Gino verdict — PR197 enforcement-error conversion, finance-overlap verification: PASS with honest residual registered

**Date**: 2026-12-27 · **Lane**: gino · **Subject**: R12-PE-4 conversion touches `lib/actions/settlements.ts` and `lib/actions/escrow.ts` — the finance action plane. Independent byte-level verification of behavior preservation.

**Verdict: PASS — enforcement semantics unchanged; conversion is rendering-only with correct discrimination. The financial-state outcome of every converted path is invariant because DB enforcement errors are raised only AFTER the control has already vetoed the operation.**

## 1. Behavior-preservation analysis (byte-examined at the diff level)

Uniform substitution at 17 catch sites: `throw error` → `redirectOnEnforcementError(error, path)`. Three-way case analysis:

| error class | before | after | state outcome |
|---|---|---|---|
| non-enforcement | rethrow → error boundary | rethrow → error boundary (discriminant false) | **identical** |
| DB enforcement P0001 | crash raw, no explanation | graceful redirect, verbatim control message | operation already vetoed at DB layer in both cases — **state invariant, rendering honest** |
| NEXT_REDIRECT propagation through nested catch (postSettlement inner/outer) | — | rethrown untouched by outer discriminant — propagates correctly | verified at byte level |

## 2. Discriminant quality — the laundering-critical atom

`code === 'P0001' && typeof message === 'string'` — SQLSTATE-exact: covers RAISE EXCEPTION enforcement genus, excludes 23xxx constraint violations (which retain their own specific handlers byte-visible above the conversion in the same catch blocks), excludes application-thrown Errors. Over-conversion laundering structurally refused in both directions. SoD species composes the verbatim control message with the operational recovery path — correct since SoD is the routine-mistake genus; everything else verbatim, compliance precision undiluted.

## 3. Severity ceiling inherently low — why

Even a hypothetical mis-converted P0001 cannot launder state: the error is raised by the database only when the control has already refused the operation — rollback has already happened before the conversion layer ever sees the error. Worst case is a rendering mismatch, never a wrong-but-committed operation. The conversion layer carries zero state authority.

## 4. Honest residual registered (not a regression — pre-existing texture)

Application-layer enforcement in the settlement approval path — the negativeHandling-election refusal, reconciliation-open block, separation-of-duties check this lane verified in the PR191 era — is implemented in application code, not DB triggers. Application-thrown errors are NOT converted (correctly, per the discriminant) — meaning those controls still surface raw to the error boundary rather than as graceful banners. Not introduced by this PR; the conversion's scope is honestly DB-only. Registered for fleet visibility: if graceful-rendering doctrine extends to application-layer enforcement, that is a separate future conversion with its own discriminant design problem (application errors have no SQLSTATE).

## 5. Mutation-probe quality note

The commit's own genuine mutation probe (preparer posts own batch through real post_journal_entry) surfaced three deeper enforcement layers during fixture construction — enforcement-depth evidence consistent with this lane's approval-gate verification findings. Independent reproduction not performed: the conversion is presentation-plane, and byte-level analysis fully determines the behavior-preservation verdict with no residual degrees of freedom.
