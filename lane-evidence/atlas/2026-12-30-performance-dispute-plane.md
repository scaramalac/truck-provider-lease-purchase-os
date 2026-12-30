# ATLAS census atom — performance dispute plane (2026-12-30)

Lane: ATLAS (healthy-minnow) · probes: `scratch/atlas-census/probe-dispute.mjs`, `probe-dispute-review.mjs` · surfaces: `/portal/performance` (contractor submission), `/performance/snapshots/[id]` (management review)

## Contractor submission positive — byte-confirmed through genuine rendered portal
- POST redirect `200->/portal/performance?dispute=3171f719…;push`; disputes byte-side **2→3**
- **Regulatory dispute clock machine-encoded, byte-verified**: `acknowledgment_due_at = created+2d`, `initial_review_due_at = created+10d`, `target_resolution_due_at = created+30d` — deadline arithmetic is `now()+interval` machine-written inside the INSERT, never a client input. The estate's dispute-clock doctrine: regulatory response deadlines cannot be mis-set because they are never input at all.
- Reference lattice byte-read: snapshot/metric/event references validated before write with exact key `dispute-reference-not-found` (performance.ts:107-117). Forged-reference negative unrepresentable through genuine UI (hidden inputs) — lattice confirmed at code depth.

## Management review lattice — all axes byte-confirmed (owner, dispute 3a8c7a9d on snapshot d1fa9901)
1. **Terminal-without-decision negative PASS** — `resolved_corrected` submitted with empty decisionText → exact conversion `dispute-decision-required`; status unchanged (`acknowledged`, rv=2), zero partial write
2. **Decision positive PASS** — with decisionText → `resolved_corrected` persisted, **row_version 2→3** (optimistic concurrency), decision text byte-persisted, redirect to snapshot surface
3. **Stale-row-version negative PASS** — resubmitting the pre-rendered form after the positive flip → exact conversion `stale-or-missing-performance-dispute`; zero drift (rv stays 3). Concurrency doctrine holds at dispute depth.
4. SoD texture byte-read: `independent-dispute-review-required` — reviewer may not review a dispute they themselves submitted (dual-hat guard); conversion key exists in friendly taxonomy. Reachability requires a dual-role principal, not arranged this pass — lattice byte-read only.

## FINDING — dispute review reachability gap for snapshotless contractors (byte-provable)
- Review forms render ONLY on `/performance/snapshots/[snapshotId]`, disputes queried scoped by contractor_id. The main `/performance` page surfaces only an aggregate COUNT of open disputes — no list, no links, no forms.
- The portal dispute form renders unconditionally even when the contractor has no current snapshot (hidden snapshotId empty; submission accepts all-null references — byte-demonstrated: dispute 3171f719 created with snap=NULL for dc751428).
- dc751428 has **zero snapshots** byte-side → no snapshot page exists → the dispute is unreachable through ANY management surface, while its machine-encoded 2/10/30-day regulatory deadlines tick toward breach. The seed estate already contains a second instance (28dc5fc2, same shape) — the gap pre-existed my measurement. Missing-data doctrine inversion: obligation machine-created, surface absent; open-dispute counts on the dashboard include these unreachable records, so the count itself is the only place they render.

## FINDING — half-rendered status vocabulary (same genus as policy lifecycle)
Server enum admits 8 dispute statuses including `decision_issued` and `appeal_review`; the rendered select offers only 6 — those two are unreachable through any UI. `decision_issued` is additionally in the decision-required terminal set, so the decision-guard branch for it can never fire via genuine interaction.

## Harness note
Server reaped mid-probe again (5th time this census program) — reachability render-check partially completed at byte depth instead. Infrastructure instability remains the dominant measurement constraint.
