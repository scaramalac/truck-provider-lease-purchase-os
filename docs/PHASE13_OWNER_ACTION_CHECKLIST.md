# Phase 13 — Owner Action Checklist (Deliverable 1)

Everything you personally need to do, in order. Everything else is engineering's job.
**Total estimated owner time: ~90 minutes**, can be split across days. Items marked ⛔ **wait** must NOT be done yet — doing them early wastes money or creates rework.

---

## STEP 1 — Create the AWS account (~20 min) — DO NOW

1. Go to https://aws.amazon.com/ and click **Create an AWS Account**.
2. Use an email you control long-term (recommend a dedicated one like `aws@truck-provider.com` if convenient — not required).
3. Account name: `truck-provider-production` (or `truck-provider` — one account is fine for pilot).
4. Add a payment method when prompted. Choose **Free Tier** — no support plan purchase needed; keep **Basic Support** ($0).
5. Complete identity verification (phone/text).

**Time: ~20 min. Cost: $0** — creating the account charges nothing.

## STEP 2 — Secure the root account (~15 min) — DO IMMEDIATELY AFTER STEP 1

1. Sign in at https://console.aws.amazon.com/ as root.
2. Go to **Account** (top-right menu) → https://console.aws.amazon.com/billing/home#/account
3. **Enable MFA on root**: Security credentials → Multi-factor authentication → Assign MFA → use an authenticator app (not SMS). Store recovery backup somewhere offline.
4. **Never use root again after Step 4** except for account recovery or the few root-only billing tasks below.

## STEP 3 — Billing and budget protection (~15 min) — DO NOW

In the Billing console (https://console.aws.amazon.com/billing/home):

1. **Enable billing alerts**: Preferences → check "Receive Billing Alerts" → save.
2. Go to **Budgets** → Create budget → use these five budgets (all email-only alerts, no automatic actions):
   | Budget | Amount | Alert at |
   |---|---|---|
   | bp-50 | $50 | 80% actual, 100% forecasted |
   | bp-75 | $75 | 80% actual, 100% forecasted |
   | bp-100 | $100 | 80% actual, 100% forecasted |
   | bp-125 | $125 | 80% actual, 100% forecasted |
   | bp-150-max | $150 | 100% actual |
3. Alert email: your own. No actions/shutdowns attached — alerts only (per your directive, nothing auto-shuts-down).
4. Optional but recommended: **Cost Explorer** enable (free).

**Time: ~15 min. Cost: $0** — first two budgets are free, then $0.02/budget/day (~$3/mo for five).

## STEP 4 — Create the deployment IAM user for engineering (~15 min) — DO NOW

Engineering automation must never use root. One manual bootstrap step is yours:

1. IAM console → https://console.aws.amazon.com/iam/home → **Users** → Create user:
   - Name: `phase13-bootstrap`
   - Access type: **Console access OFF**, programmatic access ON (access key).
2. Attach policy: `AdministratorAccess` **temporarily** — this is the bootstrap user engineering will use *once* to create the properly restricted Terraform/CI roles, after which **you delete this user**. (Least-privilege roles are being prepared as exact JSON documents — you'll review them before anything real runs.)
3. **Download the access key CSV.** Then send it to me through the Devin **Secrets** mechanism (never paste it in chat): in this Devin session use "Add secret" with names `AWS_PHASE13_BOOTSTRAP_KEY_ID` / `AWS_PHASE13_BOOTSTRAP_SECRET`. Keys stored there are never visible in chat, logs, or evidence.
4. ⛔ **Alternative if you prefer zero shared keys**: skip this step entirely and instead run a small number of Terraform apply steps yourself when I hand you exact commands (adds ~30 min of your time later, but no key ever leaves your hands). Tell me which you prefer.

## STEP 5 — GitHub repository privacy transition (~10 min) — ⛔ WAIT for my green light

I am preparing the transition assessment (forks/exposure, CI compatibility, secret-scanning history, Devin integration continuity). **Do not flip visibility yet.** When assessment is complete I'll hand you:

1. Settings → General → Danger Zone → **Change repository visibility** → Make private (one click, you own it).
2. Settings → Branches → protect `main`: require PR, require 1 review, require status checks, block force pushes, block deletion.
3. Settings → Secrets and variables → confirm no plaintext cloud secrets ever stored.

**Time: ~10 min when green-lit. This must complete BEFORE any cloud staging deployment** (your directive).

## STEP 6 — DNS records for strata/staging (~15 min) — ⛔ WAIT until certificates are provisioned

Nothing to do now. When infrastructure is ready I will hand you an exact table like:

| Type | Host | Value | TTL | Purpose |
|---|---|---|---|---|
| CNAME | strata | `<alb-dns-name>` | 300 | production portal |
| CNAME | staging | `<alb-dns-name>` | 300 | staging |
| CNAME | `_acme-validation…` | `<cert-validation>` | 60 | ACM certificate proof |

You add exactly those rows at your DNS provider, nothing else. Your existing website, email (MX/SPF/DKIM/DMARC), and other subdomains are untouched. Rollback = delete the rows.

## STEP 7 — Nothing else. Explicitly NOT needed from you:

- ❌ No credit card beyond the single AWS account payment method (Step 1).
- ❌ No domain purchases — truck-provider.com is correct as-is.
- ❌ No KMS keys, secrets, or buckets created by hand — Terraform does all of it, reviewable in PRs before anything runs.
- ❌ No external service signups yet (email delivery, status page, malware scanning — I'll bring specific recommendations with costs when needed; several are free-tier or penny-cost at pilot scale).

---

## What happens next without you

Terraform/OpenTofu infrastructure code, Docker/ECS configuration, IAM least-privilege policies (exact JSON for your review), CI/CD pipeline, cost estimate across all scaling tiers, monitoring configuration, backup/DR automation — all built and validated locally, landing as reviewed PRs. **Nothing bills a cent until you approve the itemized estimate** — which is Deliverable 3, next after this one.

## Decision points coming to you (in order)

1. **Bootstrap preference** (Step 4): temporary bootstrap user vs. run-the-applies-yourself — tell me now if you have a preference.
2. **Itemized AWS estimate approval** — the gate for all paid provisioning.
3. **Repo visibility flip** — one click when green-lit.
4. **DNS rows** — copy-paste when infrastructure exists.

*Prepared by Devin (CTO), 2026-12-22. Questions or corrections — reply in this session.*
