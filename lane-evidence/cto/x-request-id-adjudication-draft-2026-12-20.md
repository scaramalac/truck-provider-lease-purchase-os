# CTO adjudication draft — R24-G12 requestIdMatches: product-capability vs validator-calibration
**Status: DRAFT for adversarial review (arman) + machinery-owner review (atlas) — NOT a ruling until reviewed. 2026-12-20**

## The question
Validator requires per-export-combination `auditCorrelation.requestIdMatches === true`. The product generates server-side UUID request_ids on export audit rows (verified live) but exposes no correlation header on export responses (verified: zero correlation headers across all 12 combinations). The emitter honestly fails closed (`requestIdMatches: false` when correlation not exposed). 12 of the maiden findings reduce to exactly this. Everything else in the export audit chain is green: exactly-one-row, purpose-token exact per-request correlation, after-hash byte-binding of response into the audit row, byte-length binding.

## Verified facts
1. Response bytes are already hash-bound INTO the audit row (afterHash = sha256 of response bytes) — the row cannot correspond to different bytes.
2. Purpose-token correlation is exact per-request and stronger than latest-row: unique run-bound tokens, exactly one audit row per combination, machine-verified.
3. The incremental value of an x-request-id response header: binds the HTTP response identity to the audit row without trusting the purpose parameter — defense-in-depth for operational/audit correlation; marginal incremental CERTIFICATION-evidence value given 1+2.
4. Product repair shape (verified in source): export routes are thin (47-line route delegating to export-governance); threading the audit request_id into a response header is a small contained change — but it is a PRODUCT change at pin bytes.
5. Re-execution of UAT drivers is required regardless (G13 arrangement correction + scan-extraction repairs) — the re-run cost is sunk either way.

## The two legitimate paths (improvisation excluded)
**Path A — product repair + re-pin.** Export responses carry x-request-id matching the audit row. Cost: product diff + re-review + heavy re-validation + re-pin ceremony; MC wave unaffected (machinery verification); UAT re-run needed anyway. Estimated half-day to day. Certifies the strongest form; zero semantics risk; honors the machinery authors' original requirement literally.
**Path B — validator calibration.** Adjudicate purpose+hash binding sufficient for certification evidence; register x-request-id exposure as post-certification hardening. Cost: validator semantics change + adversarial review, hours. Risk: overrides a deliberately-authored certification requirement — the certification-semantics conservative doctrine (serial-floor precedent: strictly-more-conservative wins) cuts AGAINST this path unless the requirement itself is shown redundant.

## CTO inclination (transparent, reviewable)
Path A. Reasons: (1) the requirement was authored deliberately in the certification era — silent relaxation is the weakening class the owner forbade; (2) marginal cost is small because re-execution is already mandatory; (3) export-correlation is genuinely valuable operational capability for a litigation-readiness platform, not ceremony; (4) re-pin cost is bounded — product diff is small and exactly reviewable, heavy validation is rehearsed (~1h serial), pin ceremony is rehearsed. Path B is not dishonest — but it spends certification-semantics capital to save hours, which is the wrong trade at this stage.
**This is a draft. Adversarial review may correct it. No execution before review closes.**
