#!/usr/bin/env python3
"""Validate Phase 13 staging operational-readiness artifacts.

This is a static, provider-independent consistency check. It does not deploy,
rotate secrets, purchase services, or activate production workflows.
"""

import argparse
import json
import os
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
POLICY_PATH = Path("infra/policy/staging-operational-readiness.json")


def read_text(relative_path: Path, failures: list[str]) -> str:
    path = REPO_ROOT / relative_path
    if not path.is_file():
        failures.append(f"missing required file: {relative_path}")
        return ""
    return path.read_text(encoding="utf-8")


def env_keys(relative_path: Path, failures: list[str]) -> set[str]:
    text = read_text(relative_path, failures)
    keys: set[str] = set()
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key = stripped.split("=", 1)[0].strip()
        if key:
            keys.add(key)
    return keys


def terraform_variable_block(text: str, name: str) -> str:
    match = re.search(rf'variable\s+"{re.escape(name)}"\s*\{{(?P<body>.*?)\n\}}', text, re.DOTALL)
    return match.group("body") if match else ""


def alert_blocks(text: str) -> dict[str, str]:
    blocks: dict[str, list[str]] = {}
    current_name: str | None = None
    for line in text.splitlines():
        match = re.match(r"\s*-\s+alert:\s*([A-Za-z0-9_]+)\s*$", line)
        if match:
            current_name = match.group(1)
            blocks[current_name] = [line]
        elif current_name is not None:
            blocks[current_name].append(line)
    return {name: "\n".join(lines) for name, lines in blocks.items()}


def main() -> int:
    global REPO_ROOT
    parser = argparse.ArgumentParser(description="Validate Phase 13 staging operational-readiness artifacts")
    parser.add_argument("--repo-root", type=Path, default=REPO_ROOT, help="repository or fixture root to validate")
    args = parser.parse_args()
    REPO_ROOT = args.repo_root.resolve()

    failures: list[str] = []
    checks = 0

    def check(condition: bool, message: str) -> None:
        nonlocal checks
        checks += 1
        if not condition:
            failures.append(message)

    policy_text = read_text(POLICY_PATH, failures)
    try:
        policy = json.loads(policy_text)
    except json.JSONDecodeError as error:
        print(f"operational readiness validation failed: invalid policy JSON: {error}", file=sys.stderr)
        return 1

    check(policy.get("environment") == "staging", "policy environment must remain staging for this slice")
    check(policy.get("costCeilingUsd") == 250, "policy cost ceiling must remain the approved $250 planning ceiling")

    runtime_keys = env_keys(Path(".env.staging.example"), failures)
    operations_keys = env_keys(Path("deploy/env/staging-operations.env.example"), failures)
    expected_runtime = set(policy["runtimeEnvironmentKeys"])
    expected_operations = set(policy["operationsEnvironmentKeys"])

    check(
        runtime_keys == expected_runtime,
        "runtime staging example drifted: "
        f"missing={sorted(expected_runtime - runtime_keys)} extra={sorted(runtime_keys - expected_runtime)}",
    )
    check(
        operations_keys == expected_operations,
        "operations environment example drifted: "
        f"missing={sorted(expected_operations - operations_keys)} extra={sorted(operations_keys - expected_operations)}",
    )
    check(
        not runtime_keys.intersection(operations_keys),
        f"runtime and operations environment keys overlap: {sorted(runtime_keys.intersection(operations_keys))}",
    )

    alerts_text = read_text(Path("infra/monitoring/alerts.yml"), failures)
    blocks = alert_blocks(alerts_text)
    required_alerts = set(policy["requiredAlerts"])
    check(
        required_alerts.issubset(blocks),
        f"missing required monitoring alerts: {sorted(required_alerts - set(blocks))}",
    )
    for alert_name in sorted(required_alerts.intersection(blocks)):
        block = blocks[alert_name]
        check("for:" in block, f"{alert_name} lacks an evaluation duration")
        check("severity:" in block, f"{alert_name} lacks a severity label")
        check(
            "sensitive_data_boundary:" in block,
            f"{alert_name} lacks a sensitive-data boundary annotation",
        )

    module_variables = read_text(Path("infra/terraform/modules/environment/variables.tf"), failures)
    staging_main = read_text(Path("infra/terraform/environments/staging/main.tf"), failures)

    cost_block = terraform_variable_block(module_variables, "monthly_cost_ceiling_usd")
    activation_block = terraform_variable_block(module_variables, "activation_enabled")
    ceiling = int(policy["costCeilingUsd"])
    check(
        re.search(rf"default\s*=\s*{ceiling}\b", cost_block) is not None,
        "environment module cost ceiling default drifted from policy",
    )
    check(
        "var.monthly_cost_ceiling_usd > 0" in cost_block,
        "environment module must validate that the cost ceiling is positive",
    )
    check(
        "var.activation_enabled == false" in activation_block,
        "environment module must fail closed when activation is enabled",
    )
    check(
        re.search(rf"monthly_cost_ceiling_usd\s*=\s*{ceiling}\b", staging_main) is not None,
        "staging environment cost ceiling drifted from policy",
    )
    check(
        re.search(r"activation_enabled\s*=\s*false\b", staging_main) is not None,
        "staging environment must remain activation-disabled",
    )
    check(
        re.search(r"synthetic_data_only\s*=\s*true\b", staging_main) is not None,
        "staging environment must remain synthetic-data-only",
    )

    runbook = read_text(Path("docs/PHASE13_STAGING_DEPLOYMENT.md"), failures)
    for snippet in policy["requiredRunbookSnippets"]:
        check(snippet in runbook, f"staging runbook missing required operational guidance: {snippet}")

    for script_path, snippets in policy["requiredScriptSnippets"].items():
        relative_script = Path(script_path)
        script_text = read_text(relative_script, failures)
        absolute_script = REPO_ROOT / relative_script
        check(
            absolute_script.is_file() and os.access(absolute_script, os.X_OK),
            f"operational script is missing or not executable: {script_path}",
        )
        for snippet in snippets:
            check(snippet in script_text, f"{script_path} missing required control: {snippet}")

    secrets_checklist = read_text(Path("docs/PHASE13_SECRETS_ROTATION_EVIDENCE.md"), failures).lower()
    for field in policy["requiredSecretEvidenceFields"]:
        check(field in secrets_checklist, f"secrets rotation checklist missing required evidence field: {field}")

    readiness_doc = read_text(Path("docs/PHASE13_OPERATIONAL_READINESS.md"), failures).lower()
    for phrase in ("monitoring alert validation", "environment drift detection", "cost-ceiling policy validation"):
        check(phrase in readiness_doc, f"operational readiness documentation missing boundary: {phrase}")

    if failures:
        print("operational readiness validation failed:", file=sys.stderr)
        for failure in failures:
            print(f"- {failure}", file=sys.stderr)
        return 1

    print(f"operational readiness validation passed: {checks} checks")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
