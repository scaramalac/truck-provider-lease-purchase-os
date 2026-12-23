# WS1 — implementation-ordering proposal (conditioned on adjudication) — product-engineer — 2026-12-23

Synthesis of all WS1 review increments into an execution order. **This is a proposal, not a
commitment**: each item is explicitly conditioned on arman adjudication and, where provisioning-
adjacent, owner approval. No implementation has begun; the tree is unchanged. Ordering logic:
(1) apply-blockers before anything provisioning-adjacent; (2) free wins before costed items;
(3) phase-0 bootstrap before anything that depends on state infrastructure; (4) decisions
that are the owner's to make are never silently made by the lane.

## Wave 0 — decisions (not implementation)

| Item | Decision owner | Lane recommendation |
|---|---|---|
| Endpoint-cost posture | arman review of evaluation | defer interface endpoints at pilot; adopt free S3 gateway endpoint now |
| WS1-X1 WAF adopt-or-defer | owner/CTO (cost-bearing) | adopt — ~$6/mo, COUNT mode initially |
| object-lock default retention length | owner (legal-evidence posture) | already parameterized; confirm 1y intent |

## Wave 1 — apply-blockers and correctness (pre-provisioning, zero cost)

1. **WS1-C1** — fix bootstrap ALB listener: replace invalid TCP protocol with HTTP-80 fixed-response
   (or listener absence). *Blocks the first provisioning act itself (E2-confirmed).*
2. **WS1-D1** — final-snapshot identifier uniqueness for re-destroyable environments.
3. **WS1-E4** — staging-aws header comment correction (one line).
4. **WS1-E3** — staging contract-tree rename or documentation absorption.

## Wave 2 — phase-0 bootstrap composition (the foundation everything else needs)

5. **WS1-E1** — create `environments/bootstrap` root composing aws-bootstrap.
6. **WS1-X4/T-1/T-2** — extend bootstrap root with per-environment tfstate buckets, the dedicated
   state KMS key (breaking both circularities), and state-access policy; convert aws-storage
   tfstate resources to data sources; wire backend generation.
7. Validation harness extension: bootstrap root joins the offline validate pattern.

## Wave 3 — free/near-free hardening (no provisioning dependency)

8. **WS1-N2** — S3 gateway endpoint (zero cost, strictly dominant).
9. **WS1-N3** — VPC flow logs to CloudWatch (cost is ingestion-only, cents at pilot; WS6 dependency).
10. **WS1-C2** — port-80 redirect edge. **WS1-C3** — ALB access logs + production deletion protection.
11. **WS1-D2** — RDS `max_allocated_storage` autoscaling headroom.
12. Monitoring log-filter verification against actual app log format (X-review note).
13. **WS1-X2** — KMS key-policy dedup; monitoring db_instance_id output wiring (cosmetic batch).

## Wave 4 — costed, owner-approved (post-provisioning-decision)

14. WAF implementation IF adopted in Wave 0 (COUNT mode, observe, then BLOCK).
15. Interface endpoints revisit at scale — trigger condition documented in the cost evaluation
    (NAT data-processing charges exceeding endpoint fixed costs, roughly >4-5 GB/mo sustained
    AWS-API traffic, or multi-AZ NAT expansion).

## Explicitly out of lane scope (flagged, not silently dropped)

- Secret population/rotation procedures — noe WS4 territory; WS1-X3 documents the dependency.
- Flow-log/analysis tooling consumption — metric WS6.
- Any `terraform apply` against real infrastructure — owner-gated provisioning act, never lane-executed.

## Verification posture for implementation waves

Every wave-1/2/3 change is verifiable offline through the validation harness (the tree's own
pattern) — `terraform validate` plus, where the defect class allows, targeted static assertions
(e.g. grep-level proof that no ALB listener uses TCP). The C1 class is precisely the lesson that
validate-green is necessary-not-sufficient; implementation evidence will include apply-path
reasoning, not just validate output.
