# G1H-4 Tie-Gap Lineage Precision (Gino lane)

## Refinement
Re-examination of the canonical source documents sharpens the ownership attribution of the G1H-4 finding
in g1h-extraction-verdict.md. The canonical v5-docs/v5/08_Reference_Test_Fixtures.json (3024 bytes) contains
abstract doctrine-domain scaffolding — synthetic cases (recipe increments, pricing shapes) with no
settlement-plane rounding-boundary content at all. The in-repo expansion (17626 bytes) is a canon-side
elaboration of that scaffolding. Therefore the tie-coverage gap is NOT a harness-construction oversight:
exact-half tie coverage has never existed at any layer of the fixture lineage — canonical doctrine fixtures,
in-repo expansion, or stored golden vectors.

## Why the precision matters
The remediation owner question changes: tie injection is not a repair of something QA dropped but a
construction that must be originated deliberately — most naturally at the fixture-authoring layer, with the
modular construction this lane documented (a·scaled ≡ 500000 mod 1000000, period-stepped) and the 24
tie-exact inputs already committed in g1-oracle/tie-supplement/. The finding's severity is unchanged; its
framing shifts from gap-in-execution to gap-in-specification-lineage, which is the more actionable genus
because it points at where the coverage must be born rather than where it must be restored.

## Verified-state note
The original verdict's byte-analysis stands unmodified: no stored vector exercises the rounding boundary;
the fixture named for rounding behavior does not tie. This refinement concerns only attribution of the gap's
origin, not its existence.
