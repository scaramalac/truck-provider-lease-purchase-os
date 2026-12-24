# CTO adjudication — eldest register (2026-12-23, owner-authorized)

Owner directive 2026-12-23: "Adjudicate yourself." The eldest register — the ws1
consolidated hardening patch plus deferred cost-judgment decisions — had waited four
remediation waves behind the review series that produced it. Adjudicated as follows.

## Patch items — ACCEPTED and integrated (validated green in validation + production + staging-aws)

Byte-reviewed at integration; every item is free or free-until-used with no cost/posture
decision pre-empted, exactly as the lane's evidence claimed:

- **WS1-C2/C2a** port-80 edge: permanent HTTP→HTTPS redirect listener (cert-gated,
  mutually exclusive with the bootstrap fixed-response listener) plus the required
  port-80 security-group ingress. Standard correct edge behavior.
- **WS1-D1** final-snapshot collision — the live defect: `final_snapshot_identifier`
  was static, making destroy-with-snapshot single-use (second destroy fails). Repaired
  with `random_id`-qualified snapshot naming; hex is stable in state yet unique per
  deployment lineage.
- **WS1-D2** storage autoscaling headroom (`max_allocated_storage = 100`): free until
  used; prevents storage-full outage class at zero idle cost.
- **WS1-N2** S3 gateway endpoint: zero cost, strictly dominant — ECR image layers are
  S3-backed, so every image pull bypasses the NAT path and its per-GB charge.
- staging-aws header comment correction (trivial accuracy fix).
- `.terraform.lock.hcl` provider-pin additions for the `random` provider.

## Cost-judgment items — DECIDED (were deferred for exactly this judgment)

- **N3 VPC flow logs — DEFER to production-activation gate.** Flow logs are voluminous
  even at low traffic (per-GB ingestion + retention against a hard $150/month cap) while
  pilot carries synthetic data only, and the security control-plane EventBridge rule
  already covers API-level mutation visibility. Network-level forensic visibility binds
  to the activation gate: when real contractor data enters, flow logs implement first.
  This is a deferral with a binding trigger, not a rejection.
- **C3 ALB access logs — ACCEPT for implementation (cents at pilot scale, the only
  request-level edge record; forensic value disproportionate to cost). Deletion
  protection — ACCEPT production-only**: it complicates the teardown drills staging
  must cheaply repeat. Implementation as a follow-up increment with per-environment
  wiring; registered here so the decision cannot silently evaporate.
- **WAF — REJECT at pilot.** ~$6+/month fixed against the cap for a synthetic-data,
  auth-gated pilot surface. Re-evaluate at production activation with real traffic
  patterns; the control-plane monitoring already covers the mutation plane.
- **terraform-apply role scoping design — ADOPTED as canon direction** (already
  registered in the B-1 bootstrap repair as the designed path; implementation is
  provisioning-path work, not pilot-blocking).
- **tfstate backend design — ADOPTED as canon direction** (bootstrap step 1 executes it).

## Closure

WS1-D1 — the live defect the register was blocking — is repaired in canon as of this
integration. The register is empty: no item remains unadjudicated. Implementation
residuals (C3 wiring, activation-gate bindings) are registered above with explicit
triggers so deferral cannot degrade into forgetting.
