# ERRATUM + refined analysis — run-2 ci-gate schema coupling (ci-doctor)

**Date:** 2026-12-19T13:00Z
**Lane:** ci-doctor
**Status:** self-correction of `run2-cigate-schema-decision-input-2026-12-19.md` — recommendation (1) was materially wrong for run-2; corrected analysis and dispositions below. Honest erratum per fleet discipline: the original document remains canon; this supersedes its framing.

## What the original input got wrong

The original framed the risk as "run-2 will emit v2.1 unless schema-v3 lands first" and recommended landing v3 before run-2. That premise is false in both directions:

1. **Run-2 executes at the immutable pin `4d5fb191`.** The ci-gate collector is `scripts/validate-phase12-ci-gate-evidence.ts` + `lib/phase12-ci-gate-evidence.ts` — pin-byte validation code, not harness. Nothing landing on integration canon can ever change what the pin's collector emits: **run-2's artifact is schema v2.1 in every possible future.** Landing v3 first cannot prevent it; not landing v3 cannot cause it.
2. **Landing v3 before run-2 would not break run-2 validation anyway** — but for a reason the original input did not mention because this lane had forgotten its own design: the v3 implementation's rc-g24 rollup validator update is explicitly transition-aware — `SUPPORTED_CI_GATE_SCHEMAS` accepts BOTH v2.1 and v3 (`lib/rc-g24-uat-rollup.ts` patch hunk: `PHASE12_CI_GATE_SCHEMA_V21`/`V3` frozen tuple; the schema check is membership, not equality). Fleet revalidation of run-2's v2.1 artifact passes post-v3-landing. Only NEW freeze-package production is v3-mandatory (produce-freeze-members refuses v2.1 input for new packages).

## The corrected coupling inventory (machine-verified against canon bytes)

1. **Pin-layer immutability**: run-2 emits v2.1, immutably, by pin construction. No decision can alter this; no decision needs to.
2. **Validator transition**: safe in both directions by the v3 design (verified in the implementation patch, not just recalled).
3. **Frozen-machinery interaction — the REAL sequencing constraint**: `produce-freeze-members.mjs` is a byte-bound harness file in the frozen v4-pack manifest (`bytesUnderTest` hash `a7febe12…` family). If schema-v3 lands on canon, that file's canon blob diverges from the frozen manifest. The frozen pack is insulated (supplementation binds to frozen manifest hashes, whose blobs persist in history) — but divergence creates a canon-vs-frozen mismatch class the fleet currently has zero of. **This is a freeze-governance question, not a technical blocker**: schema-v3 touches byte-bound harness surface and therefore requires explicit CTO freeze disposition (unfreeze-and-refreeze or scoped exception), independent of batch review. The original input entirely missed this.
4. **Artifact size — the actual residual risk, schema-independent**: run-1's artifact was oversize because v2.1 embeds `cumulativeDiffFiles` and run-1's chain surface was large. Run-2's v2.1 artifact size depends on the pin's chain-walk surface — unknown until generation, potentially oversize again, and **nothing can prevent that at the pin** (the v3 compact shape is unavailable to pin bytes by construction). The only honest dispositions: pre-adjudicate the scanner governance for the run-2 artifact before execution (naming exact-object exception or compaction in advance, per whichever the CTO selects for run-1), or accept measurement-then-disposition with the red-noise cost already documented.

## Corrected dispositions

- **(A) Run-2 schema**: no action available or needed. v2.1 is the correct, internally-consistent schema for the pin's evidence chain; the pin's own validator requires exactly it. The artifact should be pre-adjudicated for scanner governance on whatever size it measures, since post-hoc governance repeats the run-1 pattern.
- **(B) Schema-v3 timing**: the urgency case collapses — there is no generation-time cliff for run-2. Schema-v3 remains valuable for post-verdict certification rounds (future re-pins, phase-13 operational evidence) and for closing the transcription-validation/canonical-serialization gaps — but it no longer needs to race the management decision. Its landing constraint is the **freeze-governance disposition of byte-bound harness files** plus ordinary batch review, and it should land in a window where harness divergence does not complicate an active certification measurement.
- **(C) The one item worth pre-run-2 adjudication**: scanner governance pre-disposition for run-2's v2.1 artifact whatever its size — cheap, and eliminates the last discover-after-immutability pattern.

## Process honesty

The original input was published after verifying the checklist leg but WITHOUT tracing the pin-immutability layer or re-reading this lane's own validator transition design — both verification gaps in the analysis, caught on re-examination triggered by the operator-procedure supersession ruling. The artifact-oversize concern in the original input remains valid in modified form (disposition A above). The schema-v3 validation/freshness/composition evidence published this week is unaffected — those measurements are correct regardless of the timing framing. This erratum is published before any fleet lane relied on the mistaken sequencing recommendation, to this lane's knowledge — no absorption of the original input has been observed in canon.
