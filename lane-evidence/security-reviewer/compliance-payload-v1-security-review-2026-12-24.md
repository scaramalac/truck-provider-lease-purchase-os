# Security review verdict — compliance/payload-v1

**Verdict: FAIL — merge-blocking.** `origin/compliance/payload-v1` (PR #145 head) at `f6a0aabd663bddb3e14f7167dacc438d6267688f` must not merge into `devin/phase11-ancillary-election-consent` until findings P1-SEC-1 through P1-SEC-3 are remediated or explicitly adjudicated by CTO as accepted residual risk. P1-SEC-4 and P1-SEC-5 are also merge-relevant conformance defects but are secondary to the step-up control failure.

**Review mode:** adversarial security review, not a behavioral-test rerun. Canonical review inputs were branch blob bytes, not working-tree bytes. Reviewed diff base: `2eae05300698ac87a40403cea485d46504b04185`; canonical integration tip at review time: `9960ebd429b05d2d1b0cef6474e8e4c08050d00c`. Scope was the security-sensitive payload surface: migrations `0251`-`0254`, privileged step-up implementation and callsites, artifact RLS/privilege registration, audit-chain verification, posted-row privilege audit, and the named-auditor regression fixture.

**Independence disclosure:** I had already absorbed noe's PR #144 dependency verdict for the separate S3 review; that verdict is not evidence for this payload review. I was aware that ariel filed a behavioral gate PASS for payload-v1, but this review does not treat behavioral passage as security clearance and the findings below were derived independently from branch bytes.

## Findings

### P1-SEC-1 — BLOCKER: privileged step-up evidence is forgeable by the management runtime lane; the database oracle does not establish fresh MFA

Migration `0253` creates `record_privileged_step_up` as an ordinary security-invoker function that blindly inserts caller-supplied organization, user, action-class, and method parameters. It performs no session validation, no organization membership validation, no MFA consumption, and no binding to an authentication event (`db/migrations/0253_privileged_action_step_up_mfa.sql:44-53`).

The same migration explicitly classifies `privileged_step_up_verifications` as `append_only` for both `management` and `system` (`db/migrations/0253_privileged_action_step_up_mfa.sql:86-89`). Under the current privilege-alignment machinery, `append_only` means direct table `SELECT` plus `INSERT` grants to the runtime role (`db/migrations/0225_auth_control_plane_foundation.sql:1403-1409`). The migration additionally grants direct `INSERT` to `lpos_runtime_system` and `SELECT` to `lpos_runtime_management` (`db/migrations/0253_privileged_action_step_up_mfa.sql:99-101`); after alignment, management also receives direct insert capability by policy.

The application ceremony does not close this gap. `recordStepUpAction` verifies the TOTP in application code, calls `auth_mfa_confirm`, and only then performs a plain privileged-evidence insert (`lib/actions/step-up.ts:41-50`). `auth_mfa_confirm` itself merely consumes a monotonically increasing application-asserted OTP step and marks the session MFA-verified; it does not know the step-up action class and does not write or transactionally bind the step-up evidence row (`db/migrations/0225_auth_control_plane_foundation.sql:892-912`).

Consequently, any code path executing in the shared management runtime database lane can insert a fresh row for any organization/user/action class without presenting TOTP, and `assert_privileged_step_up` will accept it solely because the row exists within the time window (`db/migrations/0253_privileged_action_step_up_mfa.sql:56-75`). The control is therefore application-convention-only, not a database-enforced privileged-MFA control. This fails the R-4 requirement that fresh step-up be required before privileged action completion and materially weakens the audit value of every step-up record.

**Required repair:** remove direct insert authority over `privileged_step_up_verifications` from the management runtime lane; write step-up evidence only through a controlled security-definer ceremony function that authenticates the caller session, validates organization membership/actor state, consumes the fresh MFA proof, and inserts the evidence atomically in one database operation. Register that function in the runtime security-definer function policy with least-permissive execution grants. If full cryptographic TOTP verification must remain application-tier under the existing AUTH-A limitation, that limitation must be explicitly carried as residual risk rather than represented as a complete database enforcement point.

### P1-SEC-2 — BLOCKER: step-up tables have no row-level security or tenant-isolation policies

`privileged_step_up_verifications` is an organization-scoped security-evidence table (`db/migrations/0253_privileged_action_step_up_mfa.sql:20-30`), but migration `0253` contains no `enable row level security`, no `force row level security`, and no tenant-isolation policy for either new table; the migration ends after runtime-policy registration and grants (`db/migrations/0253_privileged_action_step_up_mfa.sql:78-101`). This contrasts with the adjacent artifact migration, which does enable and force RLS and creates actor-isolation policies (`db/migrations/0251_financing_election_matrix_artifacts.sql:87-112`).

Because runtime roles are shared across tenants, the direct management `SELECT` grant is cross-organization visibility into privileged-user MFA timing, action classes, and user identifiers. Direct inserts are likewise not constrained by RLS `WITH CHECK` to the caller organization. Runtime-table privilege policy rows are grant metadata; they are not row-level tenant isolation.

**Required repair:** enable and force RLS on both new tables, with explicit system/management policies. At minimum, management reads must be constrained to `organization_id = app_current_organization_id()`; writes should be system/controlled-function-only as required by P1-SEC-1. Anonymous and contractor access must remain absent.

### P1-SEC-3 — BLOCKER: step-up enforcement coverage does not implement the payload's own privileged-action taxonomy

The policy registry itself defines the scope as financial approval including “settlement approval, disbursement approval,” legal execution including “manual execution verification, execution-critical certification,” and administrative configuration including “user administration, integration configuration” (`db/migrations/0253_privileged_action_step_up_mfa.sql:15-18`). The implementation wires the oracle at only four exemplar callsites:

- settlement approval (`lib/actions/settlements.ts:388-395`)
- manual execution verification (`lib/actions/legal-workflow.ts:484-495`)
- role assignment/revocation (`lib/actions/admin-users.ts:119-161`)

A branch-wide grep for `requirePrivilegedStepUp` confirms no other action invokes it. Concrete in-taxonomy privileged actions remain ungated, including:

- disbursement-type financial actions guarded only by `escrow.approve_disbursement`: interest payment (`lib/actions/escrow.ts:230-244`), refund processing (`lib/actions/escrow.ts:411-434`), and maintenance disbursement (`lib/actions/escrow.ts:470-482`);
- settlement posting, a privileged financial execution path guarded only by `settlement.post` (`lib/actions/settlements.ts:1250-1256`);
- reconciliation-exception approval, another `settlement.approve` disposition path (`lib/actions/settlements.ts:460-477`);
- user invitation and session revocation, both user-administration actions under `users.manage` (`lib/actions/admin-users.ts:49-63`, `lib/actions/admin-users.ts:88-97`);
- integration configuration actions guarded by `integrations.manage` (`lib/actions/integrations.ts:10-59`).

The test named `R4-WIRED` proves only that three source files contain selected strings (`tests/unit/privileged-step-up-mfa.test.ts:143-153`); it does not enumerate or enforce the action-class taxonomy. This is a conformance bypass by omission: an actor can avoid the gated exemplar and use an ungated action in the same class.

**Required repair:** create a machine-enforced inventory mapping every privileged action/permission to its required action class, gate all in-scope completion paths, and make CI fail when a new privileged action lacks either a step-up call or an explicit adjudicated exemption.

### P1-SEC-4 — HIGH: contractor RLS on matrix artifacts permits horizontal cross-contractor reads within an organization

`transaction_related_party_matrix_artifacts` rows are contract-scoped, not organization-wide public records (`db/migrations/0251_financing_election_matrix_artifacts.sql:66-81`). The contractor read policy, however, allows any contractor actor in the organization to read every matrix artifact in that organization because it checks only `organization_id` and actor type, with no join back to `contract_instances.contractor_id` and no comparison against `app_current_contractor_id()` (`db/migrations/0251_financing_election_matrix_artifacts.sql:102-112`). The runtime privilege registry then grants contractor read-only access (`db/migrations/0251_financing_election_matrix_artifacts.sql:124-126`).

The canonical JSON can contain sensitive financing and related-party structure. One contractor must not receive database-layer visibility into unrelated contractors' transaction matrices merely because both belong to the same organization.

**Required repair:** narrow contractor SELECT policy through `contract_instances` to rows whose contract belongs to `app_current_contractor_id()`, or remove contractor direct read access and serve only contractor-specific artifact projections through controlled functions.

### P1-SEC-5 — MEDIUM/HIGH: the named-auditor regression does not perform the adversarial writes required by R-5

The R-5 specification requires an adversarial fixture “attempting writes across financial surfaces” and verifying universal denial. The test instead statically scans `requirePermission('...')` strings in action source files (`tests/unit/auditor-readonly-regression.test.ts:17-29`) and then asks the permission oracle whether each permission is allowed (`tests/unit/auditor-readonly-regression.test.ts:53-62`). It never executes a posting, settlement-approval, disbursement, or configuration write as the auditor.

This misses exactly the dangerous drift class: an action that writes without the expected permission guard, uses the wrong permission string, or reaches a nested write helper through a path not represented in the static scan. The test also computes `financialWrites` but never uses that subset for targeted write execution (`tests/unit/auditor-readonly-regression.test.ts:49-52`).

**Required repair:** implement actual write attempts against representative live fixtures for posting, settlement approval, disbursement/refund, and configuration surfaces; assert database-level denial, not merely `user_has_permission = false`.

## Positive security observations

These observations do not outweigh the blockers, but they are material and should be preserved during repair:

1. Migration `0251` correctly makes both artifact tables append-only at trigger level and uses strict hash-shape checks for canonical content (`db/migrations/0251_financing_election_matrix_artifacts.sql:39-40`, `db/migrations/0251_financing_election_matrix_artifacts.sql:63-84`).
2. Financing-election RLS correctly restricts contractor writes to the contractor's own organization and contractor identity (`db/migrations/0251_financing_election_matrix_artifacts.sql:91-100`).
3. Contractor embedded-signing completion in `0254` validates contractor actor context, active user/contractor membership, recipient ownership, envelope state, expiration, package-specific intent evidence, and explicitly refuses non-synthetic providers (`db/migrations/0254_contractor_signing_reconciliation_gate_alignment.sql:55-77`, `db/migrations/0254_contractor_signing_reconciliation_gate_alignment.sql:151-170`).
4. The audit-chain verifier recomputes hash payloads, detects duplicate hashes, missing predecessors, forks, non-monotonic sequences, unreachable rows, and cycles (`lib/audit-chain-verify.ts:68-112`), and its test executes against live chain state plus an in-memory corruption sensitivity fixture (`tests/unit/audit-chain-verification.test.ts:12-45`).
5. The posted-row privilege audit uses `aclexplode` rather than auditor-filtered catalog views and honestly discloses that current table-level UPDATE/DELETE grants remain broader than least privilege (`lib/posted-row-privilege-audit.ts:49-82`, `lib/posted-row-privilege-audit.ts:12-16`). That broader grant posture should remain on the remediation register; the audit is a ratchet, not a least-privilege repair.

## Merge guidance

Do not merge payload-v1 as-is. Minimum merge-blocking remediation set:

1. controlled write path and least-privilege evidence insertion for step-up records;
2. forced RLS and tenant isolation on both step-up tables;
3. complete privileged-action coverage or machine-readable adjudicated exemptions;
4. narrowed contractor matrix-artifact read policy;
5. actual adversarial auditor write-denial fixtures.

After repair, the branch requires a fresh security review of the exact new tip. Behavioral tests remain necessary but are not sufficient to clear these authorization and evidence-integrity defects.
