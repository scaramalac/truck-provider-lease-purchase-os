# Write-path N+1 audit — subject-bounded closure negative; one unbounded import-loop candidate registered

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; static audit closing the non-page write-path inventory question
**Depends on:** `performance-rolling365-recompute-instrumentation-2026-12-18.md` (the canonical round-trip geometry finding), `performance-cross-group-batching-geometry-2026-12-18.md`

## 1. Method and scope

Static scan of every `lib/**/*.ts` for `db.query`/`client.query` inside loop bodies — **32 findings** across `lib/actions`, `lib/contracts`, `lib/legal-workflow`, `lib/integrations`, `lib/legal-package`. Each classified by the iteration set's cardinality semantics. This closes the non-page surface question for write paths: whether settlement/escrow/lifecycle write paths carry org-scale N+1 amplification beyond the already-documented calculation-service geometry. Raw extraction in the companion JSON.

## 2. Verdict — closure negative with one exception

**30 of 32 findings are subject-bounded — no action.** The loops iterate per-subject sets whose cardinality does not scale with org size:

- settlement line-level inserts (`settlements.ts:275` allocation intents, `:349` forfeiture lines, `:1024` floor-recoupment reversals) — bounded by lines/schedules on ONE statement
- escrow reversal postings (`escrow.ts:570`) — bounded handful per transaction
- onboarding task creation (`lifecycle.ts:121`), equipment history event pairs (`:252-253`) — per-contractor bounded
- legal-workflow document instances, signature envelopes, package assembly (`legal-workflow/*`, `legal-package.ts`, `contracts/generation.ts`) — per-package bounded
- ancillary recognition groups (`settlements.ts:1449`) — per-legal-entity, small constant fan-out per settlement finalization

The settlement finalization posting path does serialize several round trips per ancillary group (including nested `ledgerAccountId` lookups inside the loop at `settlements.ts:1467-1476`) — but the iteration count is the number of responsible legal entities (small constant), so total cost per finalization is bounded and frequency is once-per-statement. Not a hot path.

**The interest-calculation daily-balance loop (`escrow.ts:199`)** inserts one round trip per day per period (~30–90 per account calculation). Per-account frequency is low (operator-initiated), so this is a minor batch candidate only — registered, not laddered.

## 3. The one unbounded finding — import-row insertion

`lib/integrations/datatruck-import.ts:110-116`: import rows insert **one per round trip** in a loop over file rows — iteration count is the import file's row count, genuinely unbounded (hundreds-to-thousands per realistic file). Same round-trip geometry class as the calculation-service finding at smaller scale: serialized per-row INSERT latency dominates wall time for large imports. **Registered as a batch-write candidate** — the fix shape is exactly the validated cross-group batching contract (chunked multi-row insert respecting the 65,535-parameter protocol limit, empirically documented in `performance-cross-group-batching-geometry-2026-12-18.md`). Frequency is per-import rather than per-page-view, so it ladders below the read-side levers — but it is the only unbounded N+1 write path in the application.

## 4. Effect on the capstone

`post-freeze-patch-program-synthesis-2026-12-18.md`: the write-path inventory question is now closed — settlement/escrow/lifecycle write paths carry no org-scale N+1 beyond the already-measured calculation-service geometry (P7/P8 cover it). The import-row insertion joins P7's implementation contract as a secondary beneficiary: the same chunked-insert helper serves both. No new ladder members.
