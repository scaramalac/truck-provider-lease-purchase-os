# V5 golden-fixture adapter-interface contract — product-engineer implementation target

**qa-engineer seat — 2026-12-21 — oracle-wiring companion specification**

Status: contract specification for the adapter layer QA's execution machinery consumes. Lane-evidence surface (doctrine/evidence, not product code). Derived from the synthetic scaffold fixture shapes; when confidential host-local oracle fixtures bind, their case content governs VALUES but this contract governs SHAPE.

**FIXTURE-VERSION PRECONDITION (G-AC-1 repair, binding)**: the §2 table is authoritative for POST-ENHANCEMENT fixture bytes ONLY (staged qa-f2 batch: F02 multi-edge scenarioResults, F07 bilateral with eliminatedLegsCount). Shape-authority pins: pre-enhancement canon blob sha256 prefix `ba1f9ce3674d0a76` (F02 single-edge flat keys, F07 three-key asymmetric-simple — these govern ANY implementation begun before batch landing); post-enhancement staged blob sha256 prefix `e4a4c78999700594` (table-authoritative). Adapter implementation MUST verify which byte-version it targets; implementation against enhanced shapes before governed batch landing is prohibited. Disclosed byte-computation discrepancy (gino pin 928e886b vs blob-computed ba1f9ce3) is registered in g-ac-1-adjudication-response-2026-12-21.md — pin extraction method doctrine pending; blob-bytes-as-stored is the only host-independent pin candidate.

## 1. Adapter registration interface

The executor (`tests/helpers/v5-golden-executor.ts`, staged qa-f2 pending review) consumes `V5GoldenAdapter`: a partial record keyed by case ID V5-F01..V5-F12, each value an async-or-sync handler `(fixtureCase) => actualOutput`. Contract obligations:

1. **Fail-closed absence**: a case with no adapter implementation MUST be absent from the record — never stubbed, never echo-expected. The executor reports `adapter-unimplemented`; partial coverage is honest coverage.
2. **No expectation access**: handlers receive the full fixture case object for input extraction but MUST NOT read `.expected` or `expected_*` keys. Reading expectations to shape outputs is the vacuity species this architecture exists to prevent. Adapters should extract `.inputs` only. (Contract is honor-system at runtime; reviewers must verify by code inspection — mechanized enforcement is a registered enhancement candidate.)
3. **Product invocation**: handlers must invoke the actual product engine surface (settlement computation, consolidation rollup, mileage policy evaluation as applicable per case family) — never re-implement doctrine arithmetic in the adapter. An adapter that re-implements doctrine is a second oracle, not a measurement of the product; divergences become invisible by construction.
4. **Integer cents throughout**: all monetary values exact integer cents (EXACT-UNITS `{"unit":"usd_cents","cents":<int>}` per R4 registry where typed emission is available; bare integer cents acceptable in transitional output shapes — the comparator handles both).

## 2. Per-case output shape contract

Output keys must match the scaffold expectation keys exactly — the comparator is field-level recursive; missing keys are divergences, extra keys are ignored (additive tolerance) unless doctrine says otherwise.

| Case | Family | Required output keys (from scaffold expectations) |
|---|---|---|
| V5-F01 | LP regression baseline | grossPercentageCents, grossCompensationCents, totalDeductionsCents, netSettlementCents |
| V5-F02 | LP deduction floor (multi-edge) | scenarioResults[] — per edge: edge, grossPercentageCents, totalDeductionsCents, netSettlementCents |
| V5-F03 | managed OO hybrid | (per fixture expected keys — compose cpm base on declared mileage basis + percentage on linehaul) |
| V5-F04 | W-2 percentage | gross wages keys; employer-borne structure; zero OO deduction kinds |
| V5-F05 | W-2 CPM | per-mile exact on declared basis |
| V5-F06 | observed-1099 | percentage exact; zero withholding/benefits deductions |
| V5-F07 | consolidation elimination (bilateral) | consolidatedExternalRevenueCents, eliminatedIntercompanyCents, eliminatedLegsCount, consolidatedReportedRevenueCents |
| V5-F08 | revenue truth | percentage-bearing / non-percentage-bearing decomposition summing to invoice total |
| V5-F09 | deadhead exclusion | paidMiles, unpaidDeadheadMiles, grossWagesCents |
| V5-F10 | deadhead distinct rate | loaded/deadhead components at distinct rates, summed exact |
| V5-F11 | effective-dated rate split | per-segment allocation by effective date, no blending |
| V5-F12 | effective-dated model transition | per-segment model-correct computation, no cross-model blending |

(Exact key enumeration for F03-F06/F08/F10-F12 lives in the fixture JSON itself — the fixture is the machine-readable contract; this table is the human index. Adapters must read expected KEYS for shape discovery but never expected VALUES — see §1.2 distinction: keys are shape, values are oracle.)

## 3. Transmission-probe obligations

`runMutatedInputProbe` witnesses input transmission per numeric input path. Adapter implementers must ensure output-relevance is real: every numeric input that doctrine makes output-relevant must actually affect outputs through the product path. The probe suite will mutate (non-exhaustive): percentageBasisPoints, linehaulCents, deduction amounts, cpmCents, loadedMiles, deadheadMiles, intercompanyRevenueCents, rate-segment values. Output-unchanged on a doctrine-relevant path is Horn-A/B divergence evidence requiring adjudication — never silent.

## 4. Prohibition list

- Never read confidential oracle content into repository-resident code or tests
- Never adjust adapter output to match expectations (oracle-matching inversion)
- Never swallow product errors into default/zero outputs — adapter errors propagate as `adapter-error` honestly
- Never round outside the product engine — rounding belongs inside the engine governed by doctrine (rounding-mode doctrine currently UNSPECIFIED: non-exact-division probes blocked, unmeasured surface, claims prohibited)

## 5. Verification path once adapters land

1. Pin fixture bytes + spec bytes + product commit — all hashes in execution record header
2. QA executor runs adapter against 12 cases → execution record with provenance class
3. Gino independent oracle recomputes from spec text only — blind-derivation ordering
4. Field-level cent-exact comparison + both negative probes mandatory
5. Divergence attribution Horn-A (arrangement) / Horn-B (product), never waived
