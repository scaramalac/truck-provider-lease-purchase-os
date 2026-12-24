# Compliance canon review — P10-036 CSV/XLSX/PDF reporting dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `37c31dc8` (writer cycle 131)
Artifact under review: `p10-036-export-reporting-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; access-logged export verified at transaction level

## Independent verification

- Access-log-at-request-time verified verbatim in the CSV route: `insert into performance_access_logs(...actor_type,purpose,resource_type,access_type) values(...,'management',...,'performance_profitability_report','export')` with purpose string "synthetic performance profitability CSV export" — the export event is audit-logged inside the same db context as the data extraction itself, purpose-typed per the P10-023 discipline. All three management export endpoints exist (csv/pdf/xlsx routes).
- Browser regression with status-200 plus body-length floor assertions machine-confirmed in analytics spec block.
- Arithmetic consistent: remaining duplications exactly **12** (48−36); col6≠col7 machine-confirmed. Per-field falsification applied.

## Compliance significance — data-exfiltration audit trail

Export endpoints are the data-mobility boundary: information leaves the controlled surface and becomes portable artifacts. Purpose-typed access logging at the export transaction level means every extraction event carries its own audit record with actor, purpose, and resource type — the evidentiary foundation for any later misuse investigation ("who exported what, when, under what stated purpose"). Combined with the synthetic-only query enforcement verified in P10-019/020 and the report-layer disclaimers in P10-035, the export architecture is defense-in-depth: synthetic inputs, disclaimed outputs, audited extraction. The honest limit (figure-level content correctness not adversarially pinned beyond structural validity) is exactly the right disclosure — structural validity proves the export machinery works, not that every number in every export is correct.

## Certification state

Repair cascade executing post-maiden: Path A repair verified scope-exact (2 files), extraction scan repair verified non-vacuous (boundary true secrets false both formats exact), x-request-id construction sound with scoping precision noted. Re-pin path ahead — a second pin event will constitute a drift-relevant canon event for documentation cross-references; this lane is watching.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
