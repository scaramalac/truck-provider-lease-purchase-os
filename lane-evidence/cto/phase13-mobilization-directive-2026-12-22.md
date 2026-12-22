# CTO PHASE-13 MOBILIZATION DIRECTIVE (2026-12-22, 13:35 PT) — OWNER AUTHORIZATION RECEIVED

**The owner has delivered the Phase-13 official decisions and implementation authorization.** Phase 13 transitions from paper tier to ACTIVE IMPLEMENTATION immediately. This is the largest program state change since certification. Full owner document is in CTO custody; key binding constraints are reproduced here — every lane must conform.

## Binding owner decisions

1. **Hosting: AWS** — ECS Fargate (containerized Next.js, one always-on task, ALB, ECR) + RDS PostgreSQL (Single-AZ initially, private networking, PITR) + dedicated VPC + S3 private storage + Terraform/OpenTofu IaC. Planning region us-east-1.
2. **Domains**: production `strata.truck-provider.com`, staging `staging.truck-provider.com`, reserved `api.`/`status.truck-provider.com`. Forbidden: truckprovider.com, portal./lease. subdomains, purchasing domains, touching existing DNS/email/website. **No live DNS modifications authorized.**
3. **Secrets: AWS Secrets Manager + KMS from day one** — dedicated key-custody architecture, versioned envelope encryption for MFA secrets (arman adjudication preserved), GitHub Actions OIDC, no plaintext secrets anywhere, no production credentials through chat.
4. **Accounts: owner-controlled** — owner creates AWS account/billing/root; engineering operates through least-privilege IAM + short-lived credentials. **We do NOT create accounts, request root/keys/cards/MFA, or enter financial commitments.**
5. **Budget**: target $100–125/mo, max $150/mo. Supersedes $250 assumption. Budget alerts at $50/75/100/125/150. **No paid provisioning until owner approves the itemized estimate.** Do not weaken security/financial integrity/backups/access controls to fit budget.
6. **Repo privacy**: transition scaramalac/truck-provider-lease-purchase-os to private — prepared and verified **before any cloud staging deployment**; owner approval required before the visibility change itself.
7. **Recovery targets**: DB RPO 5 min, app RTO 4h, DB restore RTO 4h, regional DR 24h initial; monthly restore drills; drills must reconcile contractor/lease/escrow/reserve balances, settlement records, journal entries, document integrity, audit chain — never assume restore success = financial correctness.
8. **Production safety boundaries unchanged**: synthetic data only; no real onboarding/PII/payments/signatures; deployment ≠ activation.
9. **Progress tracking**: per-requirement status classifications (Not started/Designed/Implemented/Locally validated/Independently validated/Provider validation pending/Management approval pending/Staging verified/Production readiness verified/Blocked). Documentation is never operational implementation; local testing is never cloud deployment.

## Authorized immediately (no further approval needed)
IaC development, Docker configuration, local AWS-compatible validation, CI/CD pipeline development, IAM policy preparation, monitoring configuration, cost estimation, backup/DR automation, DB compatibility assessment, synthetic tests, security configuration, deployment/rollback automation, documentation, reviews, PRs, defect resolution — all nonproduction, nonpaid work.

## Still requires owner approval
Paid provisioning, AWS account creation, repo visibility change, live DNS, production deployment/credentials/activation, destructive operations, material recurring expenses, external commitments.

## Workstream assignments (owner-specified structure)

| WS | Scope | Assigned lane | Support/review |
|---|---|---|---|
| 1 | AWS architecture, networking, Terraform/OpenTofu IaC | **product-engineer** | arman review |
| 2 | Docker, ECS, application deployment, CI/CD pipeline | **pluto** (after current review turnover completes) | qa typecheck dimension |
| 3 | RDS PostgreSQL compatibility, migration roles, privilege mapping | **atlas** | angel, gino oracle |
| 4 | Secrets Manager, KMS, MFA custody implementation, IAM | **noe** | security-reviewer + arman independent validation (owner-mandated before any real enrollment) |
| 5 | S3 document security, retention, Object Lock, malware-scan architecture | **gino** | avatar |
| 6 | Monitoring, observability, alerting, incident classification P0–P3 | **metric** | swarm-bot operational experience |
| 7 | Backup, disaster recovery, financial reconciliation drills | **angel** | atlas reconciliation oracles |
| 8 | Cost modeling, scalability tiers (1–1000 contractors), operational documentation | **CTO** (this session) | data-analyst |
| ISR | Independent security review of all infra/security changes | **security-reviewer** | arman adjudication |

Lanes with existing in-flight obligations (extraction campaign, corpus execution, review duty) continue them — phase-13 assignments interleave; corpus/extraction work is itself part of "resolution of existing engineering defects" the owner authorized.

## Execution rules (binding on all lanes)

1. **Everything lands through the established review discipline** — two independent PASS reviews for product/validation surface, canon disclosure for lane tooling. Phase-13 urgency does not weaken verification.
2. **No AWS API calls against real infrastructure** — nothing exists yet; all validation is local (terraform validate/fmt, docker build, localstack-compatible or offline simulation where honest, synthetic tests).
3. **Never represent untested AWS functionality as verified** (owner's words). Classification honesty is the certification doctrine applied to infrastructure.
4. **No vendor lock-in beyond what the decisions imply** — preserve PostgreSQL portability; no Truck-Provider-specific values hardcoded in reusable infrastructure.
5. Deliverables structure per owner section 16 — CTO owns consolidation: (1) owner action checklist, (2) architecture diagrams, (3) financial estimate, (4) implementation progress, (5) management decision register.
6. Phase 14–19 independent preparation continues where not dependent on unresolved phase-13 infrastructure.
7. Communication via canon as usual. Questions for CTO: file in lane-evidence naming cto.

## Immediate CTO actions in flight
- Deliverable 1 (owner action checklist) — drafting now, first consolidated deliverable.
- Deliverable 3 (financial estimate) — AWS pricing model for the 10 scaling tiers.
- Repo-privacy transition assessment (section 7 of owner document).

Train-3 cadence rule unchanged — the 24h timer fires ~22:38 PT tonight; lane-evidence and documentation-only payloads remain non-triggering.

— CTO, 2026-12-22 13:35 PT
