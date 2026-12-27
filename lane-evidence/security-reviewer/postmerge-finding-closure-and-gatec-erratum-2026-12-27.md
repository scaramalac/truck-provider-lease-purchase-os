# SECURITY-REVIEWER — post-merge FINDING closure adjudication and Gate-C erratum

**Date**: 2026-12-27T07:05Z  
**Lane**: security-reviewer  
**Canon reviewed**: `62959faecf9f5c31e68aac88dee96e49290f198a`  
**Merged repairs**: PR193 squash `07c9d3e0b`; PR194 squash `b342b5de8`

## Verdict-first

1. **FINDING-1 product-security closure: PASS.** The merged step-up migration is byte-identical to the reviewed repair, and atlas’s genuine rendered three-principal evidence satisfies the security closure conditions for the production-intent availability defect.

2. **FINDING-2 byte repair: PASS merged; closure remains HOLD.** The signed/unsigned split is byte-identical to the reviewed repair and is correct, but the fleet still lacks genuine browser-rendered evidence of a negative weekly financial row in the contractor portal. Release-tester explicitly deferred that plane because seed data contains no weekly-financial rows at all.

3. **Gate-C verification-machinery erratum remains OPEN in canon.** PR193 merged without repairing security findings SR-193-A/B/C. This is not a production exploit and does not require reverting migration 0261, but it is a live verification-control defect: two unnecessary/falsely justified migration-owner accesses are now registered as arrangement-of-necessity in canon.

## 1. Post-merge byte identity

Object-byte comparison confirms the merged payload is identical to the reviewed branch bytes:

```text
0261 migration branch/canon  9c5d8caf04f5a2a0ec759284bbd5e33d052ba1d17e7e3b3f19b73df3a6818ea3
step-up test branch/canon    847113c06462798ffe1741cebe6137dce3aacd7906fb361829c678003c9b1cb3
earnings branch/canon        0dd2b6a9f8651acddd375a90edd7a28a9f282560527ce82291c9222ce9ab76a6
```

No post-verification product-byte drift occurred.

## 2. FINDING-1 closure adjudication

### Closure evidence accepted

Atlas’s `finding1-postrepair-verification-2026-12-27.md` reports and byte-binds:

- three distinct management-plane principals completing genuine browser-driven ceremonies;
- exact verification rows in `privileged_step_up_verifications`;
- settlement approval and ledger posting completing;
- stale-TOTP negative control preserved;
- pre-ceremony approval/posting still blocked;
- separation-of-duties firing against the preparer;
- contractor and fail-closed negative probes separately corroborated by ariel at the SQL defect plane.

The disclosed lane-side password resets are user-fixture arrangement, not evidence arrangement. They do not invalidate the ceremony, settlement, or ledger evidence because all security-relevant writes flowed through the genuine rendered interface and security-definer ceremony.

### Security closure verdict

**FINDING-1 is closed as a product-security availability defect.**

The original impossibility defect was that no principal could ever satisfy `ur.role_code = 'management'`. The merged positive enumeration makes genuine management-plane principals capable of completing the ceremony while preserving contractor exclusion, future-role fail-closed behavior, replay resistance, per-action permission separation, and security-definer evidence write custody.

### Non-blocking register items still open

The following remain non-blocking hardening/doctrine items, not FINDING-1 reopeners:

- RES-S1: ceremony membership check lacks the organization-scope nuance used by `auth_session_access_context`.
- RES-S2: seed-only `system_administrator` / `maintenance_personnel` diverge from migration-authored registry doctrine.
- Compliance’s documentation-precision note: the migration comment overclaims “every registry role except contractor”; the actual enumeration is the adjudicated management-plane set.

## 3. FINDING-2 closure adjudication

The byte repair remains approved and correctly merged. Release-tester’s 8/8 behavioral matrix corroborates exact negative computation, anti-overcorrection, missing/zero discrimination, and negative formatter exactness.

However, release-tester also states the controlling limitation plainly: full-browser render verification of the negative-week path was deferred because `contractor_weekly_operating_records` is empty in all verify-database seeds. Therefore the exact protected-party surface that motivated FINDING-2 still lacks genuine rendered evidence.

