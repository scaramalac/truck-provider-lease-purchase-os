# Product-Engineer — WS1 deliverable: terraform state backend design (2026-12-23)

## Scope

Assigned WS1 deliverable. Static design only — no AWS API calls, nothing
provisioned. Where the existing tree already encodes partial decisions they
are reviewed, not assumed correct.

## Current tree state (verified mechanically)

- `aws-storage` contains a tfstate bucket: versioning enabled, public access
  fully blocked, `force_destroy = false`, KMS default encryption with
  `bucket_key_enabled`, explicit comment "no object lock (state must be
  replaceable)" — that exclusion is correct and endorsed.
- Environment roots carry intentionally-absent backend blocks: "partial
  configuration supplied via backend.tf generated at bootstrap time."
- No locking mechanism specified anywhere. No state-access IAM designed.

## Findings motivating this design

**T-1 (circularity, blocking): the tfstate bucket is inside the terraform
state it must store.** aws-storage is part of the environment root graph —
the bucket cannot exist before the first apply, but the backend must exist
before the first init-with-backend. The "backend.tf generated at bootstrap"
comment gestures at this but does not resolve it: even with generated
partial config, `terraform init` against a nonexistent bucket fails.

**T-2 (key-custody circularity, blocking): tfstate encryption keys are
terraform-managed.** Encryption uses `var.documents_kms_key_arn`, and KMS
keys are created in `aws-security` (verified: `aws_kms_key.this` in-module)
— themselves inside the state the bucket stores. Beyond circularity, sharing
the documents key across documents and state violates custody separation:
state and documents have different access principals, rotation semantics,
and blast radii. State keys must be independent.

**T-3 (gap): no locking mechanism.** Concurrent applies corrupt state —
with CI-driven deployment this is a when, not if.

**T-4 (gap): no state-access IAM.** The deploy role is deliberately narrow
(zero s3) — correct for the deploy act, but terraform plan/apply in CI needs
state read/write. Undifferentiated access would hand the deploy role
document-bucket-equivalent blast radius on the state store.

## Design

### Bootstrap ordering — three-phase, explicit

1. **Phase 0 (owner/CLI, one time, local state):** a minimal bootstrap root
   applied with LOCAL state (never committed, destroyed after phase 2 —
   contents recorded in the bootstrap runbook) creating exactly three things:
   the tfstate bucket skeleton, the tfstate KMS key, and the state-access
   policy. These three objects must permanently live OUTSIDE terraform
   state or in a dedicated bootstrap state — never in the environment states
   they serve. Recommendation: they live in a `bootstrap` state of their own
   (local-file-backed initially, then itself migrated into the bucket as the
   first tenant — bootstrap state CAN self-host after the bucket exists,
   since it only needs the bucket, not the environment graph).
2. **Phase 1:** terraform init -migrate-state for the bootstrap root itself.
3. **Phase 2:** environment roots init against the now-existing bucket with
   generated backend.tf partial configuration (as the existing comments
   intend). The aws-storage module's tfstate bucket resource is REMOVED or
   converted to a data source — the bucket must not be environment-managed.
   This is a required tree change this design recommends; flagged for arman
   review before implementation.

### Locking — S3-native, not DynamoDB

`required_version >= 1.9` already in-tree — S3-native lockfiles
(`use_lockfile = true` in the backend block) are supported since 1.9/1.10.
DynamoDB locking is the legacy pattern: extra table, extra IAM surface, extra
moving part for zero benefit at this scale. Recommendation: S3-native locking,
no DynamoDB. Cost delta ~zero either way; complexity delta favors native.

### Encryption — dedicated bootstrap-created KMS key

- Dedicated `tfstate` KMS key created in phase 0, outside all environment
  states. Breaks both circularities. Zero sharing with documents/secrets keys.
- Key policy: environment terraform-runner roles get encrypt/decrypt on the
  state key only; no document-key access implied by state access or vice versa.
- `bucket_key_enabled = true` retained (cost optimization on KMS request
  volume — relevant since terraform state operations are small-object-heavy).

### State layout — whole-environment single state at pilot

One state per environment (`production.tfstate`, `staging.tfstate` keys in
the per-environment bucket). Decomposed multi-state (network/data/compute
separate) reduces blast radius but multiplies cross-state data-source
coupling — premature at pilot scale (8 modules, one apply unit, single
operator lane). Documented as a scale-tier evolution point, not a defect.

### IAM — dedicated terraform-runner policy, not deploy-role expansion

- Deploy role stays exactly as narrow as designed (ecr/ecs only) — the
  deploy act never needs state.
- Separate `terraform-runner` role (or policy on the same OIDC trust with
  distinct session naming) scoped: s3 Get/Put/Delete on
  `arn:aws:s3:::<bucket>/<env>.tfstate*` only, ListBucket on the bucket with
  prefix condition, KMS encrypt/decrypt on the state key only. NO object
  access to documents buckets; no versioning-delete (state corruption
  recovery is via versioned history — deletion of versions is not an
  operational need at pilot).
- GitHub environment protection rules provide the human-approval boundary
  for production applies — the OIDC sub-claim already constrains to
  environment-scoped runs (verified in aws-bootstrap).

### Recovery and honesty notes

- Versioning is the corruption recovery mechanism; restore procedure is a
  runbook item (copy prior version to current) — belongs in WS7 drill scope.
- State contains no secrets by design review mandate: sensitive vars are
  write-only inputs, but outputs CAN leak — a plan-output review item for
  the implementation increment.
- Nothing here is cloud-verified; classification: **Designed**. Local
  validation path: terraform init against a localstack-s3 or a scratch real
  bucket post-owner-approval.

## Cost impact

Negligible: one bucket (~zero GB), one KMS key ($1/mo — the only real line
item), no DynamoDB. Inside budget envelope.

## Next increments

1. arman review of this design + T-2 tree-change recommendation
2. Implementation: bootstrap root module + aws-storage surgery (bucket
   resource → data source) once review passes
3. aws-compute/aws-data review pass (continuing module review duty)
