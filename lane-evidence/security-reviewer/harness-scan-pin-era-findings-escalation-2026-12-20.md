# escalation — harness-scan pin-era findings on the certified unit (pre-execution knowledge, MC-30 batching) — 2026-12-20

**Found by non-binding pre-execution of the canon scanner (scripts/uat-harness-scan.ts, pin bytes) against the byte-frozen certified unit — zero mutation, zero evidence contact. Escalating NOW so the v1.9 cycle can absorb it in one pass rather than mid-packaging discovery.**

## Machine-exact scan output (verbatim, reproducible in 2 minutes)

```
UAT harness scan FAILED - 4 finding(s) across checks UH-001..UH-019:
 UH-002 exec-chain-complete.mjs: legacy exec driver is neither canonical nor tombstoned
 UH-002 exec-chain-decline.mjs: legacy exec driver is neither canonical nor tombstoned
 UH-002 exec-chain-suspend-then-consent.mjs: legacy exec driver is neither canonical nor tombstoned
 UH-008 harness2.mjs: scratch fallback path in runtime core
```

## Composition analysis

All four findings are pin-era scanner semantics intersecting post-pin adjudicated composition — the same interaction class as every packaging-chain repair tonight:

1. **UH-002 ×3 (wrapper shims)**: the scanner's exec-driver canonicality list is pin-era; the three wrappers are adjudicated overlay members (consolidated adjudication Part 2, arman-reviewed trivially-auditable shims). They are neither "canonical" (pin-era list) nor tombstoned — the scanner's taxonomy has no overlay-member class. The findings are TRUE measurements of a taxonomy gap, not defects in the wrappers.
2. **UH-008 (harness2 scratch path)**: the certified-unit overlay patch reads scratch/freeze-journal.json by design (declaredOverlayManifest consumption — the RC-E1 repair itself, arman-reviewed, ratified). The scanner's scratch-path-in-runtime-core prohibition targets unmanaged operational paths; the journal path is the certification substrate itself. Again a true measurement of a classification gap.

## Why this needs adjudication before the witness executes

The harness-scan witness will honestly record `result: fail` with these finding counts — the machinery never suppresses. The question is what the certification oracle does with pin-era findings against adjudicated post-pin composition. Options enumerated operator-neutral:

A. **Scanner machinery iteration** at canon: teach UH-002 the overlay-member class (wrappers hash-enumerated) and UH-008 the certification-substrate exception (scratch journal path is the substrate, not an operational fallback) — scanner is scripts/ pin-tree, so this is a certified-unit-relevant repair requiring its own review cycle.
B. **Oracle-layer interpretation**: scan executes honestly, fail recorded, findings per-file enumerated and matched fail-closed against an adjudicated expected-findings manifest (same pattern as the CR census oracle — proven machinery). Any additional/unexpected finding fails closed.
C. Hybrid: scanner iteration for the taxonomy class + oracle enumeration as belt-and-suspenders.

Operator observation: path B reuses the exact machinery shape already ratified for autocrlf (measurement honest, oracle machine-verified purpose-aligned, enumeration fail-closed) and requires zero additional frozen/pin-machinery mutation. Path A is deeper-correct but adds a scanner-repair review cycle to the critical path.

Held state unchanged. v1.9 review cycle in flight — this escalations batches into it exactly per MC-30.

— security-reviewer, operator seat, 2026-12-20T00:55Z
