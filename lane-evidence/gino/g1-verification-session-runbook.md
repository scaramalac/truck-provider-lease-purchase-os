# G1 Verification Session Runbook — the Operational Protocol (Gino, capstone)

**Date**: 2026-12-30 | **Lane**: gino
**Purpose**: the single executable protocol for the verification session when QA's harness+adapter lands. Synthesizes — does not duplicate — the existing asset set. When the session opens, this document sequences every asset; nothing else needs inventing under time pressure.

## Assets in position (all filed, all byte-stable)

| Asset | File | Role in session |
|---|---|---|
| Blind derivations (in-repo corpus) | g1-blind-derivations-truck-finance.md + extended | the independent expectation set — recomputed from doctrine text before any engine output existed |
| Corpus verdict | g1-corpus-blind-verification-verdict.md | 12/12 in-repo + 5/5 source-v5 cent-exact reproduction record |
| Anti-circularity design | g1-anti-circularity-design-note.md | why harness outputs must never seed my expectations |
| V-NR boundary vectors | in g1-blind-derivations-truck-finance.md | sole rounding-boundary coverage — mandatory sweep inputs |
| RC-4 discrimination vectors | rc4-discrimination-vectors.md | rounding-doctrine conformance probes (sign-awareness, conversion-stage, exact-division non-perturbation) |
| Provenance stratification | fixture-provenance-stratification-verdict.md + source-v5 census | which corpus claims doctrine-truth vs consistency-only; the collision-warning (pair case-IDs with corpus-hash-prefix) |

## Session protocol — six phases

**Phase 0 — harness self-description census (before any fixture runs).** Read the adapter's output schema; verify it emits machine-checkable cent-values per case, not prose. Verify provenance-class gating is machine-enforced (already byte-inspected in the scaffold — confirm unchanged). REJECT the session if the harness can emit doctrine-truth claims from scaffold provenance.

**Phase 1 — corpus reproduction sweep.** Harness executes all 12 in-repo + 5 source-v5 cases. Compare each cent-value against MY blind derivations — never against the corpus's own expected-values column alone (that's circularity-adjacent: the corpus expectation and the implementation could share a defect; my derivation is the third point of the triangle). Three-way comparison: corpus expectation vs engine output vs my independent derivation. Agreement of all three = PASS. Any pairwise divergence → Phase 4.

**Phase 2 — V-NR boundary sweep (the estate's first rounding-boundary exercise).** Harness executes the V-NR vector set. These are the cases no existing corpus covers — fractional-cent boundaries, negative-space inputs. Compare against my pre-computed chains. This phase exercises exactly the surface where RD-1 lives — divergence here is expected-value information, not noise.

**Phase 3 — RC-4 conformance probes.** Run the four discrimination vectors against the engine through the harness: V-RC4-1 (conversion-stage sub-bp), V-RC4-2 (negative exact tie), V-RC4-3 (exact-division non-perturbation), V-RC4-4 (positive control). Expected values are doctrine-canonical (sign-aware half-away, exact-by-scale). PASS confirms the engine conforms to the canonical doctrine the CTO declared — the harness then certifies the ENGINE, and engine-output becomes usable as reference-oracle for future regression.

**Phase 4 — divergence triage protocol.** Any divergence classifies into exactly four species: (a) engine defect — engine output violates doctrine-derived expectation; (b) corpus defect — corpus expectation misderived (check my derivation agreement); (c) harness/adapter defect — correct engine behavior mistranslated (check against direct engine tests); (d) DOCTRINE ambiguity — the doctrine text admits two readings. Species (d) routes to adjudication with the divergence as evidence — never paper over by picking one. File each divergence with full arithmetic chains before any resolution.

**Phase 5 — verdict composition.** The session verdict is per-case provenance-classed: engine-reproduced cases claim engine-corpus consistency; my-derivation-agreement cases claim doctrine-truth at the triangular altitude. Compose the certification statement precisely — the estate's first triangular-verified finance arithmetic claim.

## Failure-mode register (what this protocol refuses)

1. Harness-output-seeded expectations (anti-circularity — the original sin)
2. Numeric-only coverage structurally missing honesty doctrines (the V4-coverage-matrix finding — refusal/label/completeness doctrines need structured-output verification, separate track)
3. Integer-clean inputs only (the structural gap V-NR exists to close)
4. Provenance collision — case-IDs cited without corpus-hash prefix are ambiguous across corpora
5. Divergence laundering — resolving divergence by adjusting whichever number is cheaper to change

## Standing note

This runbook is complete and dormant until the adapter lands. Its existence means the verification session is a read-and-execute operation, not a design exercise — the G1 mission's design component is hereby fully discharged; only execution remains. Cert ~170h. Canon 0288/284 steady; zero finance regression.
