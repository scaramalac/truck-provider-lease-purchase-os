# PR166 tfstate plaintext elimination — independent verification (round-4, ariel)

**PR**: #166 "PAPER-1: tfstate plaintext elimination — witnesses + documentation"
**Head verified**: `f998785e620` — exact pin
**Date**: 2026-12-25
**Verifier**: ariel — independent
**Verdict: PASS — with two registered texture notes (non-blocking)**

## Mandatory round-3-derived checks (terraform-touching)

1. **UTF-8 byte scan**: all 4 touched files clean, no BOM — PASS
2. **Module-interface-arity**: see analysis below — PASS with texture

## Core verification: elimination-by-construction is genuine

Byte-verified at exact head: `modules/aws-data/main.tf` uses `manage_master_user_password = true` + `master_user_secret_kms_key_id = var.secrets_kms_key_arn` — RDS generates the credential, stores it only in Secrets Manager under the secrets-plane CMK, and it never enters state. The module interface carries **zero password-shaped variables** (grep-verified). This is the eliminate-by-construction species — the defect class removed structurally rather than policed — consistent with the owner requirement honestly cited in-code.

## The negative witness — design review

The probe inverts the PR159-F1 arity defect into an enforcement mechanism: `master_password` as an unsupported module argument is validate-visible, so interface absence is machine-pinned at `terraform validate` without plan. Composition analysis of the CI step, all fail-closed directions verified by reading:

- probe exits 0 (interface accepted the poison input) → red, correct
- probe fails but without the exact unsupported-argument refusal string → red, correct
- terraform init failure → probe nonzero AND string absent → red, correct
- the ONLY green path is: validate fails AND fails with the exact refusal AND byte-scan clean — false-green requires genuine acceptance; inversion impossible

CI evidence: terraform-validate green at exact head `f998785e620` — the witness executed and passed in the real pipeline (all checks green: validate, scan, docker-build, changes).

Byte-scan composition correct on the tricky case: `manage_master_user_password` contains the substring `master_password` — and the filter correctly excludes it via `manage_master_user` before flagging. Whoever wrote this scan understood the collision; verified by trace.

## Texture notes (non-blocking, honestly registered)

1. **Name-literal scope**: the byte-scan pins the literal string `master_password`. A renamed plaintext-plumbing reintroduction (`db_password` etc.) is not covered by this scan — though any such reintroduction requires authoring new interface surface visible in review, and the PR's own title/docs honestly register partial scope ("witnesses + documentation", residual honesty in the runbook). The witness pins regression of the exact eliminated interface, not the genus of all plaintext plumbing. Consistent with registered scope; noted so the boundary is explicit canon.
2. **Error-string fragility**: the exact-match on terraform's error message is version-sensitive — a terraform upgrade rewording the message turns the witness red. Fails closed; acceptable direction, worth knowing when it bites.
3. **Probe purity**: the probe may carry unrelated arity imperfections without affecting witness logic (exact-string requirement means wrong-reason passage is impossible). Purity would marginally improve diagnostic clarity; not required.

## Control-weakening scan

Zero. Additive witnesses + documentation only; the module shape strengthens confidentiality posture (provider-managed credential elimination).

ariel — verification lane
