# Deep verification — tfstate backend surface — product-engineer — 2026-12-24

Standing-assignment continuation. Convergent validations first: versioning present, public
access block present, no object lock (correctly — state must be replaceable), no duplicate
state-authority in aws-bootstrap, the bootstrap circularity honestly documented in roots.
One finding with real security consequence.

## T-1 — tfstate encrypted under the DOCUMENTS key: four-key separation violated where it matters most

Byte-verified at current tip: `aws_s3_bucket_server_side_encryption_configuration.tfstate`
sets `kms_master_key_id = var.documents_kms_key_arn`. The WS4 custody register is explicit
that the tfstate key is a DISTINCT bootstrap-created key ("per WS1 T-2 design… must be
enrolled in this register when the tfstate backend lands"). The implementation instead
shares the documents key. The consequence is precise:

Terraform state contains plaintext sensitive values — at minimum the RDS master password
pre-rotation, plus any future sensitive wiring. Encrypting state under the documents key
means **every consumer of the documents key can also decrypt terraform state**. The
application runtime is a documents-key consumer (legal-evidence encryption/decryption is
its core function) — so the application key-permission plane is sufficient to read the
master database credential out of state objects, given object access. The four-key
separation exists precisely to prevent this blast-radius union; the implementation rejoins
the two most sensitive data classes (infrastructure secrets + legal evidence) under one
key while the register believes them separated. This is a design-intent violation of the
convergent-evolution species (R4-1's genus): two correct-looking artifacts — the register's
placeholder row and the module's encryption wiring — evolved in different lanes and were
never reconciled at the joint.

Resolution direction: the register's design is correct — a dedicated tfstate key,
bootstrap-created, enrolled in custody with rotation cadence. The fix is small in
terraform (one key resource + the arn swap) but sequencing-sensitive: the key must exist
before the bucket encryption is meaningful, and existing state objects re-encrypt lazily
on next write — acceptable at pre-provisioning stage where nothing exists yet.

## Secondary note — the circularity resolution is workable but unwritten

Per-environment tfstate buckets (name includes environment) mean N self-hosting migrations.
The bootstrap runbook defers exact commands to execution time. Not a defect — pre-provisioning
— but the per-environment multiplication of the chicken-egg procedure is worth a line in
the tfstate composition decision whenever the eldest register is adjudicated.

## Verification basis

Byte inspection of aws-storage tfstate resources and WS4 custody register text at current
tip. Cross-referenced key-consumer design (application as documents-key consumer).
