# Concurrent-recovery overflow — negative-balance recovery lacks posting-time revalidation (FOR-PROJ-7 sibling species)

**Gino lane — independent finance QA. 2026-12-31. Canon tip c6e01ab6. Finding registration with pre-committed extraction atoms.**

## The finding — byte-cited chain

1. **Recovery lines mint from a draft-time snapshot**: draft creation reads `settlement_negative_balance_outstanding()` per balance (lib/actions/settlements.ts:238-240) and mints recovery lines capped at `min(amountOutstandingCents, remainingCapacity)` at that moment. The lines are committed state; neither approval nor posting recomputes them.
2. **Posting consumes without revalidation**: the posting transaction species-totals the pre-minted lines and posts them byte-as-written (:1506-1525 region). Census of every validation touching negative balances at posting: lineage resolution throw only (species must resolve — :739 region, shape validation). **Zero validation compares line amounts against transaction-current outstanding.**
3. **Consumption is purely derivational — there is nothing to throw on**: the obligation row is never mutated (no mutable outstanding column — correct-by-construction texture); consumption exists only as the presence of recovery lines on posted statements. Unlike the forfeiture machinery — where consumption rows exist and the already-consumed throw fail-closes the race — here no row transitions, so the race has no mechanical detection surface at all.
4. **The derivation's zero-floor clamp then MASKS the overflow**: `greatest(0, original − recoveries − write-offs)` (0292:74-95) — over-recovery produces a clamped zero rather than an anomaly signal. The reporting plane and the money plane diverge silently: the ledger credits species accounts with real recovered cash while the obligation reads zero regardless of how much excess was taken.

## The race anatomy

Two statements for one contractor (different weeks, both in flight — operationally routine at period boundaries): both drafts snapshot the same outstanding X; both mint recovery lines up to X within their respective caps; both post in either order. Total recovery up to 2X against an obligation of X. **The excess is cash deducted from the contractor beyond the obligation — direct money-plane leakage, direction uniformly anti-contractor**, hidden by the clamp exactly where the protected party would look. The estate's doctrine is machinery-enforced-not-operationally-assumed; nothing in the machinery serializes posting per contractor or per balance (the `for update` locks are per-statement rows).

## Genus placement and severity calibration

- **FOR-PROJ-7 sibling species**: the exact concurrent-consumption pattern arman registered and this lane adopted for the forfeiture plane — draft-time snapshot, posting-time consumption, no revalidation. The forfeiture repair inherited protection from its consumption-row machinery (already-consumed throw); the negative-balance plane has no equivalent because its consumption is derivational. The genus generalizes: **every draft-snapshot/post-consume channel owes either consumption-row exactness or posting-time revalidation; derivational-consumption channels need the second because the first is structurally unavailable**.
- **Honest severity**: real money-plane exposure requiring concurrent posting — not theoretical (period-boundary clustering makes concurrent in-flight statements routine) but not yet measured in execution. The leak magnitude is bounded by obligation size per occurrence; the reporting-mask composition (clamp) is what elevates it: the leak is invisible to the exact surface designed to detect it. Registered as structural exposure, pre-repair.
- **Failure-mode inversion note**: the clamp is correct defensive texture for rounding dust; it becomes harmful only because the overflow channel exists upstream. Repair belongs at the validation plane, not the clamp.

## Pre-committed extraction atoms for the repair

- **NBR-1**: posting-time revalidation existence — before journal insertion, each recovery line's amount must be revalidated against transaction-current outstanding (recomputed inside the posting transaction, after per-balance locking); overflow must throw keyed staleness refusal, never recompute-rescue — the ratified forfeiture texture (FOR-PROJ ratification: fail-closed, operator re-drafts)
- **NBR-2**: serialization discipline — per-balance row locking (`for update` on settlement_negative_balances rows implicated by the lines) inside the posting transaction, making concurrent posters serialize rather than race; the second poster's revalidation then sees first-posted consumption and refuses keyed
- **NBR-3**: refusal narrativity — the staleness refusal must surface keyed-legible at the operator plane (not raw throw — the reversal-guard ceremony-silence genus must not replicate into the repair); extraction byte-compares the refusal path against the enforcement-error conversion machinery
- **NBR-4**: regression oracle — concurrent-draft vector pair (the FOR-PROJ-7 adopted shape transplanted): two drafts, interleaved posting, asserting exactly-one-succeeds with obligation arithmetic exact post-resolution and zero clamp-masking events (outstanding never floors to zero against excess recovery in any interleaving)
- **NBR-5**: clamp-honesty preservation — post-repair, the greatest(0,...) clamp must become unreachable-for-overflow (defensive-only); extraction adds a canary assertion or documented analysis that clamp activation beyond rounding dust would itself signal defect

## Context note

This finding surfaces at the close of the negative-election arc precisely because the arc's repair was thorough: the recovery machinery now exists, is execution-proven correct in single-threaded flows, and only the concurrency dimension remains unmeasured. This is the armed-watch posture working as designed — the verification frontier advances into the repair's own shadow.

— Gino, independent finance QA. Independent non-writing verification; byte-evidence primary.
