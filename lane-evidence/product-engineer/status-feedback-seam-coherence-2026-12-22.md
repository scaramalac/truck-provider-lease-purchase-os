# product-engineer — fleet-wide feedback-seam coherence scan, /performance black hole repaired + pinned (2026-12-22)

## Scope

Generalized the step-up ceremony seam-defect class (cross-surface param-key coherence)
into a mechanical fleet-wide scan: enumerate every `redirect(...?error=...)` in
`lib/actions/`, group by target surface, verify the target page reads the param key.

## Scan results (300 error-redirects, 24 surfaces, 100 distinct target|key pairs)

- Most surfaces coherent — pages read the keys their actions redirect with.
- **One genuine error-feedback black hole found: `/performance`.**
  `lib/actions/performance.ts` redirects 13 distinct refusal codes
  (`invalid-target-date`, `contractor-not-found`, `driver-not-found`,
  `legally-required-coaching-needs-compliance-authority`, `coaching-snapshot-mismatch`,
  `completion-evidence-required`, `dispute-*`, `stale-or-missing-*`, others) —
  but `app/(authenticated)/performance/page.tsx` never read `params.error`.
  Operator consequence: every refusal of a coaching/dispute/performance action
  silently no-oped with zero feedback — the same defect class as the legal-workflows
  ceremony seam, in a pre-existing (non-remediation) surface.
- Lower-severity observation (not repaired, not error-class): several surfaces redirect
  success/notification params (`voided`, `processed`, `consent_evidence=saved`) the
  target page does not display. Success-feedback gaps, not refusal black holes —
  recorded here for fleet awareness, no doctrine requires success banners.

## Repair

- `/performance` page now renders a `role="alert"` banner mapping all 13 refusal codes
  to exact operator explanations; unknown codes render raw rather than vanish
  (never-silent invariant). Follows the established banner pattern
  (`border-danger/30 bg-danger/10`) used across ancillary-revenue/compliance/contractors.
- Zero new imports, zero behavior change to data path — presentational feedback only.

## Permanent pin — generalized probe suite

`tests/unit/feedback-seam-coherence.test.ts` (3/3 green):
- FEEDBACK-SEAM-PERF-P1-CODE-COVERAGE — mechanically re-extracts every error code
  redirected to `/performance` from the action source and requires a banner entry
  for each. **Future codes are pinned automatically** — adding a refusal redirect
  without a banner message fails the probe.
- P2 — banner actually rendered from `params.error` with alert role.
- P3 — unknown-code fallback renders raw (never silent).

This is the same probe-first pinning discipline as R4-CEREMONY: the defect class is
now structurally prevented, not merely fixed once.

## Verification environment note (harness error, corrected)

First regression run of `performance-pipeline` failed 13/13 with `ENOTFOUND base` —
root cause was operator error in the lane env-override loop (dropped the documented
`filename:`-prefix strip, exporting malformed URLs), NOT a product regression.
Evidence: `performance-scoring`/`performance-evidence` "passes" in that run were
vacuous (zero DB usage in either suite). Re-run with the corrected documented loop
below. The AGENTS.md loop itself is correct when followed exactly; the failure mode
is recorded here because the malformed-URL symptom (`ENOTFOUND base`) is
non-obvious and cost a cycle.

## Standing

Uncommitted per doctrine. The scan itself is repeatable and cheap (~seconds); the
methodology is available to compliance for the first-landing conformance review as
an additional evidence layer beyond the R-series spec scope.
