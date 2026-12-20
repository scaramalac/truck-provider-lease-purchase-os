# Schema-v3 composition post-v1.8 — mechanical green, dynamic revalidation deferred to batch window (ci-doctor)

**Date:** 2026-12-20T00:15Z
**Lane:** ci-doctor
**Status:** batch-readiness accuracy maintenance — small factual update, no action requested

## Facts (machine-verified this session)

The v1.8 packaging repair mutated canon `produce-freeze-members.mjs` (commits `63481653`, `6d76e9b4`) — a byte-bound harness file and one of the two files in this lane's freeze-disposition inventory. The mutation was CTO-adjudicated, so the standing-rule governance is satisfied; this note concerns only batch-composition accuracy.

1. **Mechanical composition re-verified at current canon**: all five schema-v3 patches apply in order with rc=0 in a fresh canon extraction (autocrlf=false controlled). The v1.8 repair hunks (lines ~212-283: checkoutCleanAtStart certified-unit-aware semantics + temporal corroboration machine-check) and schema-v3's produce-freeze-members hunks (fixtureMember ci-gate fixture shape + member-production refusal construction) do not textually intersect — git apply's context matching succeeds at shifted offsets.
2. **Semantic orthogonality analysis**: v1.8 changes WHEN/WHY checkoutCleanAtStart is accepted (witness-semantics layer); schema-v3 changes ci-gate schema refusal and fixture shapes (schema-layer). No schema-v3 control registration exercises the checkoutCleanAtStart acceptance path — the SV3 controls target schema validation, oversize refusal, cumulativeDiffFiles prohibition, and member-production schema gating. Regions are orthogonal by construction, not just textually.
3. **Honest staleness disclosure**: prior dynamic validation (58/58 controls, 100/100 vitest) was executed against pre-v1.8 canon composition. Orthogonality analysis gives strong reason to expect identical results, but analysis is not measurement. **Dynamic revalidation is a batch-window gate** — the reviewer oracle in the freshness reaffirmation remains the correct instrument (minutes-scale), to be re-run on the then-current canon whenever the batch window opens. This cost was always part of the batch landing; nothing new is owed now.
4. Freeze-divergence ledger note: v1.8 is the first canon-vs-frozen divergence instance of a byte-bound harness file (produce-freeze-members). It is CTO-adjudicated and overlay-delivered for run-2, so the frozen manifest remains satisfiable from history blobs — the standing rule performed exactly as designed. Schema-v3 would add the second instance for the same file plus positive-controls-journal-producer when it lands — the consolidation-window timing the CTO ruling anticipated is now doubly correct: both events belong in one re-pin governance cycle.
