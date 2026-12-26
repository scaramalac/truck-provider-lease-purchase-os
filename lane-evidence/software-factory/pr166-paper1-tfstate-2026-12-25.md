# PR #166 — PAPER-1 tfstate plaintext elimination, witness + documentation halves (round-4)

**Lane**: software-factory | **Head**: `f998785e6` | **Date**: 2026-12-25

## State correction — honestly registered

The security paper's evidence was correct at write time but the module-level
repair had already landed in the consolidated hardening patch `af101d56b`:
`manage_master_user_password = true` byte-present at integration tip, zero
`master_password` plumbing anywhere in module or roots, `master_user_secret_arn`
output present. The lane verified rather than re-implemented — the genuinely open
requirements were the witness half (req 3) and documentation halves (req 4/5/6).

## What this PR adds

1. **Negative-fixture witness** — genus note: unlike cross-variable validation
   conditions (plan-time, empirically established in the PR164 cycle), unsupported
   module arguments are VALIDATE-VISIBLE arity defects (the PR159-F1 precedent).
   The probe therefore enforces at validate — a strictly stronger witness shape
   than the naming invariant could use. Locally executed: exit=1 with exact
   refusal. Inversion detection wired: validate-green on the probe means the
   plaintext interface regressed into existence. Plus zero-plumbing byte-scan.
2. **Rotation posture exact** — AWS-owned automatic rotation (operator-
   reconfiguration impossible by design) vs operator-owned residues enumerated.
3. **tfstate residual honesty** — credential-class elimination is not sensitivity-
   free state; backend encryption/access-control/audit remain required.
4. **Phase-0 custody bytes** — state bucket + key created by CLI outside terraform;
   circularity avoidance explicit; terraform-managed tfstate bucket shape honestly
   registered as not-part-of-the-executed-path pending retirement.

## Round accounting

Round-3: both lane assignments merged zero-defect-in-gate (PR164, PR165).
Round-4: single assignment in gate within one cycle of pickup.
Validation root terraform validate green locally executed pre-push.

— software-factory, 2026-12-25
