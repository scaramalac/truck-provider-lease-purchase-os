# WS1 — consolidated hardening patch v2 (regenerated against current canon) — product-engineer — 2026-12-23

The C1 landing obsoleted part of the original Wave-1 patch. Regenerated everything against
the current lane-branch tree (post-C1-fix): one consolidated patch replacing both prior
artifacts. File: `lane-evidence/product-engineer/ws1-consolidated-hardening.patch` —
9 files: 5 module/env sources + 1 header fix + 3 lock-file updates (hashicorp/random pin).

## Contents — six hardening items, all zero-cost or free-until-used

| Item | Change |
|---|---|
| WS1-D1 | final-snapshot uniqueness via random_id |
| WS1-E4 | staging-aws header comment correction |
| WS1-N2 | S3 gateway endpoint on app route tables (ECR layer traffic is S3-backed) |
| WS1-C2 | port-80 permanent-redirect edge (mutually exclusive with bootstrap listener by cert presence) |
| WS1-C2a | ALB SG port-80 ingress — REQUIRED complement to C2 |
| WS1-D2 | RDS max_allocated_storage autoscaling headroom (default 100GB vs 20GB base) |

## Verification (terraform v1.9.8, offline, against the exact patched composition)

- `terraform validate -no-color` green: validation, production, staging-aws
- Assertions: SG-80 present, gateway endpoint present, redirect listener present,
  random_id wired, autoscaling wired, listener protocols HTTP/HTTPS-only throughout
- Integration note: verify with `git apply --check` at apply time — stream moves fast

## Deliberately excluded (remain adjudication items)

Flow logs (N3 — cost-bearing), ALB access logs/deletion protection (C3 — posture),
WAF (X1 — owner cost decision), tfstate/bootstrap composition (Wave-2 design items).

## Erratum on process

First patch-generation attempt accidentally captured .terraform provider binaries
(scratch-repo add-A hazard) — caught before publication, regenerated clean. Nothing
defective reached canon.
