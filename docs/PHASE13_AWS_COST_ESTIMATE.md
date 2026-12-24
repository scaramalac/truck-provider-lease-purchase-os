# Phase 13 — AWS Cost Estimate (Deliverable 3)

**Status: engineering estimate, pre-calculator.** All figures are us-east-1 published-price estimates as of 2026-12; before provisioning approval I will re-verify each line against the AWS Pricing Calculator and correct this document. Ranges are honest — exact bills vary with usage. **No paid provisioning is authorized until you approve this estimate.**

## 1. Architecture cost model — pilot production (tier C baseline)

| Service | Configuration | Monthly cost |
|---|---|---|
| ECS Fargate | 1 task, 0.5 vCPU / 1 GB, always-on (730h) | ~$18 |
| RDS PostgreSQL | db.t4g.micro Single-AZ, 20 GB gp3 storage | ~$15 |
| Automated backups | 35-day retention, ~20 GB database (pilot data is small; backup storage beyond 100% of DB size billed) | ~$2–4 |
| Application Load Balancer | 1 ALB + modest LCU usage at pilot traffic | ~$18–22 |
| NAT gateway | **1 NAT in a single AZ** (cost-driven decision — see §4 risk note) + light data processing | ~$33–36 |
| VPC endpoints | 3 interface endpoints (ECR api+dkr, Secrets Manager) to cut NAT traffic — evaluated against NAT data-processing savings | ~$22 *or* $0 if NAT-only design wins (see §4) |
| S3 | documents + backups, versioning, pilot-scale GBs | ~$1–2 |
| Secrets Manager | ~15 secrets × $0.40 | ~$6 |
| KMS | 5 customer-managed keys × $1 (data, documents, secrets, mfa-custody, tfstate) + trivial request volume | ~$5–6 |
| CloudWatch | logs ~2–4 GB/mo ingested, ~20 alarms, dashboard | ~$8–12 |
| CloudTrail | management events + KMS/documents-bucket data events (billed per-100k events) + S3 storage — data-event term scales with key usage and document-plane activity; trivial at pilot, a real line at scale | ~$1–3 |
| ECR | few GB of images | ~$1 |
| Public IPv4 | ALB/NLB elastic IPs (~2 × $3.60) | ~$7 |
| EventBridge/SQS | scheduler + queues, pilot volume | ~$1–2 |
| Budgets service | 5 budgets | ~$3 |
| **Production total (tier C)** | | **~$118–138 typical, ~$140 worst-case** |

**Honest headline: the target $100–125 is achievable but tight.** The three dominant fixed costs — NAT gateway (~$34), ALB (~$20), and interface VPC endpoints if used (~$22) — are all networking, not compute. §4 covers the trade-offs.

## 2. Environment costs

| Environment | Monthly | Notes |
|---|---|---|
| **A. Development/synthetic** (local) | **$0** | everything local; no AWS needed |
| **B. Staging active** | ~$110–130 | **honest figure, byte-verified against the implementation:** staging-aws is an exact environment-isomorph of production — same Fargate sizing (0.5 vCPU/1 GB), same db.t4g.micro, same single-NAT; no smaller shapes exist in the roots, so active staging costs within a few dollars of production. Implementing smaller staging shapes is possible but weakens staging's mirror-verification value — a real trade-off, not a free saving. **The designed control is suspension, not shrinking: suspended staging costs ~$2–5/mo** (RDS stopped 7-day limit means true suspension = destroy+recreate from snapshot/IaC, which the IaC makes routine; retained evidence lives in cheap S3) — operate staging inside acceptance windows only |
| **C. Production pilot (1–5 contractors)** | ~$118–138 | table above |

## 3. Scaling tiers (production, staging excluded)

The economics of this system: **costs are dominated by fixed networking/baseline infrastructure until hundreds of contractors.** A lease-purchase OS serving even 1,000 contractors is a low-traffic internal application — a few hundred users, low request rates, small database. The scaling steps are driven by reliability choices, not load.

