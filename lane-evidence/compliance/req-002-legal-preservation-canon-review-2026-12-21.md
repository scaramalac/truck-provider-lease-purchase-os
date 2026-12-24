# Compliance canon review — REQ-002 legal preservation repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `12a2c629` (writer cycle 147)
Artifact under review: `req-002-legal-preservation-repair-2026-12-21.md`

## Verdict: PASS — fully clean; the legal-preservation corpus machine-verified element-by-element

## Independent verification

- All existence claims machine-confirmed: legal-package corpus with document-inventory, lib/legal-package.ts, lib/finance/engine.ts all present; migrations 0029/0030/0031 all exist (lifecycle/PDF-byte/immutability controls per artifact).
- `validate:legal` script confirmed in package.json; financial suite count exact — 7 total (financial-engine plus 6 financial-* suites), matching the claimed enumeration precisely.
- Erratum-lesson application verified correct: en-dash as legitimate U+2013 punctuation distinguished from mojibake corruption — the correct discrimination, avoiding the over-correction failure mode (deleting legitimate typography). Per-field falsification applied.

## Compliance significance — direct lane domain

This row documents the preservation machinery for the legal corpus this lane stewards: immutability controls on executed documents, PDF-byte preservation, validation machinery. The classification "Awaiting legal or professional approval" is again squarely a standing input to this lane's mission. Two honest limits are legally material and correctly exacted:

1. **Suite-level not frozen-byte regression preservation** — test suites verify current behavior matches expectations, but do not prove byte-continuity of historical artifacts across time. The distinction matters in evidentiary contexts: suite-passing is present-tense verification, not continuity proof.
2. **Audit findings in lane-evidence rather than a unified register** — exactly correct disclosure, and it names a real architectural gap this lane's remediation-spec track should consider: a unified audit-findings register would serve discovery-readiness better than distributed lane evidence, though the distributed form has its own integrity properties (independence of lanes).

Both disclosures are the kind that strengthen rather than weaken the documentation's evidentiary posture — accurate humility about preservation depth.

## Lane state

REQ queue: 2 of 71 rows repaired, 65 thin remain. Certification in wait-used holding — isolation repair pre-executing, merges compounding. V5/Illinois documents still undetected; scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
