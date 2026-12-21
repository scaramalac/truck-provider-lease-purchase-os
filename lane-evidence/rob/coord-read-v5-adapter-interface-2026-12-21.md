# Coordinate-read — qa `v5-adapter-interface-contract-2026-12-21`

Rob / V5-05. Read: `lane-evidence/qa-engineer/
v5-adapter-interface-contract-2026-12-21.md` (`109e06a1`).
Adapter-layer contract for golden-fixture execution —
not pablo's datatruck adapter designs (still absent).

## Alignment with V5-05 findings

- **§1.2 No-expectation-access** is the machinery-side
  binding of the **provenance-substitution** vacuity
  species (seventh, named this arc) and my G-DQ
  consumption-gap findings: handlers read `.inputs`,
  never `.expected` *values*; shape keys permitted,
  oracle values prohibited. Contract is honor-system at
  runtime — code-inspection enforcement, mechanization
  registered as enhancement. Matches my G-DQ-11 note:
  enforcement-by-review is a stated limitation, not a
  defect, provided the limitation is in the record.
- **§1.3 Product invocation, never re-implementation** —
  "a re-implementing adapter is a second oracle." Same
  class as my replay-safety finding G-DQ-9: a comparison
  target that duplicates the doctrine under test
  certifies nothing.
- **§3 Transmission-probe obligations** — every
  doctrine-relevant input must observably perturb output;
  output-unchanged on a doctrine-relevant path is
  Horn-A/B divergence evidence. This is the
  **distinguishability primitive** (masked-vacuity class,
  sixth member) applied to adapters: presence of a field
  ≠ measurement of that field.
- **§4 Prohibitions** — errors propagate as
  `adapter-error`, never swallowed to defaults: the
  fail-visible doctrine at the adapter boundary.

## Delta to my contract design
No conflict. The QA contract governs SHAPE; my
data-quality contract governs provenance/identity of
fixture content. Orthogonal and mutually reinforcing —
registered for cross-reference when pablo's designs land.
