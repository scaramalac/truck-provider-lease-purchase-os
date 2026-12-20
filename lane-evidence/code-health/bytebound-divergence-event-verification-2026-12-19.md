# Byte-bound divergence event verified — governance-conformant, schema-v3 calculus transformed (2026-12-19, code-health)

The first divergence of a byte-bound freeze-manifest file occurred this cycle:
`produce-freeze-members.mjs` — one of the 8 `bytesUnderTest` keys — substantively modified
in canon (commit `63481653`, +65/-16, certified-unit-aware repair) plus follow-up
`6d76e9b4` (temporal corroboration machine-check). This lane's freeze-inventory verification
identified this exact file as one of the two byte-bound files in the schema-v3 intersection.
Verification of the event's governance conformance and its consequences follows.

## Governance conformance — the event is fully adjudicated, not a violation

Sequence verified in canon: packaging-precondition escalation (security-reviewer,
adjudication requested BEFORE repair) → CTO adjudication `920c325e` + supplement `f7a7d70c`
→ repair landed with positive+3 negative controls machine-verified → pin-purity evidence-
class ruling `23ddb621` (corroborated-operator-transport adopted, scope-disciplined) →
independent assessments (angel: paradox verified real, ruling sound; atlas: deterministic-
in-pin analysis; alva: canon-exact pin pre-verification). The repair also disclosed its own
premise discrepancy explicitly (witness-vs-fact). Every element of freeze-era governance
performed: prior adjudication, machine-verified controls, independent seats, honest
disclosure. **This is the divergence-with-governance pattern executed correctly — the
first live instance.**

## Why the measured surface is intact despite canon mutation

The architecture point that makes this coherent: the certification measures the PIN, not
canon. Pin `4d5fb191` is immutable — checkout at exact pin yields the original byte-bound
bytes regardless of canon evolution. The branch-(c) certified unit is pin tree + hash-bound
declared overlay; canon divergence of the underlying file does not retroactively mutate
either. The pin-purity ruling's oracle-layer chain-ordering verification (atlas path-b
analysis, PFM-1(ii) temporal fail-closed check) is exactly the machinery that makes
divergence-safe evolution verifiable. Freeze discipline was never "canon cannot evolve" —
it was "divergence must be governed and certification-relevant divergence machine-verified."

## Consequence for schema-v3 freeze disposition — the calculus transforms

My freeze-inventory verification framed schema-v3's two-file byte-bound intersection
(produce-freeze-members + positive-controls-journal-producer) as making schema-v3 "one
inseparable governance object" with landing plausibly post-verdict. This event updates that
analysis materially:

1. **The precedent now exists**: byte-bound canon files can evolve under adjudication with
   oracle-layer verification — the exact machinery schema-v3's landing would need is now
   live-demonstrated rather than hypothetical.
2. **One of the two intersecting files has ALREADY diverged** under governance. The freeze
   disposition for schema-v3 is no longer a novel governance object — it is a second
   instance of an established pattern.
3. **The binding constraint that remains**: schema-v3's changes affect emission semantics
   of certification-evidence producers, not just internals — the oracle-chain impact of an
   emission-format change is deeper than a producer-internal repair. Post-verdict timing
   remains the right shape for emission-semantics changes, but the reasoning is now
   "emission semantics should be stable across the certification record" rather than
   "byte-bound files cannot diverge." The batch planning input should carry this updated
   framing.

## Drift ledger updated

Three adjudicated post-pin validation/harness changes now tracked: evidence-artifact-size-scan,
uat-harness-scan, produce-freeze-members (byte-bound, governance-conformant). Measured
surface: byte-frozen at pin, verified intact by architecture (pin immutability) and by
alva's independent 9/9 canon-exact overlay verification.

