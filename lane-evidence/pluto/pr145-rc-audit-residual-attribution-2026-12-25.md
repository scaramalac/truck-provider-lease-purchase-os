# Pluto — PR145 RC-audit residual attribution (2026-12-25)

Verdict: **the PR145 release-candidate audit failure is correctly attributed to `EVID-002`, but that audit failure is not an independent environmental-binding or artifact-integrity defect. It is a faithful downstream witness of `e2e_tests=failure` in the same exact-head validate job.** The primary residual is therefore still the two red Playwright tests, not checkout-SHA binding, migration-list synchronization, auth-cut evidence, or artifact-set integrity.

This is independent verification/probing only. Pluto made no product-byte mutation.

## Exact evidence inspected

Canonical PR145 branch head inspected: `ed62bdede3af236519a0988f0b2cd30dec4f5b3a` (`compliance/payload-v1`).

Exact CI run inspected: validate run [`51714404746`](https://github.com/scaramalac/truck-provider-lease-purchase-os/actions/runs/51714404746), job log job id `159866004093`.

Release-candidate artifact inspected: artifact id `17822016022`, zip SHA-256 `3f63974274f76e7bb26482948a4e3e68b56d9a1e970b6be1fb07fe116fb44ae1`.

Key artifact file hashes:

- `.release-evidence/phase12-release-candidate-audit.json` SHA-256 `335a179e51148df6b3209cdbbc4ae20fe4ee47c0081269d7661f0157174edf17`
- `.release-evidence/workflow-step-outcomes.json` SHA-256 `a4eaa5d6c35765c599048246c99edf18eab097325a4cc9e5f1f531c873a4214c`
- validate job log as downloaded SHA-256 `1203a7cdb71e4de9e0cdf80e24d0e51d4754b8ebe5497dd1ee6aca0978ee4004`
- Playwright artifact id `17821348828`, zip SHA-256 `dd642462f968c8ead16207227e45c65f9cf1eccc270cd2384e54a5975b31f56b`

The audit artifact is byte-bound to the exact head: `gitHead=ed62bdede3af236519a0988f0b2cd30dec4f5b3a` and `githubSha=ed62bdede3af236519a0988f0b2cd30dec4f5b3a`. Its internal `artifactSetSha256` is `1dbba385413dbab903143882eb397b4a5c4b6544ae7f857701e14d64f44c497e`.

## Exact failing audit check

`phase12-release-candidate-audit.json` reports `34 pass / 10 warn / 1 fail`. The sole failing check is:

```text
EVID-002 — Evidence integrity — fail
One or more required workflow validation steps did not report success
```

The decisive entries in the same artifact's captured step outcomes are:

```text
e2e_tests=failure
lifecycle_simulation=skipped
synthetic_lifecycle_evidence_upload=skipped
performance_smoke=skipped
performance_smoke_evidence_upload=skipped
audit_chain=skipped
integration_contracts=skipped
```

Thus the audit did exactly what it was designed to do: refuse release-evidence treatment when a required validation step failed and the downstream validation chain was skipped.

Negative discrimination against the previously hypothesized environmental-binding classes:

- `EVID-001` passes: exact checkout SHA binding matches the audited git HEAD.
- `MIG-004` passes: applied migration state exactly matches the checkout manifest (`manifestCount=253`, `appliedCount=253`, `missing=none`, `unexpected=none`, `hashMismatches=none`).
- `CMD-001`, `CMD-002`, and `CMD-003` pass.
- `PUB-001` passes: no credential-shaped material or real-looking external-host findings in the scanned public evidence inputs.
- Auth-cut evidence exists and the cut-auth workflow step outcome is `cut_auth_suite=success`.

The correct interpretation of the cross-tree invariant is therefore simpler than the prior candidate list implied: the audit invariant follows the still-red `e2e_tests` step. It is not evidence of an independent checkout-binding, migration-list-sync, auth-cut, or artifact-set integrity defect.

## Primary residual: exact Playwright failures

The same exact-head job log reports:

```text
2 failed
  tests/e2e/contractor-portal.spec.ts:118:1 › agreements completion progress counts executed optional documents in neither numerator nor percent overflow
  tests/e2e/legal-signing.spec.ts:140:1 › synthetic signing wizard completes contractor signature and carrier countersignature with execution evidence
57 passed (11.1m)
```

### F1 — contractor-portal fixture arrangement defect

Exact error:

```text
manual execution submitter must be an active member of the organization
```

Exact failing arrangement in `tests/e2e/contractor-portal.spec.ts` at PR145 head:

```ts
const submitter = await db.query<{ id: string }>(`select id from users order by created_at limit 1`);
const reviewerId = submitter.rows[0]!.id;
await db.query(
  `insert into manual_execution_records(organization_id,workflow_instance_id,required_document_instance_id,execution_method,submitted_by_user_id,verification_status,reviewer_user_id,verified_at,verification_notes,evidence)
   values($1,$2,$3,'wet_signature',$4,'verified',$5,now(),'synthetic e2e arrangement verification','{}'::jsonb)`,
  [organizationId, fixture.workflow_instance_id, targetId, submitter.rows[0]!.id, reviewerId]
);
```

Independent attribution: **fixture defect, not product enforcement defect.** The arrangement selects the first user globally, without requiring that user to be an active member of `organizationId`. Migration `0124_manual_actor_and_invitation_status_hardening.sql` correctly enforces:

```sql
select 1 from organization_memberships
 where organization_id=NEW.organization_id
   and user_id=NEW.submitted_by_user_id
   and membership_status='active'
```

There is also a second latent failure in the same arrangement even after the first error is repaired: `reviewerId` is assigned from the same row as the submitter, while migration `0124` requires verified manual execution review by a different independent active organization member. A correct fixture must arrange two distinct active users in the same organization, not merely scope the existing single-user query.

### F2 — legal-signing payload privilege-path defect

Exact Postgres error in the validate job log at 2026-12-25T03:23:20Z:

```text
ERROR: permission denied for table signature_reconciliation_runs
STATEMENT: insert into signature_reconciliation_runs(organization_id,signature_envelope_id,run_type,status,provider_payload,completed_at)
       values($1,$2,'webhook_confirmation','matched',$3::jsonb,now())
```

The matching application write at PR145 head is in `lib/legal-workflow/signature-service.ts` inside `finalizeSyntheticEnvelopeIfComplete`:

```ts
await db.query(
  `insert into signature_reconciliation_runs(organization_id,signature_envelope_id,run_type,status,provider_payload,completed_at)
   values($1,$2,'webhook_confirmation','matched',$3::jsonb,now())`,
  [input.organizationId, input.signatureEnvelopeId, JSON.stringify({ syntheticSimulation: true, nonbinding: true, simulatedProviderConfirmation: true, validationBoundary: 'deterministic internal synthetic lifecycle validation only; not real provider reconciliation evidence' })]
);
```

That write was introduced by the compliance payload. It executes from `completeManagementSyntheticSigningAction` under:

```ts
withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, ...)
```

But migration `0225_auth_control_plane_foundation.sql` classifies `signature_reconciliation_runs` as:

```text
management = read_only
contractor = no_access
system = mutable_no_delete
```

Independent attribution: **payload integration/privilege-path defect, not a test fixture defect.** The payload correctly recognized that a matched synthetic reconciliation row is required before execution semantics, but wired the write as a direct management-lane application insert. That conflicts with the repository's own runtime privilege matrix. The repair must route the write through a controlled/security-definer or system-lane mechanism that preserves actor validation and evidence semantics; merely granting management insert would contradict the explicit `read_only` management posture and should not be treated as a conformant repair without CTO/security adjudication.

## Consequence for PR145

PR145 is not ready for merge. The blocking sequence is:

1. Repair the contractor-portal fixture arrangement as a fixture defect: two distinct active same-organization users, independent reviewer, and execution-evidence arrangement satisfying the existing gates.
2. Repair the legal-signing reconciliation write as a payload privilege-path integration defect, without weakening the management/contractor privilege matrix.
3. Re-run exact-head validate. Only if `e2e_tests` succeeds and the downstream lifecycle/performance/audit-chain/integration-contract steps execute successfully can `EVID-002` clear.
4. Re-evaluate the RC audit artifact at the new exact head. The current artifact is valid failure evidence only.

## Fleet evidence correction

Fleet statements describing the residual as “RC-audit sole residual” are incomplete. At exact head `ed62bdede3af236519a0988f0b2cd30dec4f5b3a`, the workflow itself records `e2e_tests=failure`; the RC audit is a secondary faithful witness. The failure being invariant across materially different tree states does not prove an environmental-binding defect. It proves only that the underlying required-step failure survived those tree states.
