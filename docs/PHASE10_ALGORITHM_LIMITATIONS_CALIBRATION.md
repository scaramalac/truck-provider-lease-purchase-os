# Phase 10 algorithm limitations and calibration report

Status: synthetic-development analysis only. This is not a validated safety prediction model, legal compliance determination, insurance underwriting model or production-approved decision system.

## Deterministic scoring design

The implemented model is a configurable weighted 0–100 score using seven categories: safety 35, compliance 15, reliability 15, equipment 10, revenue/productivity 15, financial 5 and conduct 5. Metric allocations are versioned policy data. Scores use exposure denominators and evidence-confidence states rather than raw event counts alone. Missing evidence can make a metric provisional or insufficient; it is never automatically converted into either zero violations or perfect performance.

## Safety ceilings

Verified serious attributable safety evidence caps the final score at 79, major preventable safety evidence at 59, and critical verified misconduct at 39. Revenue, productivity, financial or conduct performance cannot offset these ceilings. The composite score cannot by itself trigger termination, repossession, compensation withholding or other adverse action.

## Known limitations

- Synthetic fixture correlations are small-sample associations and cannot prove causation.
- Category and metric weights are management policy choices, not statistically validated safety coefficients.
- Telematics harsh-event thresholds differ by provider and road/context conditions.
- Speed-limit data can be inaccurate, missing, stale or mismapped.
- Inspection outcomes may reflect enforcement variation, inspection selection bias and incomplete adjudication.
- Preventability and responsible-party classifications require human judgment and may change after evidence review.
- Exposure denominators can be incomplete because of outages, non-driving status, multi-driver allocation or unavailable mileage/hours.
- Revenue/productivity metrics can be affected by market conditions, freight availability, dispatch decisions, equipment assignment, weather and customer behavior.
- Financial metrics can be distorted by deferrals, disputes, accounting corrections, carrier errors and timing.
- Multi-driver businesses require subject-level separation; aggregating driver behavior to the business can obscure individual responsibility.
- Historical snapshots are immutable and do not automatically reflect later dispute or source corrections; corrections require governed recalculation/reversal-style evidence rather than silent edits.

## Calibration required before any real operational use

1. Use at least 12 months of lawfully obtained, representative production data only after authorization.
2. Compare outcomes across driver type, fleet segment, equipment type, lane, exposure and contracting model.
3. Measure calibration by outcome type rather than optimizing one fleet-wide average.
4. Test adverse-impact/fairness, false-positive, false-negative and missing-data distributions.
5. Validate safety gates with counsel, safety leadership and human-factors review.
6. Backtest policy changes on immutable historical snapshots before approval.
7. Publish exact reason codes, data coverage and confidence bounds to affected users.
8. Revalidate after provider changes, regulatory methodology updates, business-model changes or material drift.
9. Obtain legal/privacy review for monitoring, biometric/video/telematics, PSP/MVR, DPPA/FCRA, state law and anti-coercion constraints.
10. Require independent human review before any consequential action; automation must remain advisory.

## Regression calibration examples currently enforced

- Example A category scores 95/100/90/95/92/100/100 produce composite 95.05 and A+.
- Example B raw composite 77.75 becomes final 59 when a major preventable safety ceiling applies.
- Planned home time and protected unsafe-load refusal scenarios are excluded from penalty logic.
- Duplicate speeding evidence collapses to one canonical incident rather than triple penalties.
- Telematics outage creates provisional/missing-data treatment rather than violations or clean performance.
- Preexisting/normal-wear equipment defects are excluded from contractor penalty logic.

## Production status

No production calibration has occurred. No real driver/contractor data has been imported. No external human safety, legal, privacy, insurance or statistical validation is claimed. Production activation remains blocked.
