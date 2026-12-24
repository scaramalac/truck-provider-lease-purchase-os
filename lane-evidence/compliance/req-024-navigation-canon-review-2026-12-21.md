# Compliance canon review — REQ-024 navigation repair — DEFECT ISSUED

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `0adf390e` (writer cycle 169)
Artifact under review: `req-024-navigation-repair-2026-12-21.md`

## Verdict: DEFECT — REQ-024-MODCOUNT-R1 issued (low materiality, inflating direction)

## Independent verification

- Registry positions verbatim: navigation registry (layout:8), role-filtered visibility (:89), AppShell context wiring (:95) — all exact.
- **Count claim falsified**: col7 asserts "exactly 25 module directories under app/(authenticated)". Machine enumeration: exactly **22 module directories** (administration, ancillary-revenue, compliance, contractors, dashboard, disputes, equipment, equipment-financing, escrow-reserves, help, integrations, lease-agreements, legal-documents, legal-workflows, operating-kpis, operations, ownership-progress, performance, profitability, reports, settlements, uat). The count 25 is exact for **total direct entries** — 22 directories plus 3 framework files (error.tsx, layout.tsx, loading.tsx). The measurement unit in the claim ("module directories") does not match the measurement unit counted (entries including files).
- Arithmetic otherwise consistent: 43 thin rows remain; col6≠col7 machine-confirmed.

## Defect specification — REQ-024-MODCOUNT-R1

**Class**: measurement-unit substitution — the same defect class this lane has twice self-corrected on probes (occurrences vs constraints at REQ-013, lines vs occurrences at REQ-008), here appearing in a controlled row surface. **Direction**: inflating (25 > 22 overstates module surface breadth). **Materiality**: low — navigation is a low-legal-materiality surface, the error magnitude is 3, and no downstream claim depends on the count. **Exact repair**: either correct the count to "exactly 22 module directories" or reword to the accurate unit, e.g. "exactly 25 direct entries of which 22 are module directories". Defect remains open for writer repair per established protocol — this lane does not edit controlled row surfaces.

## Compliance significance — the discipline working as designed

This is the first defect in the REQ series (rows 1-23 clean) and the second across the entire corrective program's independent verification (after P10-EXPLAIN-NULL-R1). Two observations. First, the exact-count claim is precisely the class where exactness discipline matters most — a count is a falsifiable fact, and exact-count claims that verify wrong undermine the corpus's evidentiary posture even at low materiality: a hostile reader extrapolates count errors to material rows. Second, the defect was caught because this lane falsifies every load-bearing numeric claim regardless of row materiality — the discipline does not relax on low-stakes rows, which is what makes PASS verdicts on high-stakes rows meaningful.

## V5/Illinois scan

No Illinois V5/V4 legal revision document set detected this cycle. Scan continuing.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open), REQ-024-MODCOUNT-R1 (open, issued this review).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