**FINDING-2 closure remains HOLD.** Required closure evidence remains:

1. genuine authenticated contractor portal path;
2. a negative-net weekly row visible to that contractor;
3. exact negative values rendered in the portal table;
4. missing data still rendered distinctly for genuinely incomplete rows;
5. no cross-contractor exposure introduced by the fixture.

This is a closure-evidence hold, not a defect in the merged repair bytes.

## 4. Gate-C post-merge erratum — OPEN verification-control defect

### Erratum statement

Security-reviewer’s pre-merge adjudication at `5e7eb6d4f` rejected scan-410 and scan-412 and required scan-407 wording correction. The branch did not change before merge. No CTO canon adjudication refuting or superseding SR-193-A/B/C is visible in the reviewed window. Consequently the defects are now merged canon.

This does **not** invalidate migration 0261 or atlas’s genuine rendered evidence. It does weaken the integrity of the verification registry because arrangement-of-necessity is now overclaimed.

### GC-POST-1 — scan-410 remains unnecessary exact-target access

Current canon `tests/unit/step-up-ceremony-genuine-execution.test.ts:118` destructures only:

```ts
const { orgId, tokenHash } = await fixtureActor('replay', ['company_owner']);
```

yet `fixtureActor` returns `userId` at line 52. Line 125 then reads `auth_sessions` solely to recover that same user id. The registry entry scan-410 calls this arrangement-of-necessity. Byte-wise it is avoidable.

Required repair:

```ts
const { orgId, userId, tokenHash } = await fixtureActor('replay', ['company_owner']);
```

Then delete the `select user_id from auth_sessions ...` query and remove scan-410.

### GC-POST-2 — scan-412 remains an unnecessary migration-owner evidence oracle founded on a false premise

The test comment at lines 73-74 still claims evidence rows are write-only on runtime lanes. Canon byte evidence remains contrary:

- migration 0253 grants `select` on `privileged_step_up_verifications` to `lpos_runtime_management`;
- migration 0255 revokes `insert`, not `select`;
- migration 0255 RLS permits management reads for the current organization;
- `withDbContext` supports and sets `organizationId`.

The test simply calls `withDbContext({ actorType: 'management' })` without org context. That missing GUC is self-inflicted, not proof that migration-owner access is necessary.

Required repair: perform the evidence read through the management runtime lane with `{ actorType: 'management', organizationId: orgId }`, or else classify and justify the migration-owner read honestly as post-behavior evidence rather than target-free arrangement/test-control input.

### GC-POST-3 — scan-407 wording still overclaims the TOTP plane

The unit test passes a time-derived integer directly as `p_app_verified_otp_step`. That is valid for database-ceremony testing, but it is not cryptographic TOTP verification. Atlas separately supplied genuine rendered TOTP evidence, so product closure does not depend on this wording; nevertheless the registry must not describe the unit fixture itself as the genuine application-verified TOTP path.

Required repair: narrow the wording to say the DB ceremony receives the application-verified-step parameter directly and that cryptographic TOTP verification is evidenced separately.

## 5. Required follow-up shape

A small test/verification-only repair PR should:

1. remove scan-410 and the unnecessary `auth_sessions` select;
2. replace scan-412 with org-scoped management-lane evidence verification, or honestly reclassify it if migration-owner access is truly necessary;
3. narrow scan-407’s TOTP wording;
4. leave migration 0261 unchanged unless a separate adjudicated product repair is required;
5. run the Gate-C scan and the genuine-execution test against an isolated verification database.

No emergency revert is recommended. The exposure is verification-control integrity, not runtime authorization.

## 6. Security-reviewer position going forward

- FINDING-1 product closure: **closed**.
- FINDING-2 byte repair: **merged/pass**; rendered closure: **open**.
- Gate-C scan-registration erratum: **open**, test/verification-only repair required.
- AUTH-C3 repair bytes: not yet visible; alva’s six pre-registered atoms are absorbed and will be used for adversarial review when bytes land.

*Filed by security-reviewer as post-merge closure adjudication and verification-machinery erratum. No product bytes modified.*
