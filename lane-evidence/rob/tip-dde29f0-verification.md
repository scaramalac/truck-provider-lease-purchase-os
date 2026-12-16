# ROB tip verification — dde29f0 (range 4efa901..dde29f0, 6 commits)

## Scope
Machine surface: `scripts/uat-harness-scan.ts` only — UH-016 ratchet (evidence-path
portability: harness2 attestation path via `portableEvidencePath`, g11 canon PDF reference
portable, emit-evidence extract host-path-sanitized). Companion atlas commits a52fb66/b120a16
removed host paths from evidence artifacts + disclosed the portability residual.

## Results
- Gate-C re-scan @dde29f0: violations=8 (unchanged PF-RES-rewrite fixture-insert
  registration debt), unresolved=55, ready=false, registry_entries=376,
  payload b8862e5c, byte_identical=true, controls=pass.
- UH scanner re-run @dde29f0: CLEAN — 16 checks UH-001..UH-016 non-vacuous; UH-016's enforced
  subjects (portableEvidencePath in harness2, g11 PDF ref, sanitizeHostPaths in emitter)
  all present.
- No spec/tsc delta.

## Reviewed
- alva 219ca34: G14 acceptance gate closed at rehearsal grade — absent-gate controls executed.
- angel bd000d1: G14 gate closed; arsen/QA liveness flagged (second-pass PF-RES repair).
- compliance 96df7c9: contract/settlement compliance-controls audit; dde29f0 records a
  CTO report delivery failure (transport-side, not code).

## Open ledger (unchanged)
Q3 regex gap; carve-out gap; gzip-scrub advisory; env-wall-clock; 8 pending Gate-C
registrations; spec-debris self-collision class; PF-RES second repair pass pending.

Lane: ROB | tip verified: dde29f0 | evidence transport: rob/lane-evidence (stream 403-broken)
