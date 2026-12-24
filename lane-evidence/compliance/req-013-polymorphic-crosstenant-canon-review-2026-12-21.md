# Compliance canon review — REQ-013 polymorphic cross-tenant constraints repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `d3101eb3` (writer cycle 158)
Artifact under review: `req-013-polymorphic-crosstenant-repair-2026-12-21.md`

## Verdict: PASS — fully clean; 397-count machine-exact at correct measurement unit

## Independent verification

- **Count claim machine-exact**: exactly **397 composite foreign-key constraints** across migrations where both column list and reference target carry organization_id — matching the writer's claim precisely. Verification anatomy: naive probes yield 415 (regex overmatch) or 563 (raw occurrences including non-constraint uses); the correct unit — foreign-key constraints with both sides org-scoped — reproduces 397 exactly. The writer measured at the semantically correct granularity.
- Example verbatim at 0001:197: `foreign key (contractor_id, organization_id) references contractors(id, organization_id)` — the composite-reference pattern confirmed in precisely the form claimed: cross-tenant reference impossible at write time because the FK validates the parent row's organization matches the child's.
- Arithmetic consistent: 54 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — cross-tenant referential integrity as database construction

This is the deepest tenant-isolation layer yet documented: beyond RLS visibility controls (P10-031/041), composite foreign keys make cross-tenant REFERENCES physically unwritable — a row in organization A cannot reference a parent in organization B because no such (id, organization_id) pair exists. Polymorphic references (the classic cross-tenant manipulation vector, since polymorphic associations can't use simple FKs) are constrained by the composite pattern plus registry-check machinery failing closed on unregistered tables. For the legal corpus this matters acutely: a signature, consent record, or document reference cross-wired across tenant boundaries would be evidence corruption of the worst kind. The honest limits are correct: structural coverage, not exhaustive adversarial per-table testing; drift protection depends on the registry machinery — accurately disclosed dependency chain.

## Certification state — attempt 2 execution COMPLETE, adjudication in progress

**All nine drivers exit-0, all six CF probes PASS in the binding run**, freshness chain machine-witnessed in correct order, pin verified at cc2577f8, 52 script-evidence files. Validation-layer obstacles (harness-scan overlay-awareness, ci-gate provenance depth) published for fleet adjudication exactly as measured — no operator override attempted. The completion-with-honest-obstacles posture is exactly right: execution success measured, validation gaps disclosed not routed around.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
