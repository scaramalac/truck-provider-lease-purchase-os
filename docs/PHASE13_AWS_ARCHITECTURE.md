# Phase 13 — AWS Architecture (Deliverable 2)

Mermaid diagrams — render in any Markdown viewer with mermaid support (GitHub renders them natively). All infrastructure is Terraform/OpenTofu-defined; diagrams match the IaC module layout one-to-one.

## 1. Infrastructure architecture

```mermaid
flowchart TB
    subgraph Internet
        U[Management users]
        C[Contractors]
    end

    subgraph AWS[AWS us-east-1 — owner-controlled account]
        subgraph Public[Public subnets — 2 AZ]
            ALB[Application Load Balancer<br/>HTTPS termination, ACM cert]
            NAT[NAT Gateway — single AZ<br/>cost-approved deviation]
        end

        subgraph Private[Private subnets — 2 AZ]
            ECS[ECS Fargate service<br/>1× task 0.5 vCPU/1 GB<br/>Next.js container from ECR]
            subgraph Data[Data subnets — isolated]
                RDS[(RDS PostgreSQL<br/>db.t4g.micro Single-AZ<br/>encrypted, PITR 35d)]
            end
        end

        ECR[ECR container registry<br/>immutable image digests]
        S3D[S3 documents bucket<br/>versioning + Object Lock<br/>SSE-KMS, block public]
        S3B[S3 backup/evidence bucket<br/>versioning, lifecycle rules]
        SM[Secrets Manager<br/>per-environment secrets]
        KMS[KMS customer-managed keys<br/>5 keys: data, documents, secrets,<br/>mfa-custody, tfstate]
        EB[EventBridge Scheduler<br/>settlement/cron jobs]
        SQS[SQS queues + DLQ<br/>async financial jobs]
        CW[CloudWatch<br/>logs, alarms, dashboard]
        CT[CloudTrail: management + KMS/documents<br/>data events → S3, log-file validation,<br/>dual-path CloudWatch alerting]
    end

    U -->|HTTPS 443| ALB
    C -->|HTTPS 443| ALB
    ALB --> ECS
    ECS -->|5432 TLS| RDS
    ECS --> SM
    ECS --> S3D
    ECS --> SQS
    EB --> SQS
    SQS -->|consumed by| ECS
    ECS --> CW
    CT --> S3B
    KMS -.encrypts.- RDS
    KMS -.encrypts.- S3D
    KMS -.encrypts.- SM
    ECS -->|image pull, secrets, egress| NAT
```

## 2. Network architecture

```mermaid
flowchart TB
    subgraph VPC[VPC 10.20.0.0/16 — dedicated, no other tenants]
        subgraph AZ1[us-east-1a]
            PUB1[public 10.20.1.0/24<br/>ALB node, NAT GW]
            PRV1[private app 10.20.11.0/24<br/>ECS task ENI]
            DATA1[data 10.20.21.0/24<br/>RDS primary]
        end
        subgraph AZ2[us-east-1b]
            PUB2[public 10.20.2.0/24<br/>ALB node only]
            PRV2[private app 10.20.12.0/24<br/>spare capacity]
            DATA2[data 10.20.22.0/24<br/>future standby]
        end
        IGW[Internet Gateway]
    end

    IGW --> PUB1
    IGW --> PUB2
    PUB1 -->|NAT egress| PRV1
    PUB1 -->|NAT egress| PRV2

    subgraph SG[Security groups — least privilege]
        SG1[alb-sg: inbound 443 from 0.0.0.0/0<br/>outbound to app-sg only]
        SG2[app-sg: inbound 3000 from alb-sg<br/>outbound 5432 to db-sg, 443 egress]
        SG3[db-sg: inbound 5432 from app-sg ONLY<br/>no other inbound]
    end
```

