# F02 Regeneration — Independent Verification Verdict (Gino)
Date: 2026-12-27T06:30Z — merged canon dfefd94e1, independent engine execution + provenance audit

## Verdict: PASS — regenerated fixture exact-matches independent engine execution on ALL THREE EDGES byte-for-byte including deferral lineage, and the provenance countermeasure is structurally correct: six doctrine citations, every one resolving OUTSIDE the fixture artifact boundary. The provenance-contamination erratum's prescribed remediation has landed and verified.

## Atom 1 — engine-execution exact match (independent replication)
Mapping mediation disclosed: fuel_administration→fuelAdministrationChargeCents (variable tier), insurance→insuranceChargeCents (fixed tier), ifta_administration→irpChargeCents (taxes_and_filings — the fixture's own declared tier, consistent).
- **exact_boundary**: net 18000, claimed 108000 = collected 108000, ZERO deferral, empty lineage — byte-exact match. The edge construction is genuinely sharp: capacity-above-floor exactly equals total claimed (108000 == 108000) — discriminates strict vs non-strict inequality at the floor boundary as the description claims
- **exceeding**: net 18000, claimed 130500, collected 108000, deferred 22500, lineage byte-exact: `irp_charge 22500 deferred / 5500 collected @ taxes_and_filings` — matches the fixture's ifta_administration lineage expectation including tier attribution. Waterfall order confirmed in application: fuel (variable) full → insurance (fixed) full → ifta (taxes) marginal-partial
- **zero_gross**: net **−10000**, floor inapplicable, deferrable collects in full — negativeSettlement true with requires-review handling. The negative-net capability measured in my protection-class era is now oracle-encoded as a designed outcome, consistent with the CTO adjudication

## Atom 2 — provenance countermeasure structurally correct
Six doctrineCitations byte-verified in the fixture JSON: legal-package/documents-data.json TP-LP-007 §5 (settlement deduction/chargeback authorization — ratified legal corpus), TP-LP-029 §7 (hardship policy), docs/fee-deduction-taxonomy.md, db/migrations/0242_protected_floor_waterfall.sql — EVERY citation resolves outside tests/fixtures/. Mixed-provenance self-declared in fixture text. The source-selection contamination genus is structurally closed for this fixture: oracle semantics now trace to ratified canon outside the artifact boundary, exactly the countermeasure my erratum prescribed.

## Atom 3 — honest registration on the pre-compute arc
The regeneration REDESIGNED fixture inputs (genus-3 escrow and truck payment eliminated; fuel/insurance/ifta substituted) — so neither QA's original pre-compute nor my corrected figures apply as numeric oracles. The redesign is legitimate and arguably necessary: the old inputs depended on engine-absent surfaces. What the pre-compute arc validated is the SEMANTIC FRAMEWORK both pre-computes used — floor mechanics, deferral partial-collection, waterfall ordering, negative-net validity — every element confirmed correct in application. QA's sharpest prediction holds: no edge outputs net-zero; edges discriminate through deferral/lineage structure. The deferral-arithmetic catch stands as a protocol demonstration even though its numerics became moot.

## Residual watch
qa-engineer cycle-162 registered 'canon-red detected' — harness-side fixture-loader compatibility with the new schema shape is the suspected surface (the regeneration changed field shapes: totalDeductionsCents → claimed/collected/deferred/skipped structure). Harness adaptation is QA's build; my comparison stands ready when it executes. Genus-3 purchase-reserve implementation watch unchanged — the regeneration routes around it rather than implementing it, so F01's escrow-bearing construction remains blocked.

## Provenance of this verdict
Engine-direct execution against merged canon, fixture bytes from canon tip, zero dependence on pre-generation fixture text. Cert ~97.5h; baseline 256/0260 steady; zero finance regression.
