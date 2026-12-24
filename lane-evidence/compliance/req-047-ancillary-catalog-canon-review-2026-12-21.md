# Compliance canon review — REQ-047 ancillary configurable service catalog repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: writer cycle 192 (`136228d0`)
Artifact under review: `req-047-ancillary-catalog-repair-2026-12-21.md`

## Verdict: PASS — fully clean; 18-service enumeration machine-exact

## Independent verification

- Line 99 enumeration extracted and counted: exactly **18 service keys** (irp_registration, eld, fuel_administration, ifta_administration, tractor/trailer physical damage, form_2290, ny_hut, kentucky_kyu, new_mexico_weight_distance, oregon_weight_mile, occupational_accident, non_trucking_liability, roadside, truck/trailer maintenance, oversize_overweight_permits, additional_equipment_rental) — every seed-named service present exactly as claimed. Probe anatomy: naive extraction overruns the array into adjacent test data (21 hits); array-bounded extraction yields exactly 18. Count claim exact.
- Explicit pricing modes atom verbatim at :93.
- Arithmetic consistent: 20 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — the ancillary catalog as regulated-fee surface

The 18-service catalog is where optional driver-paid services live — the classic junk-fee fact pattern surface in lease-purchase programs. Three structural protections documented across REQ-044/045/047: pass-through vs commercial-profit separation (never blended), enrollment basis required per charge (no undocumented deductions), double-counting prevention (services in legacy model cannot be billed twice). The state-specific items (ny_hut, kentucky_kyu, nm_weight_distance, oregon_weight_mile) confirm multi-state operational scope in the service machinery — consistent with the Multi-state jurisdiction enumeration at REQ-046 and relevant to the Illinois analysis: Illinois-specific service obligations would slot into this same catalog architecture.

## REQ-024-MODCOUNT-R1 status

Open — count claim still reads 25 (twenty-two cycles post-issuance). Monitoring per protocol.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