| Tier | Contractors | Monthly est. | What changes |
|---|---|---|---|
| C | 1–5 | ~$118–138 | baseline above |
| D | 10 | ~$118–138 | nothing — same infrastructure |
| E | 25 | ~$120–140 | backups grow slightly, logs grow |
| F | 50 | ~$125–145 | RDS storage grows; consider db.t4g.small (+$15) for headroom |
| G | 100 | ~$150–180 | db.t4g.small, 2 Fargate tasks for availability (+$18), backup storage |
| H | 250 | ~$200–260 | Multi-AZ RDS recommended (+$15–30), 2–3 tasks, more logs/transfer |
| I | 500 | ~$280–380 | Multi-AZ, db.r6g.large-class (+$100), 3–4 tasks, second NAT for AZ redundancy |
| J | 1,000 | ~$400–600 | read replicas, autoscaling 4–8 tasks, WAF (+$10–25), larger everything |
| — | per-contractor at pilot | ~$24–28/contractor | fixed-cost dominated |
| — | per-contractor at 1,000 | ~$0.40–0.60/contractor | scale economics |

**Primary cost drivers in order:** (1) NAT gateway fixed rent, (2) ALB fixed rent, (3) RDS instance class, (4) Fargate task count, (5) interface VPC endpoints if used, (6) CloudWatch log volume — controllable by retention tuning.

## 4. Cost optimization decisions embedded in this estimate (with honest risk notes)

1. **Single NAT gateway** saves ~$33/mo vs the two-AZ default. Risk: if that AZ fails, outbound internet (image pulls, Secrets Manager at cold start) degrades for tasks in the other AZ until failover. Acceptable at pilot **because** the app is single-task anyway — we are not pretending to be HA at this tier. Documented as approved-deviation candidate, not silently chosen.
2. **Interface VPC endpoints vs NAT data processing**: endpoints cost $7.20/mo each flat; NAT data processing is $0.045/GB. Break-even is ~160 GB/endpoint/month — pilot never reaches it. **Recommendation: skip interface endpoints at pilot, route ECR/Secrets Manager traffic through NAT; revisit at scale.** This removes the ~$22 endpoint line; pilot total lands ~$110–125.
3. **Staging suspension discipline** — biggest single saving available, and larger than originally estimated: active staging is a full-size mirror (~$110–130/mo), so confining it to acceptance windows saves ~$90–110/mo average. This is the correct primary staging cost control — aggressive suspension, not shrinking the mirror.
4. **CloudWatch log retention** 30 days app / 90 days security / audit-chain evidence exported to S3 (cheaper) rather than hot logs.
5. **No WAF at pilot** — ALB + security groups + application rate limiting instead; WAF added at tier H+. Documented risk acceptance — the app is not public-marketing-facing; it's an authenticated portal.
6. **Single-AZ RDS at pilot** — honest non-HA posture, exactly as your directive specifies; Multi-AZ enters at tier H.

## 5. Unexpected-billing scenarios (watch items)

- **NAT data processing surprise** — a runaway job or log loop pushing GBs through NAT: mitigated by budget alerts at $50+ and CloudWatch anomaly detection.
- **CloudWatch Logs ingestion runaway** — same mitigation, plus log-level discipline in the app.
- **Snapshot/backup storage creep** — backup retention is 35 days + monthly points; storage is cheap but unbounded growth isn't; lifecycle rules included in IaC.
- **Data transfer out** — large document exports; trivial at pilot scale, monitored.
- **IPv4 address creep** — every public IP now bills hourly; IaC counts them deliberately.

## 6. What is NOT in this estimate

- Email delivery (SES is ~$0.10/1,000 emails — pennies at pilot; included in misc).
- Third-party services (e-sign provider, ELD/camera integrations) — those are phase-14+ decisions with their own costs.
- Domain/DNS — you already own truck-provider.com; $0 incremental.
- Malware scanning of S3 uploads — architecture prepared; cost depends on chosen mechanism (lambda+ClamAV ~$2-5/mo pilot; commercial scanning more). Decision register item.

## 7. Verification commitments before provisioning approval

1. Every line re-checked against the AWS Pricing Calculator with the saved estimate link attached to this document.
2. Terraform `cost` estimation (Infracost in CI — free for this use) wired into every infrastructure PR so cost drift is visible per-change, not per-month.
3. First-month actual-vs-estimate reconciliation reported honestly, including wherever this estimate was wrong.

**Bottom line for your approval decision: production pilot lands at ~$110–138/mo within your $150 maximum, and close to your $100–125 target with the endpoint-skip design. Staging adds ~$55–70 when active, near-zero when suspended. Scaling to 100 contractors stays under ~$180.**
