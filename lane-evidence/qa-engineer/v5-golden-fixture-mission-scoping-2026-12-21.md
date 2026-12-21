# V5/G1 Golden-Fixture Mission Scoping — Gap Analysis and Execution Plan — 2026-12-21
QA editorial ownership. Mission item 2 scoping now that binding certification is in record assembly.

## Current state — independently verified this cycle
- Harness machinery GREEN: tests/unit/v5-golden-fixture-harness.test.ts 15/15 pass locally (vitest v5.1.2).
- Infrastructure complete: tests/helpers/v5-golden-fixtures.ts (V5-F01..F12 pinned coverage, synthetic-only
  enforcement, fail-closed missing-handler semantics, exact integer-cent primitives, oracle-contract projection),
  scripts/validate-v5-reference-fixtures.ts present, Compliance-reviewed 2026-12-17 with no hard findings.
- The repository fixture candidates (tests/fixtures/v5/08_Reference_Test_Fixtures.json, 07_Golden_Fixtures.md)
  DO NOT EXIST — by design: the real V4/V5 oracle files are confidential host-local, never committable to
  tree or history. The harness resolves them via V5_REFERENCE_FIXTURES_PATH on execution hosts.

## The precise remaining gap — three layers
1. DOMAIN ADAPTERS: the handler adapters implementing the actual computations (LP regression, managed OO math,
   W-2 percentage/CPM, observed-1099, entity consolidation elimination, revenue truth, deadhead, effective-dated
   splits) do not exist — the harness provides the drop-in seam but the domain implementations are future
   product/V5 work, arguably product-engineer territory, blocked on the contract-generation remediation
   implementation that remains product-engineer's prerequisite per Compliance currentness review.
2. SYNTHETIC FIXTURE CONTENT: executable synthetic scaffolding — synthetic inputs/expectations for all 12 cases
   that exercise the harness end-to-end WITHOUT confidential oracle content. Partially exists inline in the
   harness test; does not exist as a standalone synthetic fixture artifact consumable by the validator script.
3. HOST-LOCAL ORACLE BINDING: wiring the confidential host-local files — execution-host duty, not this lane.

## QA-executable now — layer 2
Layer 2 is squarely QA-executable: author tests/fixtures/v5/08_Reference_Test_Fixtures.json as a fully
synthetic 12-case scaffold — each case labeled to its doctrine domain, inputs/expected in exact integer-cent
primitives, synthetic markers satisfying the harness non-synthetic rejection, expectations internally consistent
(synthetic arithmetic self-checking, never oracle-derived). This gives adapter authors a concrete executable
target per case and gives the validator a repository-resident conformance fixture.
Constraint honored: zero confidential content — all values invented-synthetic, marked, never oracle-shaped.

## Doctrine-source dependency
Domain-accurate case SHAPES (which fields, which splits, which date-effectivities) derive from the
acceptance-probe contract doctrine (docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md on the
g1-domain-contract branch, QA-reviewed through v17 machine-consumability). Authoring will extract case shapes
from that doctrine — synthetic values, doctrine-derived structure.

## Non-goals honestly registered
- Not authoring domain adapters (product-engineer boundary).
- Not touching confidential oracle content (confidentiality boundary absolute).
- Not blocking the binding certification — this is post-certification-track preparation work.
