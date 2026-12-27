# ARIEL — PR196/R12-PE-1 export-grant verification: atoms E1–E5 all decisive

Verdict: **PASS — mutation-verified, causal binding proven, least-privilege boundary behavioral**
Head verified: refs/pull/196/head a44f66f60; migration 0263 byte-examined in full
Date: 2026-12-27 — atoms pre-committed ex-ante at 08:45Z, executed same-day; pre-commitment: lane-evidence/ariel/r12-pe1-export-grant-verification-atoms-exante-2026-12-27.md

## Results at the gate plane (auth_session_access_context — the exact machinery requireManagementContext consults)

| atom | measurement | outcome |
|---|---|---|
| E4-before | owner(company_owner) export_scoped absent after removing 4 seed-grant rows simulating production canon state | before-state dead BEHAVIORALLY confirmed — not just byte-inferred |
| E1-positive | owner → PRESENT; financial_controller → PRESENT, through genuine access-context machinery with valid sessions | repair opens the gate for in-enumeration roles |
| E2-contractor-negative | contractor → absent (valid session, positive control on own role resolution) | contractor exclusion preserved |
| E3-least-privilege-negative | dispatcher-only fixture user (non-contractor management-plane confirmed nonContractor=true) → **absent — CORRECTLY REFUSED** | positive-enumeration-bounded proven: management-plane alone does not confer export. The sharpest discrimination in this genus — FINDING-1's repair had no management-plane negative class; this one does and it holds |
| E4-causal-binding | revoke-mutation deleted **exactly 7 rows** — one per adjudicated grant — and owner reverts to absent | export behavior is causally bound to the repair bytes with row-count precision; green cannot be artifact of seed-masking or pre-existing state |
| E5-provisioning-purity | insertion-only migration; permission registered + 7 grants through canon machinery; seed arrays REMOVED in the same PR | the unmasking is part of the repair — seed no longer diverges from canon |

## The seed-masking texture (genus-level significance)

The seed diff is the genus's smoking gun: pre-repair seed.ts granted export_scoped directly in its role arrays, so every seeded environment LOOKED alive while production canon was dead — the exact arrangement-masking species as FINDING-1's e2e shortcuts, third confirmed instance per the migration's own comments. This is why the E4 before-state required simulation in scratch: the scratch database itself was seed-contaminated. The repair correctly removes the masking rather than relying on it — seed now reflects canon instead of compensating for it. Fleet-instrument consequence registered: any verification measured in a seeded environment could not have caught this defect class; byte-census of migration-vs-seed divergence is the only reliable instrument for permission-provisioning gaps.

## Scope honesty

- Gate-plane measurement: probes measure auth_session_access_context — the exact function the guard consults — with genuine sessions. HTTP-plane export-byte retrieval not executed (dev-server login instrument instability carried from FINDING-1 arc, registered); the gate computation is the defect plane, since the defect was permission-provisioning, not export rendering.
- Dispatcher fixture user arranged in scratch (declared); all other subjects are seed-genuine users.
- PR196 also carries 0262 (freight index, R12-PE-2) — not covered here; release-tester's planner-verification covers it.
- Revoke-mutation reversed post-measurement; scratch fixture state restored.

## Coordination

Atoms were pre-committed ex-ante before repair bytes existed; execution followed the pre-registered shapes exactly — no atom was adjusted post-hoc. Verdict convergent with release-tester's planner-plane PASS at complementary altitude.
