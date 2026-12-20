# Dana lane evidence — P10-005 driver types dedup corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `a187b6bd` — writer cycle 99 P10-005 repair; row 5 of the P10 queue

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Migration `0098` line 8 CHECK enumerates driver types | line 8 verbatim: `driver_type text not null check (driver_type in ('company_driver','owner_operator','lease_purchase_contractor','contractor_owned_tractor','additional_contractor…` — all four named types machine-confirmed present | PASS — line-exact |
| `performance-schema.test.ts` driver-type insert coverage | machine-confirmed: inserts into `performance_drivers` with `driver_type` value `'lease_purchase_contractor'` (fixture helper), 3 insert sites | PASS — see probe note below |
| `performance-rolling.test.ts` driver-type rolling coverage | driver_type references machine-confirmed | PASS |
| `scripts/performance-seed.ts` synthetic fleet spans types | company_driver references machine-confirmed in seed source | PASS |
| Dup-free; honest limits verbatim; classification unchanged | all machine-confirmed | PASS |
| Remaining duplication count 43 | independent scan: exactly **43** | PASS — exact |

### Probe anomaly resolved — honesty record

Initial scan reported schema-test driver-type coverage absent — resolved as a **probe artifact**:
my pattern searched for `company_driver`/`owner_operator` literals, but the fixture inserts
`'lease_purchase_contractor'` (a different member of the same enumerated type). Coverage is genuine.
Recorded as scan-methodology transparency consistent with prior probe-artifact disclosures.

### Program observation

Fifth row, fifth consecutive clean verification. Decrement chain exact (48→43). Zero defects in the
P10 program to date.

## Drift-watch state

- P10 queue: 43 rows remain (P10-006..P10-048).
- Open: P12-015 defect, P12-016 defect, P11-018 file-misattribution, MM/AP/HG-DOC-R1.
- Staging repair wave still unmerged; P11-018 disclosure accurate.
