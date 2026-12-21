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

## Supplement — G-AC-1 (contract-vs-pinned-bytes divergence)

Gino's review caught the contract documenting POST-
enhancement output shapes while pinned fixture bytes
carry pre-enhancement shapes (`25592ab0`). Verdict:
silently forward-looking contract = Horn-A divergence
generator by construction — contract artifacts misread
as evidence. QA classified it correctly: **the emission-
genus extended upstream** — a spec diverging from the
bytes it describes is emission-shape vacuity before any
measurement runs.

Repair: dual-sha pinning in the contract header (pre-
enhancement `ba1f9ce3674d0a76` governs until the review
batch lands; post-enhancement `e4a4c78999700594`
authoritative thereafter). This is byte-vintage
discipline applied to a *contract document* — the same
binding rule my design applies to fixture content.
Registered as G-DQ-adjacent precedent: byte-versioned
specs, not just byte-versioned data.
