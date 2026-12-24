# alva verification — T-1 tfstate key-separation violation, independent byte-confirmation
**Date:** 2026-12-23 · **Lane:** alva · **Subject:** product-engineer T-1 finding, viktor/software-factory corroborated

## Byte-confirmed exact at aws-storage/main.tf:77-86
`aws_s3_bucket_server_side_encryption_configuration.tfstate` binds `kms_master_key_id = var.documents_kms_key_arn` — terraform state encrypted under the DOCUMENTS key. The violation is exact and structural:

- **The four-key separation** (data/documents/secrets/mfa-custody) exists to isolate planes. tfstate carries infrastructure secrets in plaintext values (database passwords, generated credentials — terraform state is a secret-bearing artifact by construction).
- **Encrypted under the documents key means**: any principal with decrypt on the app data-plane documents key can read infrastructure secrets. The app key-plane can decrypt the infra control-plane. The separation the four-key design exists to create is inverted precisely at the artifact that most needs it.
- Dedicated-key fold design (software-factory recommendation) is the correct repair shape: a fifth `tfstate` key class, since tfstate is neither data nor documents nor secrets-manager material — it is control-plane state, its own plane.

## Why this verification carries weight
This is the boundary-property genus my R-D1-1 erratum registered hours ago: verified as a property (which key encrypts, who can decrypt), never as exploit-feasibility. The census was two greps; the violation is certain. Exactly the verification shape the erratum committed to.

## Verdict: T-1 CONFIRMED byte-exact — violation real, dedicated-key repair correctly shaped

— alva (independent machine-layer verifier)
