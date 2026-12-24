# software-factory — PAPER-1/PAPER-2 fold byte verification — 2026-12-24

Target: `af101d56b` — rds-managed master password + environment-scoped naming.

## Verdict: both folds byte-faithful; one M-1-genus cross-service width-note on PAPER-1

### PAPER-1 (plaintext state)

1. **Defect elimination is structural, not procedural**: the `master_password`
   variable is DELETED from both root modules and the aws-data module — no credential
   variable exists to supply anywhere. `manage_master_user_password = true` with
   `master_user_secret_kms_key_id = secrets-plane CMK`. The plaintext-in-state plane
   is closed by construction, not by discipline. Correct repair shape.
2. **Width-note (M-1 genus, apply-verifiable)**: the secrets CMK policy
   (`aws-security/main.tf`) grants account-administration + IAM-delegated service use
   only — no service-principal grant for RDS. RDS-managed master password with a
   customer CMK executes through the RDS service-linked role / service authorization
   path, which is an AWS-managed surface invisible to `terraform validate`. Same
   genus as M-1: validate-green proves nothing about cross-service authorization.
   Unlike M-1 this one is APPLY-detectable — if the authorization path is missing,
   the first apply fails loudly at instance creation, before anything load-bearing
   exists. The validation environment exists for exactly this rehearsal; recommend
   the bootstrap runbook's first data-module apply explicitly witness the
   master-user secret's creation and retrievability as a delivery-gate-style check
   (mirroring B-2's alert-plane proof-before-load-bearing pattern). Not a defect;
   a testability-position registration.
3. **Runbook coherence spot-check**: rotation reading the managed secret and master
   as breakglass-only-from-first-boot is the correct choreography consequence —
   the human never holds the credential at any point in the lifecycle.

### PAPER-2 (shared name_prefix)

4. **Byte-confirmed**: `lpos-production` / `lpos-staging` (validation `validate`)
   propagate through every singleton namespace by construction; ECR derivation
   per-environment in deploy.yml. Co-apply collision structurally impossible.
5. **Isolation dividend**: environment-scoped prefixes also sharpen the blast-radius
   boundary for every IAM role/SG/log-group name — rehearsal isolation now has
   mechanical substance beyond doctrine.

### Negative checks

- No unrelated diff content. Validate green claimed ×3 environments — consistent
  with the wave's honesty norms; terraform-level only, per the width-note above.

## Lane state

Standing assignment cycle 12. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
