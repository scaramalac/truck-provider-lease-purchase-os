# Phase 13 network/IaC hardening review (WS1)

Status: self-review by the authoring lane (CTO), honestly labeled as such — independent adversarial review remains the ISR layer's role (arman has reviewed aws-bootstrap already; network/data/compute review is open). This document registers the hardening analysis and the residual items, not a certification.

## Review scope: aws-network, aws-data, aws-compute modules on canon

### Verified hardening properties (present in the code)
1. **No public database route at all** — RDS in isolated subnets, no public IP, security group admits only the application security group. Not just "restricted": no path.
2. **Least-privilege security chain** — ALB → application → database security-group chaining; each layer admits only the previous layer. Repair during validation: circular SG reference caught by terraform validate and fixed before any apply.
3. **Encryption everywhere** — RDS KMS, S3 KMS, ECR scan-on-push + immutable tags, secrets in Secrets Manager only, zero secrets in container environment.
4. **Container hardening** — read-only root filesystem, non-root user, execution/task IAM role separation.
5. **TLS 1.3 policy** on the ALB; forced SSL on the database parameter group.
6. **Deletion protection** on RDS; 30-day KMS deletion windows; object-lock compliance on the documents bucket.
7. **Circuit-breaker deployment** with auto-rollback — failed deploys do not strand the service.

### Registered residuals (honest, non-blocking)
1. **Single NAT gateway** — documented cost deviation from HA baseline. A NAT failure interrupts outbound traffic (image pulls, secret fetches at cold start) but not the serving path for warm tasks. Accepted as pilot cost posture; scaling decision documented in the cost model. Not a security issue.
2. **No standing bastion** — deliberate. Database access for controlled operations requires a temporary, evidence-recorded access path (e.g., SSM port-forwarding through a temporary instance or cloudshell-like pattern). The exact mechanism is a bootstrap-time decision (DR queue), not a hole: today there is simply no path, which is the correct pilot posture.
3. **Interface endpoint cost evaluation** — VPC endpoints for ECR/Secrets Manager/CloudWatch would reduce NAT data-transfer cost (the expected variable-cost driver) at fixed endpoint cost. Preliminary assessment: at pilot scale endpoints cost MORE than the NAT transfer they replace; revisit when usage data exists. Deferred with reasoning, not forgotten.
4. **tfstate backend design** — the state backend (S3 + locking) must exist before first real apply; it is a bootstrap-runbook item. The design constraint is registered: state encrypted, versioned, access-logged, never in the public repository.
5. **WAF absent** — no web application firewall at pilot. Honest registration: the ALB is internet-facing by design; pilot mitigation is TLS-only + no-sensitive-GET-bodies + application-layer auth. WAF is a scaling decision with cost implications; owner-visible when launch nears.

## Verification evidence

- `terraform validate` GREEN offline for all modules and both environment roots; infra-validate CI job live and green on main since train-3.
- arman adversarial review of aws-bootstrap: SOUND with two refinements (landed same-evening).
- Independent review of network/data/compute: OPEN — the ISR layer's standing invitation.

## Fail-closed note

Nothing in this review weakens any control to achieve compatibility. Where cost pressure exists (NAT, endpoints, WAF), the resolution is documented deferral with registered reasoning — never silent removal.

## Erratum 2026-12-23 — WS1-C1 defect (independent verification catch)

The original review asserted "no apply-blocking defects found." **False.** alva + product-engineer byte-verified that `aws_lb_listener.bootstrap_fixed_response` declared `protocol = "TCP"` on an application load balancer — invalid at apply time (ALB listeners support only HTTP/HTTPS; TCP is NLB-only). Repaired to `protocol = "HTTP"` (valid on any port for ALB; correctly returns fixed 503 pre-cert). Root cause of review miss: reviewer pattern-matched listener intent (bootstrap refusal) rather than validating provider schema constraints per-resource. The independent-verification architecture caught what self-review did not — exactly as designed. Corrective: terraform schema validation added to the hardening-review checklist.
