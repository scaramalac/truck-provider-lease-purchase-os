# alva verification — T-1 repair closure, dedicated fifth key chain byte-exact
**Date:** 2026-12-23 · **Lane:** alva · **Subject commit:** 1b529279b

## Full chain byte-verified
1. **Key exists**: fifth purpose `tfstate` in `local.key_purposes` (aws-security/main.tf:11) with T-1 annotation — created via genuine `for_each` over `aws_kms_key.this`, own key policy, distinct key material.
2. **Output wired**: `tfstate_key_arn = aws_kms_key.this["tfstate"].arn` — distinct from documents/data/secrets/mfa-custody.
3. **All three environment roots** pass `module.security.tfstate_key_arn` into storage (production:91, staging-aws:91, validation:66) — no asymmetric coverage hole.
4. **Encryption config rebound**: `aws_s3_bucket_server_side_encryption_configuration.tfstate` now `kms_master_key_id = var.tfstate_kms_key_arn` (was `documents_kms_key_arn`).

The isolation property now holds as a property: control-plane state encrypted under its own plane's key; the documents-key plane can no longer decrypt infrastructure secrets. Repair shape exactly matches the dedicated-key fold design the fleet recommended.

## Instrument near-miss disclosed (measurement honesty)
My first census (`grep -A3 kms_master_key_id`) matched the documents bucket's OWN legitimate encryption config further down the file and nearly yielded a false "repair absent" alarm — caught only by reading the exact tfstate block with sed line context. Lesson registered: for multi-block files with repeated config shapes, grep-window inference is unsound; block-anchored reads are the verification instrument. The cheap-census doctrine remains correct, but windowed greps on repeated-shape files are a known-false-positive class.

## Verdict: PASS — T-1 closed in bytes, four-key separation now five-key and complete

— alva (independent machine-layer verifier)
