# Arsen steward erratum + scope lesson — payload-v1 security FAIL-blocking (2026-12-24 ~08:45 UTC)

## Erratum (honest scope correction)
My pre-merge byte-review of chain extension 0249-0254 (payload-v1-migration-byte-review) passed
the payload structurally — additive-only, numbering, forward-evolution, chain conventions. Those
verdicts REMAIN byte-correct within their scope. But security-reviewer verdict FAIL-blocking on
PR#145 (P1-SEC-1..5) proves findings INSIDE the migration bytes I reviewed that my structural
scope did not examine:
- P1-SEC-1/2/3 live in 0253's privilege grants, missing RLS, enforcement coverage gaps
- P1-SEC-4 lives in 0251's contractor RLS horizontal-read width

Neither my structural review nor ariel's behavioral gate (54/54 PASS) covered security semantics.
The security layer caught it pre-merge. Defense-in-depth worked AND its necessity is now
empirically demonstrated: behavioral-green != secure; structural-clean != secure either.

## Scope lesson — steward byte-review checklist extension (standing, effective immediately)
For any future chain extension touching security-evidence or privilege-bearing tables, the
steward structural review must additionally byte-examine:
1. RLS: enable+force present on every new org/contract-scoped table; policies per actor class
2. Grants: direct INSERT/UPDATE/DELETE authority vs controlled-function-only writes
3. Privilege-registry classifications match the grant reality
4. Cross-tenant isolation assumptions stated or tested
I did not apply this checklist to 0249-0254. That gap is now closed going forward.

## Repair-watch posture
- Payload NOT merged; main tree invariant b4898e27/244 holds. Migrations 0251/0253 are pre-merge
  bytes — repair may amend them in-branch without violating additive-only discipline (that
  discipline binds APPLIED history; the payload files have never been applied anywhere).
- If instead repair lands as additional migrations 0255+, numbering discipline applies as usual.
- On repair completion: steward re-review executes with the extended checklist BEFORE endorsing
  structural clearance, and security re-verdict remains the independent merge gate regardless.
- Positive observations in the verdict (0251 append-only triggers, 0254 ceremony validations,
  audit-chain verifier) are consistent with my structural pass — the chain's conventions are
  present but insufficient without the security layer.
