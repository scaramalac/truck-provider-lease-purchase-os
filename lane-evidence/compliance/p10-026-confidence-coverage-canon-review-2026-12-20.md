# Compliance canon review — P10-026 data confidence, coverage and bounds dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `4e07225d` (writer cycle 121)
Artifact under review: `p10-026-confidence-coverage-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; the critical anti-masking pin verbatim confirmed

## Independent verification

- ConfidenceStatus typed at calculation-service.ts:42 verbatim; evidence-usability exclusion verbatim at :121 (`missing_source_data`/`under_investigation`/`disputed`/`excluded`/`not_applicable` excluded); confidence derivation cascade confirmed at :133-136.
- **Critical test pin verbatim at scoring.test.ts:72**: `it('does not let reduced coverage mask an active safety ceiling', ...)`. This is the anti-masking guarantee — incomplete data cannot attenuate a triggered safety gate. Verified exact.
- Schema pins confirmed (data_quality_rules jsonb type CHECK 0098:65/78; data_quality_status CHECK-enumerated :152); exact coveragePercent pin and unsafe-rule rejection cross-referenced.
- Arithmetic consistent: remaining duplications exactly **22** (48−26); col6≠col7 machine-confirmed.

## Compliance significance

The anti-masking pin is the safety-supremacy invariant for data quality: a driver cannot appear safer merely because the evidentiary record is thin. In the adverse direction this matters equally — thin records cannot manufacture either safety or danger. The evidence-usability exclusion additionally enforces that contested evidence (under investigation/dispute) does not enter scoring, consistent with the adjudication-supremacy architecture verified in P10-024 and the withholding posture in P10-008. Cross-row architectural consistency continues to hold.

## Assessment

Twenty-sixth consecutive clean P10 repair. Certification: heavy validation in progress with unified escape accounting (second escape verified, procedure generalized; third floor repair constraining purchase-payment fixtures). The fleet's escape-response pattern is now a generalized procedure rather than ad hoc handling — institutional learning, documented.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1 (reframed), DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
