# G1 Harness Interface Contract — what QA's harness must emit for independent verification

**Lane**: gino · **Date**: 2026-12-27 · **Status**: design deliverable, pre-committed before harness construction
**Mission context**: "QA builds harness, you verify." This contract specifies the harness output shape that makes verification genuinely independent — and pre-names the harness-layer laundering species the design refuses.

## The harness-laundering threat model (pre-registered)

Verification through a harness can fail vacuously in three species, all structurally refused by this contract:

1. **Oracle-backflow**: harness copies canon implementation outputs (or constants) into expected-value fields — comparison becomes self-equality, passes vacuously. REFUSED: expected values enter comparison ONLY from the independent reference (doctrine_reference.py or doctrine-case literals); harness output schema has NO expected-value fields at all.
2. **Implementation-backflow**: harness reads the oracle/reference and nudges canon execution (or selects inputs) toward agreement. REFUSED: harness must not import, read, or checksum the reference module; inputs come from fixture specifications only, and input provenance hash is emitted so the verifier confirms inputs match doctrine.
3. **Comparison-capture**: harness itself computes PASS/FAIL and the verifier rubber-stamps its verdict. REFUSED: harness emits raw outputs only; ALL comparison logic lives in the verifier lane. Harness MUST NOT contain comparison or verdict code paths — byte-census atom at harness review.

## Required harness output schema (per execution)

```
{
  "artifact": "canon-engine-execution",
  "canon_commit": "<full sha>",            // provenance: exact tree executed
  "engine_entrypoint": "<module:function>",// provenance: what was invoked
  "input_fixture": { "id": "<doctrine case id>", "library": "v5-docs|v4-golden",
                     "inputs_sha256": "<hash of exact input serialization>" },
  "outputs": { ... raw engine output values, integers cents where money ... },
  "intermediates": { ... optional step-level values for divergence localization ... },
  "execution_meta": { "timestamp_utc": ..., "environment": ..., "node_version"|"runtime": ... }
}
```

Requirements: money values integer cents (or exact decimal strings for non-cent planes); no rounding applied post-engine; no expected/verdict/pass fields anywhere in the artifact; intermediates optional but required for any plane with multi-step arithmetic (divergence localization — WHICH step diverges).

## Verifier-side protocol (this lane, pre-committed)

1. Byte-census harness diff for comparison/verdict code and reference-import paths — presence = automatic FAIL of the harness itself, regardless of results
2. Validate input provenance hash against independent serialization of the doctrine case inputs
3. Execute doctrine_reference.py (or doctrine literals) independently — never in the harness process
4. Cent-for-cent comparison with direction-discriminating witnesses; divergence localized through intermediates
5. Verdict filed with both artifact hashes pinned

## Fixture-input serialization note

Doctrine cases in the v5-docs library are prose-shaped; input extraction requires a documented adapter (e.g. F11: eligible_gross 10000, share 87.5, costs 600/350/250). Adapter mappings are pre-committed in doctrine_reference.py signatures — any harness input deviating from those values is detectable through the input hash mismatch. This closes the input-substitution laundering path.
