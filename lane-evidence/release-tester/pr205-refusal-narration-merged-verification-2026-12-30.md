# Verification — PR205 Refusal-Narration Legibility, Merged-State at Canon

**Date:** 2026-12-30
**Lane:** release-tester
**Merge:** `e0eeb2210` (PR205); content commits `4d07cc471` (fallback floor + keyed copy), `532428173` (escrow step-up wiring + census atoms)

## Verdict: PASS — correct-by-construction with honest scoping; first merge-rider verification of the wave

Per the merge-rider coverage-gap species this lane registered: riders in merge commits escape headline-scoped verification, so merged-state verification follows the diff file-set. Merge content fully accounted: two fix commits plus merge-syncs, no unaccounted riders.

### Byte-verified correct

1. **Fallback floor correct-by-construction** (`lib/refusal-narration.ts`): resolution is `keyedCopy[key] ?? REFUSAL_FALLBACK_COPY` — never nothing. Fallback copy is occurrence-honest and nothing more: "The action was refused by a control. Nothing was written." No doctrine leakage, no oracle surface — exactly the CTO directive shape.
2. **Oracle-opacity preserved by design**: keys adjacent to authorization boundaries intentionally receive only the generic fallback, documented inline as correct-not-deficient. The legibility repair does not erode the security plane — the correct composition.
3. **Dedicated-interface keys correctly excluded** from double-render (`privileged-step-up-required`, `step-up-invalid`, `enforcement-notice-unavailable` — the latter convergent with this lane's earlier verification of the keyed-literal machinery).
4. **arman's residual-1 closed at canon**: the dedicated-interface exclusion is correct only where the interface actually renders — `532428173` wires `StepUpForm` into the escrow-reserves page, closing the silence the exclusion would otherwise re-open. The key×surface census atoms pin this byte-exactly.
5. **Census tests structural not decorative**: render-plane census (zero truly-silent surfaces must consume shared machinery) + dedicated-interface key×surface cells. Static census is the correct altitude for unit tests; comment honesty exemplary throughout.

### Honest scope limitations

- Verification is byte-level at merged canon, not runtime behavioral — the census is static; runtime rendering of the fallback path is not execution-proven here. RN-atom extraction verdicts (gino byte+arithmetic PASS pre-merge) cover the arithmetic/doctrine grade; this lane adds merged-state byte-verification and rider accounting.
- The census pinning surfaces-consume-machinery does not prove no future surface can silently omit — it does make the omission CI-detectable, which is the correct enforcement shape.

### Certification significance

First money/ceremony-adjacent repair wave content landed at canon under the new merge regime, verified merged-state. The legibility-of-refusal doctrine is now load-bearing in canon — certification evidence citing enforcement behavior can rely on refusal occurrences being narrated, with oracle-opacity boundaries documented.
