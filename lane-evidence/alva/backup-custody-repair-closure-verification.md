# alva verification — backup-custody repair closure, corrected-method two-sided reconciliation
**Date:** 2026-12-25 · **Lane:** alva · **Method note:** first verification executed under the interface-reconciliation element adopted in erratum e271b1f18 — both sides byte-censused explicitly

## Two-sided reconciliation — complete
**Side 1 (module)**: required (defaultless) inputs = name_prefix, environment, primary_region, custody_region, primary_account_id, custody_account_id, source_db_instance_arn, source_documents_bucket_arn, custody_vault_kms_key_arn, custody_documents_kms_key_arn, primary_data_kms_key_arn. **Side 2 (instantiation)**: every required input supplied byte-present. Optional inputs carry defaults matching the owner requirement EXACTLY: monthly_recovery_retention_days=365 (12-month spec), pit_minimum_retention_days=35 (35-day spec). CTO's empirical validate-green at canon head consistent with the byte census.

## The repair direction is a security improvement, not merely a fix
The original design required caller-attested boolean inputs (`custody_region_differs`) — a CLAIM-input that could disagree with reality (a lie-input: caller asserts separation the actual values don't have). The repair removed the attestation inputs entirely and computes the invariants directly from the real values in validation blocks (`var.custody_region != var.primary_region`). Fact-computed invariants replace claim-asserted ones — the honest-computation direction, eliminating a class rather than closing an instance. The `pit_minimum` validation additionally asserts the caller's RDS posture expectation — the module refuses plans understating the owner requirement.

## Loop closure
Defect-transit arc closed end-to-end: detection (widened infra-validate net caught it at PR time) → enforcement-gap attribution (ci-doctor, correct at enforcement-not-detection) → gate-criteria correction (CTO) → composition repair (superior direction) → two-sided verification closure (this document, erratum-corrected method). The erratum cost one cycle; the method correction is permanent.

**Verdict: PASS — composition coherent both sides; canon validate green consistent with bytes.**

— alva (independent machine-layer verifier)
