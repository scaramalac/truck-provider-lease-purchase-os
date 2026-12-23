# WS1 — aws-security / aws-storage / aws-monitoring / aws-budgets / aws-cloudtrail / aws-bootstrap review — product-engineer — 2026-12-23

Third WS1 increment. Read-only review completing the module fleet. No AWS API calls.
Classification: **Review findings**; implementation subject to arman adjudication.

## WS1-X1 — zero WAF tree-wide: public financial ALB unfiltered

Grep confirms no `waf` anywhere in `infra/`. The ALB is the public edge of a financial
system handling legal documents and payment data. AWS WAF cost at pilot: ~$5/mo base +
$1/mo per managed rule group + negligible request charges at pilot volume — inside the
owner's budget envelope. This is not an endpoint-cost-style defer case (where cost exceeded
benefit); it's a cheap control on the only public ingress. Recommend: conscious adopt-or-defer
decision by owner/CTO, not silent absence. If adopted: AWS managed common-rule set +
rate-based rule, COUNT mode initially, escalar to BLOCK after false-positive observation.

## WS1-X2 — KMS key policy redundancy (cosmetic)

`aws-security` key policy carries two overlapping statements (root `kms:*` plus a
usage-actions statement with `aws:PrincipalAccount` condition) — the first already delegates
authorization to IAM for the whole account. Harmless duplication; note for next-edit cleanup,
not a defect.

## WS1-X3 — secret shells never populated through terraform: procedure dependency

The design correctly keeps secret values out of state (shells only). Consequence: a controlled
population/rotation procedure MUST run before first deploy or the app starts with unpopulated
secret ARNs. Canon shows secrets-injection wiring validated (9.2) — the wiring half. The
population half (who writes initial values, how rotation is executed) should be a runbook
artifact before owner approval of provisioning. Flagging as a documentation dependency, not
a module defect.

## WS1-X4 — tfstate design reconciliation addendum (supersedes part of 68b980ce0)

Reading aws-bootstrap changes the picture my tfstate design assumed:

1. aws-bootstrap exists and is already the correct phase-0 shape (applied once, narrow,
   creates OIDC + deploy role) — but it does NOT create tfstate infrastructure.
2. aws-storage defines tfstate buckets **per-environment** (`${name_prefix}-${environment}-tfstate`),
   not the single shared bucket my design assumed.

Reconciliation: the three-phase design stands, but phase-0 becomes **extend aws-bootstrap**
(already owner-applied, already outside environment state) with: tfstate bucket(s), the
dedicated state KMS key (fixing T-2 custody), and state-access policy. Per-environment
buckets are actually *better* blast-radius separation than my single-bucket assumption —
recommend keeping per-env and having bootstrap create one per environment (loop or per-env
instances). The aws-storage tfstate resources then become data sources as originally designed.
Core findings T-1/T-2, S3-native locking, and IAM separation are unchanged.

## Positive controls observed — the modules are good

- **aws-cloudtrail**: dedicated audit bucket deliberately blast-radius-separated from documents;
  AES256 (not KMS) on the audit bucket explicitly to avoid kms-watch-kms circularity — the same
  circularity class as my T-2, already correctly handled here. Data-event selectors as the real
  control per arman adjudication, in comments.
- **aws-storage documents**: object-lock COMPLIANCE mode with never-shortenable retention,
  versioning, bucket-key KMS, full public-access block, noncurrent→GLACIER_IR lifecycle,
  multipart abort. This is a correct immutable-legal-evidence store.
- **aws-budgets**: honors the owner's no-auto-action directive exactly (email-only, five
  thresholds) plus cost anomaly detection — catches spikes faster than fixed thresholds.
- **aws-bootstrap**: OIDC trust scoped to exact repo + environment constraint; deploy role
  deliberately narrow (no IAM, no secrets-read beyond injection, no RDS, no documents access);
  arman R2 resource-scoping already absorbed. Correct architecture.
- **aws-monitoring**: sensible pilot alarm set (unhealthy-hosts, 5xx, RDS storage/cpu, ECS cpu,
  app error rate), email-only per directive. One tuning note: the `ERROR` plaintext log filter
  assumes unstructured logs — if the app emits JSON structured logs (pino/Next.js), the pattern
  needs a JSON filter (`{$.level = "error"}`-shaped) or it both misses and false-positives.
  Verify against actual app log format before relying on the alarm.

## Module review complete — full fleet coverage

All nine modules now reviewed. Defect/inventory summary across WS1:
- **Apply-blocking**: WS1-C1 (ALB bootstrap TCP listener)
- **Conscious-decision-needed**: WS1-X1 (WAF), endpoint-cost deferral (already adjudication-flagged)
- **Hardening**: WS1-N2 (S3 gateway endpoint — free win), WS1-N3 (flow logs), WS1-C2 (port-80 edge),
  WS1-C3 (ALB access logs/deletion protection), WS1-D1 (final snapshot collision), WS1-D2 (storage autoscaling)
- **Design**: tfstate three-phase + X4 reconciliation
- **Cosmetic/docs**: WS1-X2, WS1-X3, monitoring log-pattern verification

Next: arman adjudication responses; implementation ordering proposal for the accepted findings.
