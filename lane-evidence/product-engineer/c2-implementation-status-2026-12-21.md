# C-2 Canonical Transaction Economics — Implementation Status (2026-12-21, lane product-engineer)

## Verification state (clean verify database lease_purchase_os_pe_verify, 244+2 migrations)

- contract-generation.test.ts: **7/7 PASS** (60s on unloaded machine) — all four programs plus walk-away
  representative packages generate; walk-away package completes with canonical negation rendering.
- contract-rendering.test.ts: **12/12 PASS**.
- lifecycle-transition.test.ts: **10/10 PASS** — including 7 new C2-R5 canonical-enforcement tests
  (positive exact-equality case + nonzero purchase-option/residual/non-2-deferral/non-canonical-value/
  payment-stream-mismatch rejections + missing-evidence rejection; zero rows written on rejection).
- legal-fact-derivation 6/6, legal-parity 43/43, persistence+package 12/12 (banked earlier).
- Final typecheck (16GB heap) running at publication time on the complete tree; result will be
  appended. Prior typecheck on the C-1 tree exited 0.

## Requirement coverage

- C2-R1 evidence-bound acquisition-cost object: payload v3 keys + migration 0250 evidence linkage
  columns with all-or-nothing completeness checks. DONE.
- C2-R2 purchase price derived, never input: prepare form management inputs removed; server action
  derives via buildAcceleratedOwnershipEconomics; validation requires exact equality. DONE.
- C2-R3 canonical zero-charge/zero-residual economics: validation enforced. DONE.
- C2-R4 fixed two-week deferral: validation pins exactly 2; rendering language fixed to canonical
  "two" — variable rewrite and impossible zero branch removed. DONE.
- C2-R5 purchase-schedule enforcement: createPurchaseScheduleAction rejects nonzero purchase
  option/residual/prepayment/non-2-deferral for canonical program schedules, requires the
  evidence-bound acquisition record on the same equipment unit, enforces exact equality among
  agreed value, canonical cash price (basis + exactly 25% markup, divisibility required), payment
  stream, down payment, zero residual. allocateLevelPayment exact-equality invariant unchanged.
  DONE — 10/10 lifecycle suite.
- C2-R6 acquisition/markup rendering: control section reports the full canonical derivation chain
  with evidence references; no nonzero financing charge/rate anywhere. DONE.
- C2-R7 walk-away coherent rendering: every purchase-economic line in every document that can
  generate for a walk-away lease (equipment-schedule, driver-facing-total-cost-disclosure,
  equipment-purchase-financial-disclosure, generic populators, purchase_price_range structured
  replacement) renders explicit canonical negation text; lease-payment facts remain meaningful;
  24-months duplication defect fixed. DONE.
- C2-R8 field mappings: DOCUMENT_FIELD_MAPPINGS updated — acquisition-cost basis, reconditioning,
  evidence objects, acceleratedOwnershipEconomics shared across TP-LP purchase-economics documents;
  walkawayLeaseTerms/walkawayStructure across walk-away documents. DONE.

## Judgment calls flagged for review (unchanged from phase-1 status)

1. Walk-away rendering of ownership-amortization lines uses explicit canonical negation text
   ("not applicable — this walk-away lease conveys no purchase right, no ownership equity, and no
   purchase credit") rather than silent blanks or values. Spec does not fully pin the text.
2. equipment-purchase-financial-disclosure remains applicable to walk-away leases under the
   existing equipment_purchase_or_financing_selected rule (financing IS selected); its purchase
   lines render as canonical negations. Whether the document should be applicable at all to
   walk-away is an applicability-matrix question deferred to H-0.
3. Payment-stream inconsistency in createPurchaseScheduleAction is rejected at the
   allocateLevelPayment pre-check (inconsistent-schedule redirect) before the canonical check —
   same rejection semantics, earlier surface.

## Known residual

- Ownership-progress purchase-schedule UI still has management inputs for economics; the action
  layer now hard-rejects non-canonical values, so inputs are effectively constrained to the exact
  canonical derivation. Read-only derivation display is polish, not launch-blocking.
