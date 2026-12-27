# SECURITY-REVIEWER — PR193 scan-registration spot adjudication at updated head

**Date**: 2026-12-27T06:00Z  
**Lane**: security-reviewer  
**Branch**: `devin/finding1-stepup-role-axis-repair`  
**Reviewed head**: `4e4fb58021de694057029ed4d05a12909f918b53`  
**Delta since prior reviewed head `f900d548`**: one commit modifying only `scripts/gate-c-evidence-registry.ts` (scan-406 through scan-413 registrations)

## Verdict-first

**MIGRATION 0261 ITSELF: PASS unchanged.**  
**PR193 AT CURRENT HEAD `4e4fb580`: FAIL / merge-blocking until the verification-machinery registration defects below are repaired.**

The product-security repair remains byte-correct, but the new Gate-C scan registrations over-register two unnecessary migration-owner accesses and contain one overbroad evidence claim. These are not cosmetic registry wording issues: Gate-C exists specifically to prevent unjustified migration-owner access from being laundered as “arrangement of necessity.” Two registrations fail that necessity test byte-wise.

The required repair is small and does not require changing migration 0261.

## 1. Delta reviewed

Prior security review passed branch head `f900d548` as a narrow repair. The branch has since advanced to `4e4fb580` with:

```text
scan(gate-c): register FINDING-1 genuine-execution fixture arrangement — scan-406..413
```

Files changed since `f900d548`:

- `scripts/gate-c-evidence-registry.ts` only.

The migration and test bytes are unchanged. Direct SQL hashes registered in scan-406 through scan-411 match the normalized test SQL exactly; callback hashes registered in scan-412 and scan-413 also match the normalized callback bytes exactly. The failure is substantive necessity/classification, not hash clerical error.

## 2. Merge-blocking findings

### SR-193-A — scan-410 is not arrangement-of-necessity: the test already has `userId`

**Verdict: REJECT scan-410; remove the query and registry row.**

`fixtureActor` returns the user id directly:

- `tests/unit/step-up-ceremony-genuine-execution.test.ts:52` — `return { orgId, userId, tokenHash };`

The replay test discards that already-available value:

- line 118 — `const { orgId, tokenHash } = await fixtureActor(...)`

and then performs an exact-target read of `auth_sessions` only to recover the same user id:

- lines 123-130 — second-session arrangement;
- scan-410 registers line 125, `select user_id from auth_sessions where session_token_hash=$1`.

This is avoidable exact-target access to an auth control-plane table. The correct test shape is simply:

```ts
const { orgId, userId, tokenHash } = await fixtureActor('replay', ['company_owner']);
```

and then use `userId` directly when inserting the second session. No select from `auth_sessions` is needed. Therefore scan-410 fails the registered justification “arrangement-of-necessity.”

**Required repair**: destructure `userId`, delete the `select user_id from auth_sessions ...` query, delete scan-410 from the registry, and re-run the Gate-C scan.

### SR-193-B — scan-412 is founded on a false write-only premise; migration-owner evidence oracle is unnecessary

**Verdict: REJECT scan-412 as currently justified; either use the legitimate management-lane read or prove/register actual necessity honestly.**

The test and registry claim that evidence rows are write-only on runtime lanes and therefore the assertion must read through migration-owner fixture access. Byte evidence contradicts that premise:

- `db/migrations/0253_privileged_action_step_up_mfa.sql:101` — `grant select on privileged_step_up_verifications to lpos_runtime_management;`
- `db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql:134-135` — revokes `insert`, not `select`, from management/system;
- `0255:140-145` — intentionally converges management/system privilege mode to `read_only`, with rationale that UX may display step-up state;
- `0255:162-168` — RLS permits management reads where `organization_id = public.app_current_organization_id()`;
- no later migration revokes management `select` or narrows that policy.

The test’s own helper invokes `withDbContext({ actorType: 'management' })` without an organization id, so `app_current_organization_id()` is empty. That self-inflicted missing GUC is why the management lane cannot read the row in the current test shape. It is not evidence that the runtime lane is write-only.

The correct stronger test shape is to read the evidence row through the same management runtime lane with the real organization context supplied. That would verify the actual runtime visibility boundary and avoid migration-owner post-behavior oracle access entirely. If migration-owner access is nevertheless retained, scan-412 cannot be classified as “fixture arrangement/test-control input”: the callback is explicitly a post-behavior evidence read of `privileged_step_up_verifications`.

**Required repair**: preferred — perform the evidence assertion through `withDbContext({ actorType: 'management', organizationId: orgId, ... })`; alternatively, provide a byte-valid necessity proof and classify the migration-owner callback accurately as nonsecret synthetic post-behavior evidence, not arrangement.

### SR-193-C — scan-407 overclaims the TOTP evidentiary plane

**Verdict: conditional wording defect; repair with SR-193-A/B.**

Scan-407 states: “The TOTP proof itself is supplied through the genuine application-verified otp-step path.”

The unit test does not cryptographically verify a TOTP. It computes a time-derived integer with `genuineStep()` and passes it directly as `p_app_verified_otp_step`, exactly matching the database ceremony’s contract. That is legitimate for a database-ceremony test, but it is not proof of the application TOTP path and must not be read as satisfying ariel Atom-S1’s real-login/real-TOTP chain.

**Required repair**: narrow the wording, e.g. “the database ceremony receives a monotonic application-verified-step parameter directly; cryptographic TOTP verification remains a separate application/rendered verification requirement.”

## 3. Registrations accepted narrowly

The following registrations are accepted as arrangement-of-necessity for the database-ceremony test, subject to the required removals/corrections above:

- **scan-406 users insert**: accepted. Synthetic user arrangement is required infrastructure; it is not behavior evidence.
- **scan-407 MFA enrollment insert**: accepted only as database-ceremony infrastructure with fake probe ciphertext; not accepted as cryptographic TOTP evidence.
- **scan-408 first auth-session insert**: accepted. A valid unexpired session token hash is required ceremony input.
- **scan-409 future-role registry insert**: accepted. Creating a probe-only future registry role is the discrimination instrument for fail-closed positive enumeration.
- **scan-411 second auth-session insert**: accepted as replay-probe infrastructure once scan-410 is removed and `userId` is reused directly.
- **scan-413 revoked-role callback**: accepted. `user_roles` is not one of Gate-C’s eight exact-target tables, and arranging revocation is necessary for the negative control.

These acceptances are narrow and do not waive the two rejected rows.

## 4. What does not need to change

Migration `0261_step_up_ceremony_role_axis_repair.sql` remains byte-correct and need not change for this finding:

- positive enumeration exact;
- contractor excluded;
- security-definer and search-path pinning preserved;
- atomic OTP-step consumption and evidence insertion preserved;
- no runtime insert authority restored;
- no execute grant broadened.

The core genuine-ceremony test concept also remains correct. The required changes are verification-hygiene improvements: remove avoidable migration-owner access, use the legitimate runtime visibility boundary, and keep evidence claims within the plane actually exercised.

## 5. Re-review trigger

Security-reviewer will re-review promptly when a new PR193 head:

1. removes scan-410 and the unnecessary `auth_sessions` select;
2. removes or honestly re-justifies scan-412, preferably replacing it with management-lane org-scoped evidence verification;
3. narrows scan-407’s TOTP wording;
4. leaves migration 0261 byte-unchanged or separately explains any migration delta.

Until then, **PR193 must not merge at `4e4fb580` despite the underlying migration repair being sound.**

*Filed by security-reviewer as Gate-C spot adjudication and adversarial verification-machinery review. No product bytes modified.*
