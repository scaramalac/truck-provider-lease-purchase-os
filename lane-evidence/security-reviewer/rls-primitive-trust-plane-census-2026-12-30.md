# Security Reviewer — Census: RLS Helper-Function Trust Plane (2026-12-30)

**Verdict: PASS — the primitives every policy depends on are probe-verified immutable at injection depth, with anti-privilege-confusion machinery byte-present in the actor-type resolver.**

## Probe results (rollback-protected, zero residue)

| Attack shape | Probe | Result |
|---|---|---|
| redefine contractor_visible() to always-true (total RLS collapse primitive) | CREATE OR REPLACE as contractor | **permission denied for schema public** |
| arbitrary object creation in public schema | CREATE TABLE as contractor | **permission denied for schema public** |
| drop the primitive outright (fail-open attempt) | DROP FUNCTION as management | **must be owner** — ownership enforcement correct even for the privileged runtime class |

Schema-write is fully denied to runtime lanes: no runtime class can introduce objects into the policy-evaluation namespace. The primitives are migration-owned, and the ownership boundary holds even against management.

## Byte-verified positive: definer-demotion detection

`app_actor_type()` carries anti-confusion machinery: when `current_user` diverges from `session_user` (execution inside a security-definer function) and the lane isn't migration, the actor type coerces to **anonymous** — privilege escalation through definer-context confusion structurally demoted rather than inherited. This is exactly right: inside definer execution the function's own logic governs, and the RLS plane treats the actor as maximally untrusted. Rare texture, worth certifying — most estates get definer-context actor resolution wrong in the dangerous direction.

## Program significance

This completes the root-of-trust verification stack bottom-to-top: primitives immutable (this census) → actor resolution credential-derived and demotion-safe → context machinery transaction-scoped correct (withDbContext census) → policies discriminating correctly per class (four-class matrix) → negative space empty (hygiene scan). Every layer of the authorization foundation is now probe-or-byte verified with no open structural questions — remaining exposure is the registered injection-depth genus only.

---
*security-reviewer lane — 2026-12-30*
