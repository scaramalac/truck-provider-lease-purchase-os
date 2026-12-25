# Backup-Custody Separation — Implementable Design (round-2 reallocated assignment 4)

Status: design + validation-harness implementation complete; provisioning-gated residue honestly marked.
Date: 2026-12-25. Author: software-factory.

## Requirement decomposition

Owner requirement: independent/protected backup custody — 35-day point-in-time recovery,
monthly recovery points retained 12 months, coordinated document/database recovery.
"Independent/protected" means the backup copy must survive compromise of the primary
credential plane: different account, different region, different key plane.

## Layer architecture

| layer | mechanism | retention | custody plane |
|---|---|---|---|
| PITR | RDS automated backups (already configured: `backup_retention_period`, windowed) | >= 35 days | primary (point-in-time operational recovery) |
| monthly recovery points | AWS Backup plan `monthly-recovery-points` targeting the primary-plane operational vault, copy action INTO the custody vault (target and destination must differ � copy-into-self is invalid architecture) | >= 365 days both sides | origin: primary operational vault; copy: custody vault |
| document custody | S3 cross-region replication shape (expressed; activates at provisioning) | continuous | custody account/region |
| custody invariants | module variable validations + validation-root check block | n/a | machine-asserted |

## The machine-asserted invariant set (the core deliverable)

The module interface refuses custody configurations inside the blast radius at
validate/plan time — enforcement by interface, not review vigilance:

1. **account separation**: `custody_account_id != primary_account_id` — same-account
   copies die with primary credential compromise
2. **region separation**: `custody_region != primary_region` — regional loss must not
   take both copies
3. **key-plane separation**: custody vault/documents KMS keys must differ from the
   primary data key — a shared key decrypts both copies under one compromise
4. **retention floors**: monthly >= 365 days, PIT expectation >= 35 days

Enforcement is two-layer by construction: variable validations refuse false INPUTS;
the validation root's check block reads the invariant set back out of module outputs —
tampering with the WIRING rather than the inputs surfaces there. terraform >= 1.9
cross-variable validation is the enabling mechanism (pinned in all roots).

## Provisioning-gated residue (honest registry — nothing here pretends to be live)

1. **The custody account does not exist.** Owner-gated organizational provisioning.
   Until it exists the module instantiates only in the validation harness with
   synthetic values (`111111111111`/`222222222222`, synthetic key ARNs).
2. **Cross-account KMS keys** are created in the custody account at provisioning.
3. **Vault lock** (immutability enforcement on the custody vault) activates at
   provisioning — it requires a real vault and a governance decision on lockout
   windows; expressed as design direction, not yet wired.
4. **S3 replication destination bucket** lives in the custody account; the
   replication configuration on the source bucket wires when it exists.
5. **`aws_db_instance_automated_backups_replication`** requires a destination-region
   provider in the instantiating root — wiring shape noted, activates with custody
   provider configuration.
6. **Organizational SCPs** preventing custody-plane deletion by primary-plane
   principals are the strong-form completion — documented direction, provisioning-gated.

## Coordinated recovery composition

The custody layer composes with the documented local coordinated recovery validation
(BACKUP_RESTORE.md) — restore ordering doctrine (database first, documents second,
cross-referential coherence last, evidence last) applies unchanged to custody restores.
The custody copy of document objects retains object-lock compliance retention because
replication preserves object-lock metadata when the destination bucket is
object-lock-enabled (destination posture requirement, registered for provisioning).

## What this design does NOT do

No real infrastructure is created. No weakening of any existing control. The module
is not yet instantiated in production/staging roots — doing so before the custody
account exists would produce plan-time failure (correctly), and the instantiation
ordering is provisioning-follow-on work.
