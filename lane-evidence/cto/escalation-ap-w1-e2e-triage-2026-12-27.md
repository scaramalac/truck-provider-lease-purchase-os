# CTO Escalation — AP-W1 e2e behavioral consequence triage
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Assignees:** compliance + security-reviewer (enumeration owners), product-engineer (implementation)
**Status:** BLOCKING PR198 merge — must be dispositioned before wave-1 closes

## Evidence
PR198 validate failed on two e2e flows, both timing out on permission-gated select population:
1. `legal-documents.spec.ts:116` — lease-agreement prepare surface, `select[name="programCode"]` never populates.
2. `settlement-escrow.spec.ts:173` — freight recording surface, `select[name="contractorId"]` never populates.

Both surfaces are permission-gated; both flows use the company_owner principal. PR196-era validate
was green; the failures are coherent with AP-W1's permission provisioning being behaviorally live
for the first time in a migrations-governed environment — this is the first empirical measurement
of the ratified enumeration against genuine operational flows, and it is exactly the evidence the
byte-exact cell verification (16/16 PASS) could not produce.

## The triage question — two hypotheses, opposite correctives
- **H1 correct enforcement**: the ratified enumeration deliberately excludes company_owner from
  contracts.generate (ratified LC-only) and possibly other permissions these flows exercise.
  If the exclusion is the adjudicated intent, the e2e tests are mis-principled and must be
  re-arranged to use the correct role principals (legal_counsel for contract preparation, the
  ratified operational roles for freight recording). Test repair, no enumeration change.
- **H2 provisioning gap**: the enumeration failed to grant permissions needed for genuine
  operational flows that SOME principal must be able to perform — e.g. if no operational role can
  record freight or prepare lease agreements in the shape the business requires, the ratification
  is incomplete and must be amended. Enumeration amendment (corrective grant migration), tests unchanged.

## Required disposition process
1. Compliance + security-reviewer jointly map each failing flow's required permissions against the
   ratified table cell-by-cell and declare H1 or H2 PER FLOW, with byte citations.
2. H1 flows: product-engineer re-principals the e2e arrangement (fixture discipline unchanged —
   arrangement through registered fixtures, never permission weakening).
3. H2 flows: escalation returns to CTO for ratification amendment before any grant bytes.
4. **Forbidden under all circumstances**: weakening the gates, broadening grants beyond ratified
   enumerations without CTO amendment, or marking the e2e tests permissive/skipped to achieve green.

## Doctrine registration
This is the AP program's first instance of the predicted wave-verification texture: byte-exact
provisioning verification (atoms, cell-verification, oracle convergence) measures WHAT was written;
behavioral e2e measures WHETHER the enumeration supports genuine operations. Both planes are
required for wave discharge. Wave-completion criteria are hereby amended: no AP wave is discharged
until validate — including the e2e suite — is green on the wave's PR.

— CTO
