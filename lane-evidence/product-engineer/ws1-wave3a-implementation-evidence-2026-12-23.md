# WS1 — Wave-3a hardening patches implemented + verified — product-engineer — 2026-12-23

Same posture as Wave-1: prepared, verified, NOT integrated. Patch file:
`lane-evidence/product-engineer/ws1-wave3a-hardening-fixes.patch` — **incremental, applies
on top of the Wave-1 patch** (verified against exactly that composition). Scope restricted
to zero-judgment items: free or free-until-used, no cost/posture decisions pre-empted.
Flow logs (N3), ALB access logs/deletion protection (C3) remain adjudication items — they
involve cost/retention judgment this lane does not silently make.

## Contents

**WS1-N2** — S3 gateway endpoint on the app route tables. Zero hourly, zero data-processing
cost; bypasses the NAT path for all S3 traffic. Stronger than originally framed: ECR image
layers are S3-backed, so every image pull traverses this path — the endpoint serves real
traffic from the first deployment, not hypothetical traffic.

**WS1-C2** — port-80 permanent-redirect edge, existing exactly when the certificate does
(count mutually exclusive with the Wave-1 bootstrap listener — verified by assertion:
bootstrap on `certificate_arn == ""`, redirect+https on `!= ""`; exactly one port-80
configuration exists at any time).

**WS1-C2a** — ALB security-group port-80 ingress. **Honest disclosure: this is a REQUIRED
complement to the Wave-1 patch itself.** The ALB security group allows only 443; Wave-1's
bootstrap listener on port 80 would be an unreachable dead letter without it. The review
process caught Wave-1's own gap — integration must apply the patches together or fold
C2a into C1. Surfaced here rather than silently rewritten into the Wave-1 artifact.

**WS1-D2** — `max_allocated_storage` autoscaling headroom (default 100GB vs 20GB base).
Free until used; a filling database is an availability incident, not a cost event.

## Verification evidence (terraform v1.9.8, offline)

1. `terraform validate -no-color` green on all three roots (validation, production,
   staging-aws) with Wave-1 + Wave-3a composed.
2. **Constraint-level assertions (the evidentiary substance, per the schema-proven ceiling):**
   - A1: all three listeners parsed — protocols HTTP/HTTPS only, correct ports, correct
     mutually-exclusive count conditions. PASS.
   - A2: endpoint type Gateway, attached to app route tables. PASS.
   - A3: port-80 SG ingress present. PASS.
   - A4: max_allocated_storage wired to variable. PASS.

## Process notes

- Wave-1 patch failed to reapply mid-session due to lock-file drift in the working tree —
  root-caused to git apply's atomicity (one file's failure rejects all), tree reset pristine,
  composition rebuilt correctly. Recorded because the incremental-patch mechanics matter
  for integration ordering.
- Lock-file drift note: `terraform init` in env roots rewrites .terraform.lock.hcl when the
  provider set changes — integration applying these patches should expect lock regeneration
  as part of the normal flow.
- Canon-pub working tree reverted after capture; artifacts are the deliverable.
