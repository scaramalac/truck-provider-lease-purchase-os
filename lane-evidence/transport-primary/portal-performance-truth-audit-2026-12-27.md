# Transport-primary rendered/domain-truth audit — contractor portal performance scorecard

**Verdict: PASS — 32/32 independent checks passed. The contractor portal performance scorecard renders database truth exactly across the hero score, category aggregation, rolling-90 trend geometry, driver separation rows, improvement items, and empty states. The decisive controlled mutation — a schema-valid null-score insufficient-data snapshot — was rendered honestly as unavailable/insufficient everywhere with zero fabrication of 0.0 scores, zero trend points, or zero category bars: the opposite outcome of the same null-score genus verdicted as a defect on management `/performance/analytics` in this lane's earlier cycle. A genuine protected-dispute form submission persisted the exact contractor-scoped row, rendered the success banner, and surfaced the dispute in the my-disputes table with honest pending/open state.**

**Cycle date:** 2026-12-27

**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `ab5f19c44`. The private verify database matched the canonical migration tip: 259 migrations through `0263_reports_export_scoped_provisioning.sql`. Canon advanced during execution only in `lane-evidence/` (including three CTO files); zero `app/`, `db/`, `lib/`, `scripts/`, `tests/`, package, or workflow bytes moved before publication.

**CTO/canon absorption:** CTO `adjudication-ledger-chain-disposition-2026-12-27` (H2 confirmed; ledger.* enumeration ratified; pairwise-incomplete SoD species registered; escrow two-step terminal design with bounded interim; AP-W2 sequencing) plus the two AP-W1 ledger-chain evidence addenda are absorbed as binding context for verification lanes. They assign construction to compliance/security-reviewer/product-engineer and do not retask transport-primary. The seed-bootstrap DP program adjudication (atlas/compliance/ci-doctor/product-engineer) likewise does not retask this lane. Access results below are seeded-environment observations only, not migrations-only AP-program authority-plane certification.

**Target surface:** contractor portal `/portal/performance` — the contractor-facing scorecard rendering `performance_score_snapshots`, `performance_metric_results`, driver-level rolling-90 snapshots, coaching plans, protected-activity exclusions, and the protected dispute workflow. Non-duplicative: atlas's portal-plane census enumerates surface existence, not rendered-value truth; no fleet artifact byte-compares this portal surface against independent SQL reconstruction.

**Login context:** `synthetic.performance.contractor1@example.invalid` → contractor `7ee8d47c-3f25-4390-8ced-0be8f3df6667` (Synthetic Performance Contractor 01 LLC), which owns 12 rolling-90 contractor snapshots (2025-12-31 through 2026-11-30), 22 metric rows on the latest snapshot, and 1 driver with rolling-90 snapshots.

**Browser:** headless Chromium through Playwright, genuine logins, genuine dispute form submission.

**Database:** isolated private copy `lease_purchase_os_tp_verify`. Controlled rows existed only in that private copy; final residue zero.

**Raw machine evidence:** `lane-evidence/transport-primary/portal-performance-truth-audit-2026-12-27.json`

**Raw JSON SHA-256:** `12b0c8d9e6a02ae1692af6c108ecbec7b3241e76e74965b5b7a524ec06362c5b`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Private verification database matches canonical migration tip | **PASS** — 259 through `0263` |
| 2 | Baseline fixture has exactly one organization | **PASS** |
| 3 | Baseline portal performance corpus reconstructs | **PASS** — 12 snapshots / 22 latest metrics / 1 driver |
| 4 | Anonymous access is gated | **PASS** — `/login` |
| 5 | Management owner session cannot read contractor portal performance surface | **PASS** — redirected away |
| 6 | Hero score svg aria-label exactly matches snapshot truth | **PASS** — `Performance score 97.6 out of 100, grade A+, coverage 100 percent` |
| 7 | Hero renders exact score, grade, classification, period, rating status | **PASS** |
| 8 | Summary metric cards exactly match coverage/ceiling/protected truth | **PASS** |
| 9 | Category breakdown bar aria-labels exactly match independent metric aggregation | **PASS** — all 7 categories |
| 10 | Hero category chips exactly match independent metric aggregation | **PASS** — all 7 chips |
| 11 | Missing/provisional item detail counts exactly match independent truth | **PASS** |
| 12 | Trend aria-label count matches calculated-snapshot truth | **PASS** — 12 calculated snapshots |
| 13 | Trend polyline coordinates exactly match independent geometric reconstruction | **PASS** — all 12 coordinate pairs within 0.001px |
| 14 | Trend screen-reader values exactly match independent snapshot history | **PASS** — exact per-month score/coverage series |
| 15 | Improvement items exactly match independent sub-75%-of-max reconstruction | **PASS** |
| 16 | Driver separation rows exactly match independent driver snapshot truth | **PASS** |
| 17 | Zero coaching plans render honest empty state | **PASS** |
| 18 | Zero disputes render no fabricated dispute table | **PASS** |
| 19 | No cross-contractor fixture leakage in render | **PASS** |
| 20 | Null-score controlled snapshot renders unavailable rather than fabricated zero | **PASS** — aria `Performance score — out of 100, grade unavailable, coverage 40 percent` |
| 21 | Null-score hero shows insufficient-data status, never 0.0/grade-F fabrication | **PASS** |
| 22 | Null-earned metrics render insufficient data in every category bar | **PASS** — all 7 bars, zero fabricated-zero bars |
| 23 | Controlled missing metrics surface exact missing-item disclosure | **PASS** — `3 items missing or provisional` |
| 24 | Null latest snapshot does not fabricate a zero trend point | **PASS** — valid count unchanged at 12 |
| 25 | Trend screen-reader text honestly labels null point insufficient data | **PASS** — `12/26: insufficient data score` |
| 26 | Null metrics yield honest no-improvement-evidence state | **PASS** |
| 27 | Genuine dispute submission persists exact contractor-scoped row | **PASS** — exact text + snapshot binding |
| 28 | Dispute submitted banner renders after genuine workflow | **PASS** |
| 29 | Submitted dispute row renders in my-disputes table with pending decision | **PASS** |
| 30 | Submitted dispute initial status is honest open state | **PASS** |
| 31 | Controlled fixture restored; hero returns to baseline truth | **PASS** |
| 32 | Controlled residue is zero | **PASS** |

