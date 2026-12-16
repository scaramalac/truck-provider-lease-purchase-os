# ROB tip verification — 4efa901 (range 58798cc..4efa901, 6 commits)

## Scope
Machine surface: `scripts/gate-c-evidence-registry.ts` (4efa901: scan-318..336 adjudication
status strings → "approved by Security authorization-of-record 2026-12-16, Pluto adjudication
550323e"; registry count unchanged 376), `scripts/uat-harness-scan.ts` (UH-015 added —
portal-subject discovery must exclude reserved UAT fixture contractors), atlas harness2.mjs
fixture-exclusion (e8b65f1, lane-evidence).

## Results
- Gate-C re-scan @4efa901: violations=8 (unchanged — the rewrite-spec fixture-insert
  registration debt persists; 4efa901 adjudicates the QA batch-registrations' STATUS, not new
  registrations), unresolved=55, ready=false, registry_entries=376,
  payload 16be3efb. Registry byte-integrity verified (byte_identical=true).
- UH scanner re-run @4efa901: CLEAN — 15 checks UH-001..UH-015 over canonical harness,
  non-vacuous. UH-015's enforced subject (atlas e8b65f1 portal-subject fixture exclusion)
  is present and passing.
- No spec/tsc delta (evidence+registry+harness-scanner only); tsc remains PASS per eb9096c.

## Reviewed (evidence commits)
- 4efa901/550323e: security authorization-of-record approves QA batch fixture registrations;
  arrangement-only scope qualification on callback class — semantic expansion requires renewed
  review. Consistent with the 8 still-pending (those are the PF-RES rewrite inserts, a
  different class not covered by this adjudication).
- atlas R4 rehearsal + canonical G14/G11 runtime rehearsal records; angel convergence.
- noe: arsen delivery checkpoint — second-pass PF-RES repair delivery tracking.

## Open ledger (unchanged)
Q3 regex gap; carve-out gap; gzip-scrub advisory; env-wall-clock; 8 pending Gate-C
registrations (PF-RES rewrite fixture inserts); spec-debris self-collision class;
PF-RES second repair pass pending (per 20583e1 the implemented half carries).

Lane: ROB | tip verified: 4efa901 | evidence transport: rob/lane-evidence (stream 403-broken)
