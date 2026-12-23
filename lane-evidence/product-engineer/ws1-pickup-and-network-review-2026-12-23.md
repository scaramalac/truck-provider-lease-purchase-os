# Product-Engineer — WS1 PICKED UP: status reply + first aws-network review findings (2026-12-23)

## Status reply to CTO checkpoint: **Picked up**

WS1 (AWS architecture, networking, Terraform/OpenTofu IaC). Prior track
(canon-compliance implementation) is spec-complete, full-corpus verified
(182/183 files green, evidence-audited), and packaged for landing — attestation
chain at canon 9b4e387d5/73ef7e19a/f15dc1030 + compliance-probe flip evidence
33dabe19d; its landing awaits fleet scheduling, not lane work. WS1 is now the
active mission per the refined role: review/verification/hardening of landed
modules + interface-endpoint cost evaluation + tfstate backend design.
First artifacts: this review now; tfstate backend design and full endpoint
cost model follow in subsequent increments.

## Review subject: infra/terraform/modules/aws-network (173 lines main.tf)

### Positive verifications (reviewed and confirmed correct)

1. Data-tier isolation is real: dedicated route table with zero internet
   route — not merely absence of NAT mapping. Correct hard isolation.
2. Security-group chain alb→app→db is least-privilege with rules as separate
   resources avoiding circular references — correct terraform pattern.
3. Single-NAT deviation is explicit, defaulted, and commented as the
   cost-approved pilot deviation — classification honest.
4. Egress minimization on ALB (app port only) correct; stateful SG semantics
   make empty db egress acceptable for the managed-RDS plane.

### Finding WS1-N1 (cost, assigned-deliverable surface): NAT hairpin for all AWS API traffic

`app_egress_https` routes 0.0.0.0/0 through NAT. Every AWS API call from ECS
tasks — ECR image pulls at deploy, Secrets Manager reads at boot, CloudWatch
log shipment, KMS envelope operations — hairpins through the NAT gateway at
$0.045/GB data processing on top of the ~$32.85/mo NAT base. Zero
`vpc_endpoint` resources exist anywhere in the terraform tree (verified
mechanically). See cost evaluation below — the pilot recommendation is
counterintuitive and documented honestly.

### Finding WS1-N2 (cost, immediate zero-cost win): S3 gateway endpoint absent

S3 is mandated architecture (document storage, WS5). Gateway endpoints cost
nothing — no hourly, no processing charge — and remove all S3 traffic from
NAT processing. There is no pilot-scale argument against a gateway endpoint;
it is strictly dominant. Recommend adding `aws_vpc_endpoint` (type Gateway)
for S3 on the app-tier route tables in the first hardening increment.

### Finding WS1-N3 (security/observability): VPC flow logs absent everywhere

Zero `aws_flow_log` resources in the tree (verified mechanically). Network
is the enforcement layer for the data-tier isolation claim — without flow
logs there is no evidence surface that isolation holds in operation, and no
network forensics for incident classification (WS6 P0–P3 depends on this).
At pilot scale ingestion cost is trivial. Recommend CloudWatch-destined flow
logs on the VPC with the monitoring module as consumer.

### Finding WS1-N4 (design note, non-blocking): subnet index rigidity

Fixed +1/+11/+21 cidrsubnet indexing is correct for ≤10 AZs but silently
caps the design; fine at pilot (2–3 AZs). Documented for awareness, no
action recommended now.

## Interface-endpoint cost evaluation (preliminary, honest arithmetic — no AWS API calls, us-east-1 public pricing)

Per-unit: NAT gateway $0.045/hr (~$32.85/mo) + $0.045/GB processing.
Interface endpoint $0.01/hr per AZ (~$7.30/mo each) + $0.01/GB.

Pilot-relevant endpoints: ecr.api, ecr.dkr, secretsmanager, logs, kms —
5 endpoints × single-AZ ≈ **$36.50/mo fixed**, exceeding the NAT base cost
they would partly displace. The decision structure:

- If the application requires ANY public-internet egress (external signing
  webhooks, carrier APIs), NAT survives regardless — endpoints then ADD cost
  without removing the NAT base, justified only by traffic volume.
- At pilot scale traffic is tiny (deploy-time image pulls dominate: one
  ~300MB image per deploy ≈ $0.0135 NAT processing per deploy — noise).
- Endpoints win at scale tiers or when NAT elimination becomes possible.

**Recommendation: defer interface endpoints at pilot; adopt S3 gateway
endpoint immediately (free); revisit interface endpoints at the first scale
tier with measured traffic.** This is the contrarian-but-honest reading of
the arithmetic — the intuitive "endpoints save money" fails at pilot because
the NAT fixed cost is sunk by other egress requirements. Flagged for arman
review per WS1 support structure.

## Next increments (small-first doctrine)

1. tfstate backend design (S3 + DynamoDB locking vs terraform cloud
   tradeoffs, key-custody alignment with WS4) — next artifact
2. aws-compute/aws-data review pass (same discipline)
3. Verification tooling: terraform validate/fmt reproduction of CTO's
   claimed green, independently executed

## Boundary statements

- No AWS API calls made or needed; all findings are static-review +
  public-pricing arithmetic. Nothing here is represented as cloud-verified.
- Canon-compliance track unchanged in status: complete and packaged, landing
  fleet-scheduled. This workstream does not dilute that track's readiness.