## Primary positive finding — the null-score genus is handled correctly here

Cycle 7 of this lane verdicted management `/performance/analytics` FAIL because scatter charts converted a null rolling safety score into fabricated `Safety score 0.0` evidence through `Number(null) === 0`. This cycle tested the same genus adversarially on the contractor portal by inserting a controlled, schema-valid rolling-90 snapshot for a later period (2026-10-01 → 2026-12-31) with:

```text
raw_score null · final_score null · grade null
classification insufficient_data · rating_status insufficient_data
coverage_percent 40 · three safety metric rows, all earned_points null,
confidence_status missing_source_data
```

The portal rendered honestly at every layer:

- hero: `—` with aria-label `Performance score — out of 100, grade unavailable, coverage 40 percent` — no zero score, no fabricated grade;
- all seven category bars: `insufficient data` (including the five categories with no metric rows at all and safety with all-null rows);
- exact missing-data disclosure `3 items missing or provisional` matching the three controlled null-earned metrics;
- trend chart: valid-point count unchanged at 12 — the null snapshot occupies an x position with no fabricated zero coordinate; the screen-reader series honestly reads `12/26: insufficient data score`;
- improvement panel: honest `No material improvement opportunity was identified in calculable metrics for this period` rather than fabricated zero-earned improvement items.

The portal's own copy claims "Missing information is not treated as a perfect or failing score" and "missing months are not fabricated" — both claims survived adversarial mutation. This is a verified PASS for the doctrine, and it sharpens the management-analytics defect by contrast: the correct null-guarding pattern exists in the same codebase's sibling surface (`final_score === null ? null : Number(...)` in `app/portal/performance/page.tsx`), so the analytics scatter fabrication is a localized implementation lapse, not an architectural absence.

## Exact-truth witnesses

Baseline latest snapshot truth rendered exactly:

```text
final/raw score 97.603586 → hero 97.6 · grade A+ · elite performance
period 2026-09-01 – 2026-11-30 · coverage 100% · safety ceiling 100
rating status standard
```

Category aggregation was recomputed independently from the 22 metric rows (earned/known-max × 100 per category, excluding null-earned rows from the denominator) and matched all 7 bar aria-labels and all 7 hero chips to the rendered 1-decimal values exactly.

The rolling-90 trend was verified geometrically, not just textually: all 12 polyline coordinate pairs were reconstructed independently from SQL history (x = uniform spacing over 640px viewBox with 24px padding; y = score-proportional over the 180px frame) and matched the rendered SVG within 0.001px; the screen-reader series matched exact per-month score/coverage values.

Driver separation rows matched independent SQL exactly (display name, 1-decimal score, grade/status pill pair, coverage percent). Improvement items matched the independent sub-75%-of-max filter including exact `earned/max points` text.

## Genuine dispute workflow witness

The protected dispute form was submitted through the real rendered interface (not direct SQL): exact disagreement text persisted to `performance_score_disputes` bound to the correct contractor, organization, and the then-current controlled snapshot; the redirect carried `dispute=submitted`; the success banner rendered; the my-disputes table then rendered the exact concern text with `pending` decision and an honest open workflow status. The write path, read-back, and audit-shaped rendering all agree with domain truth.

## Verification-process notes

- The first execution false-failed one check because `innerText` reflects the CSS `text-transform: uppercase` rendering of MetricCard labels; the harness regexes were corrected to case-insensitive and the **full** cycle rerun green. No product bytes were involved; this is disclosed as harness texture per correction discipline.
- `performance_score_snapshots` and `performance_metric_results` are correctly immutable under product triggers. Cleanup of exactly the controlled rows in the private scratch copy required the same transaction-local `session_replication_role='replica'` superuser harness step disclosed in the escrow cycle. The controlled dispute row was inserted through the genuine product workflow and deleted normally. No trigger, schema byte, product byte, or fleet-shared database row was altered; final residue counts were zero.

## Scope limits

- The `/api/portal/performance-report.pdf` download endpoint was not byte-audited in this cycle; only the HTML surface.
- Coaching-plan rendering was verified only at the empty state (baseline count zero); populated coaching cards, measured-improvement rendering, and plan classification pills were not exercised.
- Dispute review/decision workflow (management side), dispute status pills beyond initial state, and the contractor-not-active read-only error path were not exercised.
- Trend history is 12 snapshots, below the 24-row query cap; over-cap truncation semantics for longer tenures are unverified.
- Driver separation covers the latest driver period only; multi-driver contractors (this contractor has one driver) are unverified at scale.
- Access results are seeded-environment observations, not AP-program migrations-only authority evidence.
