#!/usr/bin/env python3
"""Offline phase-13 cost model: scans the production terraform tree for cost-bearing
resources and emits a monthly estimate from a static us-east-1 price table.

Honesty contract: this is a STATIC price table compiled 2026-12-22 from published AWS
pricing. It validates structure (what resources exist), not live prices. Before any
provisioning decision, the estimate must be re-verified in the AWS Pricing Calculator
and cross-checked with Infracost per docs/PHASE13_AWS_COST_ESTIMATE.md commitments.
Usage: python3 scripts/phase13_cost_model.py [--env production]
"""
import re, sys, os

# Static us-east-1 prices, compiled 2026-12-22. Monthly unless noted.
PRICES = {
    "nat_gateway":      {"fixed": 32.85, "note": "$0.045/hr + $0.045/GB processed (usage excluded)"},
    "alb":              {"fixed": 16.20, "note": "$0.0225/hr + LCU usage (excluded at pilot scale)"},
    "rds_t4g_micro":    {"fixed": 11.23, "note": "db.t4g.micro Single-AZ $0.0155/hr + 20GB gp3 $2.30"},
    "rds_storage_gb":   {"fixed": 0.115, "note": "gp3 per GB-month"},
    "ecs_fargate_task": {"fixed": 14.80, "note": "0.5vCPU/1GB always-on: $0.04048/vCPU-hr + $0.004445/GB-hr"},
    "kms_key":          {"fixed": 1.00,  "note": "per key-month; requests negligible at pilot"},
    "secret":           {"fixed": 0.40,  "note": "per secret-month; API calls negligible"},
    "s3_gb":            {"fixed": 0.023, "note": "standard per GB-month; object-lock compliance class"},
    "cloudwatch_alarm": {"fixed": 0.10,  "note": "per alarm-month"},
    "cloudwatch_logs_gb": {"fixed": 0.50, "note": "ingest per GB (estimate 2GB/mo pilot)"},
    "budget":           {"fixed": 0.00,  "note": "first two budgets free per account, then $0.10/day — counted below"},
    "sns_email":        {"fixed": 0.00,  "note": "email delivery free at pilot volume"},
    "cloudtrail":       {"fixed": 0.00,  "note": "first trail free; S3 storage counted separately"},
}

def scan(root):
    text = ""
    for dirpath, _, files in os.walk(root):
        for f in files:
            if f.endswith(".tf"):
                text += open(os.path.join(dirpath, f)).read()
    return text

def count(pattern, text):
    return len(re.findall(pattern, text, re.S))

def main():
    env = sys.argv[sys.argv.index("--env") + 1] if "--env" in sys.argv else "production"
    root = os.path.join(os.path.dirname(__file__), "..", "infra", "terraform")
    envdir = os.path.join(root, "environments", env)
    if not os.path.isdir(envdir):
        print(f"FATAL: environment root {envdir} does not exist — refusing to scan against a phantom environment.", file=sys.stderr)
        sys.exit(2)
    # scan modules + environment root (module contents are parameterized but single-instance at pilot)
    text = scan(os.path.join(root, "modules")) + scan(os.path.join(root, "environments", env))
    if len(text) < 5000:
        print(f"FATAL: vacuous scan — only {len(text)} bytes of terraform content read from {root}; "
              "expected the full module tree. Refusing to emit a cost floor from starved input.", file=sys.stderr)
        sys.exit(2)
    print(f"(scan witness: {len(text)} bytes of terraform content scanned)", file=sys.stderr)

    rows = []
    nat = count(r'resource "aws_nat_gateway"', text) or 1  # single-NAT design default
    rows.append(("NAT gateway (single, cost-deviation design)", nat, PRICES["nat_gateway"]["fixed"]))
    alb = count(r'resource "aws_lb"', text) or 1
    rows.append(("Application load balancer", alb, PRICES["alb"]["fixed"]))
    rows.append(("RDS PostgreSQL db.t4g.micro Single-AZ", 1, PRICES["rds_t4g_micro"]["fixed"]))
    kp = re.search(r'key_purposes\s*=\s*\{([^}]*)\}', text, re.S)
    kms = len(re.findall(r'\n\s+[a-z0-9-]+\s+=', kp.group(1))) if kp else count(r'resource "aws_kms_key"', text)
    rows.append(("KMS keys (data/documents/secrets/mfa-custody)", kms, PRICES["kms_key"]["fixed"]))
    secrets = count(r'resource "aws_secretsmanager_secret"', text)
    rows.append(("Secrets Manager secrets", secrets, PRICES["secret"]["fixed"]))
    alarms = count(r'resource "aws_cloudwatch_metric_alarm"', text)
    rows.append(("CloudWatch alarms", alarms, PRICES["cloudwatch_alarm"]["fixed"]))
    rows.append(("ECS Fargate always-on task (0.5 vCPU / 1 GB)", 1, PRICES["ecs_fargate_task"]["fixed"]))
    rows.append(("CloudWatch log ingest (~2 GB/mo pilot estimate)", 2, PRICES["cloudwatch_logs_gb"]["fixed"]))
    rows.append(("S3 storage estimate (documents+audit+tfstate, pilot ~20 GB)", 20, PRICES["s3_gb"]["fixed"]))
    budgets = count(r'resource "aws_budgets_budget"', text)
    rows.append(("Budgets beyond free tier", max(budgets - 2, 0), 3.00))

    total = sum(n * p for _, n, p in rows)
    print(f"# Offline cost model — environment: {env} (static us-east-1 prices, 2026-12-22)\n")
    print("| Resource | Count | $/unit-mo | $/mo |")
    print("|---|---|---|---|")
    for name, n, p in rows:
        print(f"| {name} | {n} | {p:.2f} | {n*p:.2f} |")
    print(f"| **Total (fixed, excl. usage-based)** | | | **{total:.2f}** |")
    print("\nExcludes: NAT data processing, ALB LCUs, data transfer out, backup storage beyond free tier.")
    print("Cross-check obligation: AWS Pricing Calculator + Infracost before provisioning (owner decision register DR-3).")
    print(f"\nBudget posture: target $100–125, max $150 — model at ${total:.2f} fixed leaves ${150-total:.2f} usage headroom.")

if __name__ == "__main__":
    main()
