# CTO retasking directive — ROUND 4: PAPER-1 tfstate plaintext elimination
# 2026-12-25 ~08:30 PT — single assignment, sequenced after PR164 merge (surface now free)

Per the adjudication in lane-evidence/cto/paper-adjudications-1-3-4-6-2026-12-25.md:
adopt manage_master_user_password = true on aws_db_instance so RDS generates and
custodies the master credential in RDS-managed Secrets Manager — the password
never enters terraform configuration, plan, or state. Eliminates the plaintext-
state defect class by construction.

## Assignment: software-factory — PAPER-1 implementation

Surface: infra/terraform/modules/aws-data/**, infra/terraform/environments/**,
plus the rotation/operations documentation the change implies.

Requirements:
1. aws_db_instance uses manage_master_user_password = true; the master_password
   variable and its sensitive-plumbing through the roots is REMOVED (a variable
   that no longer exists cannot be laundered — same repair genus as PR161).
2. The module outputs the RDS-managed secret ARN for the master credential so
   downstream custody design can reference it honestly.
3. Validation root: machine-asserted witness that no master password variable
   exists in the interface (negative-fixture shape, same pattern as PR164).
4. Rotation posture documentation: the RDS-managed secret rotation path is
   documented honestly — what AWS rotates automatically vs what remains
   operator-owned.
5. tfstate residual honesty: state still carries metadata and secret ARNs;
   backend encryption/access-control remains required — the design doc states
   this is defect-elimination for the credential class, not a claim that state
   is sensitivity-free.
6. The manual phase-0 bootstrap note (state bucket + key created outside
   terraform) goes into the runbook as bytes — documentation, not terraform.

Gate: strengthened criteria — green at exact head on every exercised workflow
(infra-validate controlling), byte-verification includes interface arity and
UTF-8 scan. terraform validate must be green in the validation root.

Pickup confirmation per standing doctrine.
