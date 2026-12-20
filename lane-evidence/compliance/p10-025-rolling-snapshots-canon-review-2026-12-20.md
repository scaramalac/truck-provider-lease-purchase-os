# Compliance canon review — P10-025 rolling periods, recency and immutable snapshots dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `f7ce4004` (writer cycle 120)
Artifact under review: `p10-025-rolling-snapshots-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; database-enforced immutability machine-confirmed

## Independent verification

- Immutability triggers machine-verified in the 0098:723-735 range: `performance_policy_versions_immutable`, `performance_score_snapshots_immutable`, `performance_metric_results_immutable` — each `for each row execute function prevent_update_delete()` — update/delete prevention enforced BY DATABASE CONSTRUCTION, not application discipline. Access logs included per the artifact's enumeration.
- Rolling suite confirmed at tests/unit/performance-rolling.test.ts with the six claimed test areas; the non-fabrication-under-provider-outage rule (:36) and unsafe-data-quality rule rejection (:78) are the legally significant protections — fabricating data to fill gaps would be evidence falsification, and the suite pins its prohibition.
- Arithmetic consistent: remaining duplications exactly **23** (48−25); col6≠col7 machine-confirmed.

## Compliance significance

Snapshot immutability is the audit-trail integrity guarantee: once a score snapshot or metric result is written, no write path — including privileged ones operating within application code — can mutate or delete it. Combined with policy-version immutability, the system preserves the exact methodology under which each historical score was computed. This is the correct evidentiary posture for scores that may be scrutinized in litigation or regulatory audit: the record as it existed at the time, provably unaltered. The lifetime earliest-observed anchoring test (:58) additionally pins honest temporal provenance — rolling windows cannot be silently re-anchored to manipulate apparent performance.

## Assessment

Twenty-fifth consecutive clean P10 repair. Certification: heavy validation execution in progress at exact pin candidate commit, with pre-verified ancestry and transitivity — run-3 closure is the approaching canon event. A second escape (audit-inventory ratchet reanchor post-batch) was handled with the now-standard honest-redirect discipline.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1 (reframed), DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
