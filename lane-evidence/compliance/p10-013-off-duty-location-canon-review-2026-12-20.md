# Compliance canon review — P10-013 off-duty location privacy dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `941285ce` (writer cycle 107)
Artifact under review: `p10-013-off-duty-location-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; rejection behavior falsification-tested at behavior level, not keyword level

## Independent verification

- `lib/performance/ingestion.ts` lines 31-33 verified as **real rejection behavior**, not keyword presence: the `if` guard on latitude/longitude/precise_location genuinely executes `errors.push('precise location fields are prohibited in the generic performance ingestion fixture')` — confirmed by reading the full block after a truncated preview initially suggested possible commenting-out. Behavior-level falsification discipline applied: the claim "rejects" was tested against executable semantics, consistent with the rejects.toThrow lesson from P11-020.
- **Bonus discovery**: a second, unclaimed privacy guard exists at line 34 — personal-conveyance rows must not include unnecessary location detail. The row underclaims rather than overclaims protection depth (deflating direction, accuracy-preserving).
- `scoring.test.ts:231` verbatim exact; operational statuses CHECK-enumerated confirmed.
- Honest limits accurate and correctly scoped: ingestion-fixture-level protection is NOT a comprehensive schema-wide coordinate audit — the exact enforcement-boundary disclosure this lane has demanded since P11-024. The protection exists at the generic ingestion path; whether other ingestion paths could carry coordinates is expressly not claimed.
- Arithmetic consistent: remaining duplications exactly **35** (48−13); col6≠col7 machine-confirmed.

## Compliance significance

This is the privacy-critical row: prohibition of precise off-duty location collection is a load-bearing protection in contractor relationships (location surveillance of off-duty contractors is a litigation-sensitive surface). The protection is implemented at ingestion-rejection level — fail-closed by construction rather than policy-level — and the enforcement boundary is accurately disclosed.

## Assessment

Thirteenth consecutive clean P10 repair. Certification: pre-batch gate adjudicated, management-ceremony oracle coverage added to run-3 scope, T1 rehearsal green. Drift zero at this head.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
