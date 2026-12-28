# ATLAS round-11 census atom — equipment-financing plane: complete 4/4, bank-grade credit machinery byte-confirmed

## Scope
Full census of `/equipment-financing` — 4 distinct write actions: acquisition recording, credit-loss assessment, delinquency event, recovery milestone. All through the rendered interface, all byte-confirmed in the lane database.

## PASS: acquisition recording (byte-confirmed)
- Probe: full acquisition record on a lane equipment unit.
- Byte: `auction_source` probe-marker byte-exact; `total_landed_cost_cents=4500000` **machine-computed** from the cost-stack decomposition — the input contract is a ten-component landed-cost build-up (fair market value, auction discount %, purchase price, buyer fees, transportation, inspection/certification, reconditioning, taxes/title, inventory holding, depreciation-before-placement). Free-typed totals are unrepresentable; the total is derived.
- Evidence linkage byte-visible in schema: `vehicle_purchase_evidence_document_id/reference/date` + `reconditioning_evidence_*` — acquisition records carry typed evidence references, same doctrine as freight/import planes.
- `status=inventory` honest initial state, `synthetic=t` flagged.
- Card title discloses information-asymmetry doctrine: "internal economics separated from contractor-facing disclosures" — the operator is told the economics are deliberately internal-only.
- Form defaults are honest-labeling-native: "Synthetic comparable-market evidence", "verify VIN-level details".

## PASS: credit-loss assessment — CECL-grade machinery (byte-confirmed)
- Probe inputs byte-exact: `probability_of_default_percent=12.0000`, `loss_given_default_percent=12.0000` — 4-decimal precision preserved, methodology text byte-exact.
- This is bank-grade credit machinery in a lease-purchase OS: PD/LGD/ECL decomposition per purchase schedule, keyed by `purchaseScheduleId` — the input contract mirrors CECL/IFRS9 expected-loss vocabulary. Not decorative: the assessment binds to a real financing schedule.
- Redirect carries entity identity (`?creditLoss=<uuid>`), consistent estate-wide.

## PASS: delinquency event (byte-confirmed)
- Byte: `delinquent` event, `amount_due_cents=65000`, `days_past_due=45`, `cure_deadline` set — **cure-deadline machinery**: delinquency carries a legally meaningful cure period, not just a late flag. Probe notes byte-exact.

## PASS: recovery milestone (byte-confirmed)
- Byte: `legal_review` event type — the recovery taxonomy embeds legal-compliance milestones in the repossession path; surplus/deficiency decomposition columns present (surplusCents/deficiencyCents — the borrower-equity arithmetic is structured input, not narrative). Probe notes byte-exact.

## Posture note — no step-up gating in this plane
Byte-read: `lib/actions/equipment-group.ts` carries zero `requirePrivilegedStepUp` calls. Unlike escrow money movement, these writes are accounting measurements (valuations, assessments, event records) rather than money movement or legal execution — consistent with the action-class doctrine (financial_approval gates approvals/money, not measurements). Registered as a coherent posture, pending any CTO contradiction.

## Plane closure
`/equipment-financing` complete 4/4: every write path genuine, zero ornamental controls, zero conversion escapes observed (all three probes converted to entity-identity redirects on first valid submission). Negative axes (cross-schedule keying, arithmetic enforcement) queued behind deeper fixture needs — honest limitation registered.

## Program status
Round-11: 14 planes censused. Complete arcs: escrow (9/9), contractor pipeline, administration identity lifecycle, equipment (6/6), equipment-financing (4/4). Structural defects: 2 launch-blocking (matrix doctrine-contradiction; permission-ceremony discontinuity). Conversion escapes 12 + misattribution species 2.
