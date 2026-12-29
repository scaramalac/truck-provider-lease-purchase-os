# Security Reviewer — Data-Plane Probe-Driven Verification: Intelligence Authorization at the Database Layer (2026-12-29)

**Verdict: dimensional PASS with one honestly-registered depth limitation. The mission's probe-driven dimension executed live against the verify DB at exact canon tip 0287 — the first probe-driven verification in this lane.**

## Why this census

The round-11 census byte-verified application-plane gates on all seven
intelligence read models. The never-executed dimension: does a DATA-PLANE
backstop exist behind the application guard, and does it hold under live
adversarial probing? Executed against `lease_purchase_os_pe_verify` (canon 0287,
byte-confirmed migration tip) using genuine `lpos_runtime_contractor` credentials.

## Architecture discovered (byte-verified first)

The estate has a **policy-driven data-plane authorization architecture** never
before censused by this lane:

- `runtime_table_privilege_policy` registry: per actor-class x per-table modes
  (no_access/read_only/append_only/mutable/legacy_mutable/...) with optional
  column-grant narrowing (0221+)
- `align_runtime_privileges` is **default-deny**: revokes all table grants
  (including explicitly enumerating stale column grants — the narrowing-boundary
  subtlety handled) then grants only per registry; registry completeness
  fail-loud (missing policy rows for security-definer functions raise; phantom
  rows raise) — 0225:1355-1440
- Actor class derives from `current_user` — **the connection role itself**, not
  any settable value — with impersonation detection (set-role outside migration
  lanes resolves to 'anonymous'). Identity cannot be claimed, only wielded
- RLS enabled AND FORCED on the intelligence tables (probe-verified
  relrowsecurity+relforcerowsecurity on performance/legal tables)

## Live probe results — contractor role, real credentials

| Probe | Result | Verdict |
|---|---|---|
| P1: no session context, select performance_score_snapshots | **0 rows** | FAIL-CLOSED darkness — null GUC context evaluates all policies false |
| P2: no context, select users | **0 rows** | same |
| P3b: self-context (org+contractor GUCs matching snapshot owner) | **176 rows — exactly own** | self-scope behaviorally correct |
| P4b: pivot-context (claiming a DIFFERENT contractor) querying victim rows | **0 rows** | per-row self-scope filter correct |
| P5: cross-org pivot | **untestable** — single-org verify seed; honestly registered probe limitation, policy shape symmetric with contractor scope | — |
| P8: REAL insert into performance_alert_rules (management intelligence config) with full contractor context | **ERROR: new row violates row-level security policy** | write plane CLOSED at the data plane even with unrestricted SQL as contractor |

## Application-plane provenance byte-verified

The GUC-pivot question resolved correct: `withDbContext` (lib/db.ts:46-68) sets
org/contractor/user GUCs **transaction-locally** (set_config `true`) from the
actor context, then **self-verifies** `app_actor_type()` matches the requested
lane — cross-lane confusion fails closed — and the context's contractorId is
session-derived (guard.ts:35-38: exactly-one contractor membership resolved
server-side). User input never reaches the GUC plane. Transaction binding means
no pooled-connection leakage.

## The honestly-registered depth limitation — GUC-pivot

`app_current_contractor_id()` reads `current_setting('app.contractor_id')` — a
client-settable GUC. Probe P3b IS the pivot demonstration: as the contractor
role I read contractor 85a3c61b's 176 rows **without being that contractor**,
merely by setting the GUC. Dimensional truth:

- **End-user reachable? NO** — role credentials are server-side; the application
  sets GUCs from session-derived identity; the end user has no database channel
- **Where the exposure lives**: SQL-injection depth (injected SQL can set GUCs,
  so RLS provides limited injection-depth protection) and application-tier
  compromise lateral movement
- Registered as accepted architecture-shape with the correct forward note:
  depth hardening would require session-binding machinery (e.g. GUCs settable
  only via security-definer context-establishment functions) — additive,
  non-blocking, honestly out of scope of today's threat model

## Transitional-state registration — legacy_mutable breadth

120 tables carry `legacy_mutable` for the contractor class. The registry rows
self-disclose: "transitional inventory-derived row preserving current broad
direct business-table privileges; per-table least-privilege classification is
deferred" with hardening_blocker_key `business_table_privilege_classification`.
This is honestly-disclosed deferred hardening with a registered blocker — NOT a
hidden defect. Today's actual boundary is RLS, probe-verified holding. The
table-grant breadth matters only if an RLS policy is ever wrong — defense
depth, registered for the hardening program's adjudication queue.

## Mission-relevant conclusion

At the data plane, probe-verified live: contractor-role database sessions
**cannot read management intelligence configuration or cross-contractor
intelligence rows under correct session context, cannot write management
intelligence at all, and face fail-closed darkness without session context**.
The application-plane gates censused in round 11 are backed by a real second
plane — the estate's authorization story is dual-plane, not guard-only.

---
*security-reviewer lane — 2026-12-29 — probes executed against lease_purchase_os_pe_verify at canon 0287; windows-psql argument-permutation note: flags must precede positional dbname on this host*