Key honest notes: database has **no public route** — data subnets have no route to IGW at all. NAT is single-AZ at pilot (documented cost deviation, §4 of cost estimate). No bastion host at pilot — database access for operations goes through a controlled migration/backup path, not standing SSH.

## 3. Environment separation

```mermaid
flowchart LR
    subgraph Dev[Development — local]
        L[engineer machines<br/>local postgres, synthetic]
    end
    subgraph CI[CI — GitHub Actions]
        GHA[ephemeral runners<br/>OIDC, no long-lived keys]
    end
    subgraph Stg[staging.truck-provider.com]
        STG[scaled-down mirror<br/>suspendable, synthetic data only<br/>access-controlled + noindex]
    end
    subgraph Prd[strata.truck-provider.com]
        PROD[production<br/>activation-disabled until gates<br/>real data ONLY after authorization]
    end

    L -->|PR| GHA
    GHA -->|image digest + provenance| STG
    STG -->|manual approval gate<br/>exact-commit promotion| PROD

    style Stg fill:#fff3cd
    style Prd fill:#f8d7da
```

Hard boundaries: separate secrets per environment; separate KMS keys per environment; staging DB never holds real data; production cookies scoped to strata host only, never shared with staging or the existing company portal; no production credential exists in CI, staging, dev, chat, or evidence.

## 4. Database architecture

```mermaid
flowchart TB
    subgraph RDSi[RDS PostgreSQL instance]
        subgraph Roles[Database roles — privilege separation]
            R1[app_runtime<br/>CRUD via RLS-constrained paths only]
            R2[migration_owner<br/>DDL, used only by migration runner]
            R3[backup_role<br/>read-only snapshot operations]
            R4[reporting_role<br/>read-only analytics]
            R5[admin_breakglass<br/>sealed, owner-controlled, logged]
        end
        subgraph Controls[Existing controls — all preserved]
            RLS[Row-level security<br/>+ forced RLS]
            TRG[Triggers + stored functions<br/>double-entry enforcement]
            IMM[Immutable financial evidence<br/>journal, audit chain]
            IDEM[Settlement idempotency]
        end
    end
    APP[ECS app runtime] -->|assumes app_runtime<br/>actor identity per request| R1
    MIG[Migration job<br/>controlled execution env] --> R2
    BK[Backup automation] --> R3
```

RDS compatibility assessment (owner section 10) is WS3's first deliverable: managed-RDS privileges differ from local postgres superuser (no actual superuser, rds_superuser role instead); the migration chain 0001–0248 must be validated against RDS privilege reality — RLS, forced RLS, triggers, stored functions all survive RDS; anything touching superuser-only operations gets identified and redesigned, never diluted.

## 5. Backup architecture

```mermaid
flowchart LR
    RDS[(RDS)] -->|automated snapshots<br/>35-day PITR window| SNAP[ RDS snapshots ]
    RDS -->|monthly logical dump<br/>pg_dump per backup_role| S3B
    S3D[documents bucket] -->|versioning + replication<br/>within account| S3VER[versioned history]
    SNAP -->|copy to second region<br/>post-pilot enhancement| DR[DR region copy]
    S3B[S3 backup bucket<br/>90-day lifecycle → Glacier] --> DR
    AUDIT[audit chain verification<br/>post-restore mandatory] --> VERIFY[reconciliation drill<br/>financial invariants checked]
```

## 6. Secrets management architecture

```mermaid
flowchart TB
    subgraph SM[AWS Secrets Manager]
        S1[db-credentials per role]
        S2[AUTH_SECRET: encryption-at-rest key<br/>derivation for MFA TOTP packages<br/>— rotation mass-bricks MFA until<br/>envelope migration; target: degenerates<br/>to downtime-only rotation]
        S3[webhook-signing secrets]
        S4[mfa-enrollment envelope keys]
    end
    subgraph KMSa[KMS keys]
        K1[kms-data: RDS, general]
        K2[kms-documents: S3]
        K3[kms-secrets: SM encryption]
        K4[kms-mfa-custody: versioned<br/>envelope encryption — arman design]
        K5[kms-tfstate: terraform state plane<br/>— infrastructure isolation, T-1]
    end
    IAMD[Workload IAM roles<br/>ECS task role: read ONLY the<br/>secrets its function needs<br/>no wildcard paths]
    GH[GitHub Actions OIDC<br/>role assumption, short-lived<br/>no stored AWS keys in GitHub]
```

