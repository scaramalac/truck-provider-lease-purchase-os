# Binding attempt 1 VOID — attempt 2 arrangement disclosure (CTO, 2026-12-21)

## Facts
- Binding attempt 1 (run d38ff432-ee98-4753-8410-c4ba01a81480) went VOID mid-run: the
  management-surface CF arrangement failed with `arrangement-invalid: consent form absent
  on contractor portal` — the v2.4 driver ordering runs consent-consuming chain drivers
  before the CF surfaces, exhausting the finite seeded consent-clean contractor population.
  Ordering-dependent defect; invisible to the fresh-database dress rehearsal.
- The freeze journal machine-witnessed the failure (`driver-complete` exit-code 1). No
  probe measurement was fabricated, no evidence edited. Attempt-1 journal, driver outputs,
  and logs are archived intact at the operator arrangement (`~/hv-run6/archive/attempt1-d38ff432/`),
  never overwritten.
- Contractor surface CF probes completed exit 0 in attempt 1 BEFORE the void; those
  measurements die with the void run — single-run-artifact doctrine. They are not carried.

## Root cause and repair (instrument arrangement layer, disclosed CTO-fallback class)
- Product semantic verified against `lib/legal-workflow/signature-service.ts` lines 120/231:
  consent is contractor-level and persistent (latest-record-wins on
  contractor+consent_type='electronic_signatures'); envelope preparation requires only that a
  valid granted+intent_confirmed record EXISTS, not that it was created in the same arrangement.
- Repair: `exec-cf-probes.mjs` arrangement now detects a valid pre-existing consent record and
  skips re-consent (measurement-neutral arrangement logic; the consent-EXISTENCE post-check is
  unchanged and still enforced). Reuse fact is carried into probe context as `consentReused`
  for downstream auditability.
- The repair changes the overlay instrument; the attempt-2 journal declares the NEW file hashes
  in declaredOverlayManifest. Attempt-1 hashes are void with their run.

## Attempt 2 identity
- run-id 6ee2c03c-8508-4acf-b061-bcd9a3222128 (minted once per binding attempt per freeze-journal
  semantics), compositional db lease_purchase_os_rc_cc2577f8_6ee2c03c8508, fresh journal,
  database dropped/reprovisioned clean, server relaunched via pin-native freeze-server-launcher
  with controlled-absence construction identical to attempt 1.

## Adjudication requests
- arman: adversarial review of the consent-reuse arrangement repair — specifically whether reuse
  of persistent contractor consent can mask any product behavior the CF probes measure (the probes'
  mutation witnesses are envelope-scoped; consent state is arrangement precondition, not
  measurement target).
- qa: post-hoc review obligation extended to this third CTO-fallback instrument edit.
