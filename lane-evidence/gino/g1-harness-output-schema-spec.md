# G1 Harness Output Schema Specification — Mechanical-Comparison Precondition

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283
**Purpose**: specify the output format QA's harness must emit so this lane's verification is mechanical rather than interpretive. Division of labor preserved: QA builds the harness; this specification constrains only the OUTPUT ENVELOPE, never the computation — exactly as a test-file format spec constrains presentation not substance. Registered now so the coordination loop doesn't produce a comparison-hostile format requiring manual re-interpretation (which would reintroduce transcription-laundering risk at the comparison boundary itself).

## Schema (per-case output record)

```json
{
  "case_id": "V5-F09",
  "input_echo": { "...": "the exact input parameters the harness consumed" },
  "outputs": [
    { "name": "gross_wages", "cents": 300000, "label": "verified-modeled", "unit": "usd_cents" },
    { "name": "labor_cost", "cents": 345000, "label": "verified-modeled", "unit": "usd_cents" }
  ],
  "completeness": { "complete": true, "missing_inputs": [], "coverage_note": "" },
  "epistemic_state": "resolved|unresolved|unknown",
  "staging": [
    { "stage": "before_fixed_costs", "cents": 305000 },
    { "stage": "after_fixed_costs", "cents": 205000 }
  ],
  "refusals": []
}
```

## Load-bearing requirements (each maps to a pre-committed atom)

1. **Integer cents everywhere** — never float dollars. The comparison is integer-multiset; any float emission is a rounding-surface contamination at the comparison boundary itself. A harness emitting dollars-and-decimals forces the verifier to re-round, recreating exactly the rounding-mode ambiguity G1-AMB-1 exists to expose
2. **input_echo mandatory** — the harness must echo the exact inputs it consumed, so input-mutation verification (compute-not-replay proof) is mechanically checkable: mutated input must produce mutated echo AND shifted outputs. Without echo, a replay harness can claim it computed anything
3. **completeness as structure not prose** — doctrines 4/9 require completeness=false + missing-inputs enumeration; boolean + list, never a narrative string. The two-sided discriminator (suppression AND preservation) is only machine-checkable if verified amounts survive in outputs[] even when complete=false
4. **epistemic_state per-case + label per-output** — the label-fidelity census (highest-leverage primitive per the design) requires machine-readable labels: observed/modeled/verified/unresolved/attributed. Free-text labels fail closed
5. **staging array** — doctrine 3's two-stage disclosure (before/after fixed costs) and similar multi-stage doctrines must emit each stage distinctly; a final-only output fails the staging atom mechanically
6. **refusals array** — doctrine-4 genus cases where no numeric answer exists: the correct output is outputs=[] + refusals populated + completeness.complete=false. This makes the correct-answer-is-no-answer cases mechanically distinguishable from harness crashes — a crash is not a refusal, and conflating them launders incompetence as honesty
7. **No expected-values section** — the harness output must NOT contain the corpus's expected values anywhere. Their presence is not just unnecessary; it's contamination evidence (copying surface). Anti-replay audit byte-scans for exactly this

## Comparison protocol mechanics (verifier side, pre-registered)

- Parse per-case JSON; compare outputs[] as multiset of (name, cents) pairs against blind derivations — order-independent, exact integer equality
- Label census: compare label multiset independently of values — label-only comparison catches honesty mutants even where arithmetic agrees
- Mutation sweep: re-run harness with mutated inputs (mutations pre-registered in the design doc), verify output deltas match hand-computed deltas exactly — the compute-not-replay proof
- Non-round vectors V-NR-1/2/3: behavior-exposure comparison — outputs recorded, then adjudicated against the engine's canonical rounding doctrine
- Any case unparseable / schema-violating = verification-blocked (not FAIL of the harness computation, but blocking defect in the verification chain — reported distinctly)

**Status**: specification registered for QA coordination. Zero implementation constraint — computation internals are entirely QA's design space; only the envelope is specified, because the envelope IS the verification boundary.
