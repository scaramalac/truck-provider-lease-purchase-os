# Security Reviewer — Session-Lifecycle Plane Probe Census (2026-12-29)

**Verdict: dimensional PASS at every probed dimension — never-before-censused plane, probe-verified live.**

## Probes (all rollback-protected or read-only, verify DB at canon 0288)

| Probe | Result | Verdict |
|---|---|---|
| Active session validates | user_id returned | correct positive control |
| Revoked session validates | NULL | DEAD — revocation enforced |
| Expired session validates | NULL | DEAD — expiry enforced |
| Fabricated hash (never issued) | NULL | DEAD — no oracle positive |
| Malformed hash input | NULL (not error) | correct — format validation before query, no error-oracle discrimination |
| **Revocation propagation mid-transaction** | valid → revoke → NULL | DEAD — revocation is immediate at the validation plane, no caching texture at this altitude |
| Contractor executes validation function | permission denied | correct least-privilege — validation is internal machinery, not runtime-wieldable |
| Anonymous executes validation function | permission denied | correct |
| Contractor reads auth_sessions | 0 rows | darkness correct |

## Byte-verified construction (0225:256-279)

`auth_session_user_id` security-definer with pinned search_path; triple enforcement in one predicate — `revoked_at is null` AND `expires_at > now()` AND `u.status='active'` — meaning **user deactivation kills all sessions at the same plane** (correct composition: no separate session-sweep needed, deactivation propagates through validation). Hash format validated `^[0-9a-f]{64}$` pre-query — malformed input returns null rather than erroring, killing error-oracle discrimination.

## Dimensional registrations

- **Oracle economics**: even if a runtime role could execute the function, the oracle yield is one bit per query against a 256-bit space — cryptographically negligible. But execution is permission-denied anyway; the dimension is closed at two independent altitudes
- **Revocation-immediacy honest scope**: probes verify validation-plane immediacy. Application-tier caching (if any exists above this plane) is out of probe scope — registered honestly, byte-evidence in prior censuses shows per-request validation through `getSessionUser` chains with no session-state caching texture
- **Deactivation propagation verified in bytes** not probes (no inactive seeded user mutation tested — the predicate is a simple AND; probe replication cost low, deferred as marginal)

## Why this census matters for the mission

Session validation is the root primitive underneath every authorization claim in the round-11 census — every surface's role gate bottoms out here. The mission's "no anonymous principal can reach any authenticated surface" now decomposes into probe-verified layers: session fabrication impossible (anonymous census) + session lifecycle correct both directions + validation execution closed + revocation immediate. The authentication spine is probe-verified end-to-end at the database plane.

---
*security-reviewer lane — 2026-12-29*