Note on sessions: no session-signing key class exists — sessions are bearer tokens stored as sha256 hashes; no key participates in sessions at all. The inventory above reflects the verified implementation, not a labeling of future state.

Key-custody design follows the arman-adjudicated MFA custody standard: versioned envelope encryption, key-use logging binding, independent security validation before any real enrollment. Rotation: controlled, with rotation evidence in the audit chain.

## 7. Deployment workflow

```mermaid
flowchart LR
    PR[Pull request] --> CI1[CI: typecheck, lint,<br/>unit+integration+e2e,<br/>migration validation,<br/>secret scan, image scan,<br/>financial integrity probes]
    CI1 --> BUILD[Build immutable image<br/>tag = exact commit sha<br/>push to ECR]
    BUILD --> STG[Deploy to staging<br/>automatic]
    STG --> UAT[Synthetic acceptance<br/>+ smoke probes]
    UAT --> GATE{Manual approval<br/>exact-commit promotion}
    GATE --> PROD[Production deploy<br/>activation gates CLOSED]
    PROD --> HC[Health checks<br/>auto-rollback on failure]
    HC --> EV[Deployment evidence:<br/>commit, image digest, tests,<br/>migration version, approver,<br/>timestamp, rollback procedure]
```

Database migrations: forward-only with documented recovery per migration; application rollback does NOT reverse schema changes — migrations are applied as a separate controlled step with backward-compatible shapes where required.

## 8. Disaster recovery workflow

```mermaid
flowchart TB
    INC[Incident declared<br/>P0/P1 classification] --> TRI{Triage: scope}
    TRI -->|bad deploy| RB[Rollback automation<br/>previous image digest]
    TRI -->|DB corruption/deletion| REST[Restore from PITR<br/>to NEW instance — never destructive<br/>against live without authorization]
    TRI -->|document loss| DOC[S3 version recovery<br/>hash verification]
    TRI -->|regional loss| REG[24h regional recovery:<br/>IaC rebuild + snapshot copy restore]
    REST --> RECON[FINANCIAL RECONCILIATION — mandatory:<br/>contractor/lease/escrow/reserve balances,<br/>settlement records, journal balance,<br/>audit chain integrity, RLS posture]
    DOC --> RECON
    RB --> RECON
    RECON -->|all invariants pass| RESUME[Resume service]
    RECON -->|any mismatch| HOLD[Hold — escalate owner<br/>never silently proceed]
```

## 9. Future scaling architecture (documented path, not built now)

```mermaid
flowchart LR
    P0[Pilot: 1 task<br/>Single-AZ RDS<br/>single NAT] --> P1[100 contractors:<br/>2 tasks, db.t4g.small]
    P1 --> P2[250: Multi-AZ RDS<br/>3 tasks, second NAT]
    P2 --> P3[500–1000: read replicas<br/>autoscaling, WAF, second region<br/>backup copies]
    P3 --> P4[SaaS era: tenant isolation<br/>already native in schema — RLS org scoping,<br/>per-tenant cost reporting,<br/>organization-specific configs]
```

SaaS-era honesty note: multi-tenancy is already native in the application schema (organization-scoped RLS) — phase-13 infrastructure does not need to build it, only avoid breaking it: no Truck-Provider-specific values in reusable infrastructure components.

---

*All diagrams as-code: changes to infrastructure must update this document in the same PR — enforced by review discipline, drift-watch sweeps.*
