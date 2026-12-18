#!/usr/bin/env python3
"""Evidence-only QA post-landing probe for batch-v2 op5 migration-list governance."""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

MERGE = "4d5fb191232258b5ee9a7cea54bb2a2f4ef45810"
PATCH_SHA256 = "610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56"
EXPECTED_MANIFEST_SHA256 = "aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81"
EXPECTED_COUNT = 244
EXPECTED_TIP = "0248_posting_batches_source_unique_constraint_rename.sql"
PRODUCT_SURFACES = ["app", "lib", "db", "tests", "scripts", "docs/evidence", "legal-package", "package.json", "package-lock.json", ".github"]


def run(args, check=False):
    return subprocess.run(args, text=True, capture_output=True, check=check)


def sha256_bytes(value):
    return hashlib.sha256(value).hexdigest()


def record(result, name, passed, details):
    result["checks"].append({"name": name, "result": "pass" if passed else "fail", "details": details})
    if not passed:
        result["failedChecks"].append(name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--head", required=True)
    parser.add_argument("--json-out", required=True)
    args = parser.parse_args()

    result = {
        "schemaVersion": "qa-migration-list-postlanding-verification-v1",
        "lane": "qa-engineer",
        "posture": "evidence-only post-landing verification; no certification, pin, or product mutation authorization",
        "landedMergeCommit": MERGE,
        "executionHead": args.head,
        "checks": [],
        "failedChecks": [],
    }

    actual_head = run(["git", "rev-parse", "HEAD"]).stdout.strip()
    record(result, "execution-head-exact", actual_head == args.head, {"expected": args.head, "actual": actual_head})

    merge_shape = run(["git", "show", "-s", "--format=%H %P %T", MERGE]).stdout.strip().split()
    record(result, "landed-merge-object-shape", len(merge_shape) == 4 and merge_shape[0] == MERGE, {"shape": merge_shape})

    diff = run(["git", "diff", "--name-only", MERGE, actual_head, "--"] + PRODUCT_SURFACES)
    changed = [line for line in diff.stdout.splitlines() if line]
    record(result, "zero-product-surface-movement-since-landing", diff.returncode == 0 and not changed, {"changedFiles": changed})

    patch_path = Path("lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch")
    patch_bytes = subprocess.check_output(["git", "show", actual_head + ":" + patch_path.as_posix()])
    record(result, "op5-patch-artifact-canonical-identity", sha256_bytes(patch_bytes) == PATCH_SHA256 and len(patch_bytes) == 10501, {
        "sha256": sha256_bytes(patch_bytes), "bytes": len(patch_bytes), "expectedSha256": PATCH_SHA256,
    })

    migrations = sorted(name for name in os.listdir("db/migrations") if name.endswith(".sql"))
    record(result, "migration-chain-inventory", len(migrations) == EXPECTED_COUNT and migrations[-1] == EXPECTED_TIP, {
        "count": len(migrations), "expectedCount": EXPECTED_COUNT, "tipByNumericInspection": EXPECTED_TIP,
    })

    npm_executable = "npm.cmd" if os.name == "nt" else "npm"
    validate = run([npm_executable, "run", "validate:migration-list"])
    validate_output = validate.stdout + validate.stderr
    record(result, "validate-migration-list-cli", validate.returncode == 0 and "dynamic reconciliation conformant (244 migrations)" in validate_output and EXPECTED_MANIFEST_SHA256 in validate_output, {
        "exitCode": validate.returncode,
        "stdoutSha256": hashlib.sha256(validate.stdout.encode()).hexdigest(),
        "stderrSha256": hashlib.sha256(validate.stderr.encode()).hexdigest(),
        "requiredTokensPresent": "dynamic reconciliation conformant (244 migrations)" in validate_output and EXPECTED_MANIFEST_SHA256 in validate_output,
    })

    with tempfile.TemporaryDirectory() as temp_dir:
        manifest_path = Path(temp_dir) / "migration-list-sync-manifest.json"
        generated = run(["node", "scripts/sync-migration-list.mjs", "--manifest", str(manifest_path)])
        manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}
    entries = manifest.get("entries", [])
    tip_entry = entries[-1] if entries else None
    record(result, "machine-manifest-generation", generated.returncode == 0 and manifest.get("migrationCount") == EXPECTED_COUNT and manifest.get("canonicalSha256") == EXPECTED_MANIFEST_SHA256 and bool(tip_entry) and tip_entry.get("filename") == EXPECTED_TIP, {
        "exitCode": generated.returncode,
        "migrationCount": manifest.get("migrationCount"),
        "canonicalSha256": manifest.get("canonicalSha256"),
        "tipEntry": tip_entry,
    })

    ci = Path(".github/workflows/ci.yml").read_text(encoding="utf-8")
    step_index = ci.find("id: migration_list_governance")
    repeat_index = ci.find("id: migration_repeatability")
    seed_index = ci.find("id: database_seed")
    ci_tokens = [
        "npm run validate:migration-list",
        "node scripts/sync-migration-list.mjs --manifest .release-evidence/migration-list-sync-manifest.json",
    ]
    record(result, "ci-workflow-step-wiring", ci.count("id: migration_list_governance") == 1 and 0 <= repeat_index < step_index < seed_index and all(token in ci for token in ci_tokens), {
        "stepOccurrences": ci.count("id: migration_list_governance"),
        "repeatIndex": repeat_index, "stepIndex": step_index, "seedIndex": seed_index,
        "missingTokens": [token for token in ci_tokens if token not in ci],
    })

    outcomes = Path("lib/release-workflow-outcomes.ts").read_text(encoding="utf-8")
    record(result, "release-outcome-step-wiring", outcomes.count("'migration_list_governance'") == 1 and outcomes.find("'migration_repeatability'") < outcomes.find("'migration_list_governance'") < outcomes.find("'database_seed'"), {
        "occurrences": outcomes.count("'migration_list_governance'"),
    })

    integrated = Path("lib/integrated-validation-manifest.ts").read_text(encoding="utf-8")
    coverage_tokens = ["migration-dynamic-manifest-governance", "tests/unit/migration-list-sync.test.ts", "tests/unit/database-foundation.test.ts"]
    record(result, "integrated-probe-coverage-wiring", all(token in integrated for token in coverage_tokens), {
        "missingTokens": [token for token in coverage_tokens if token not in integrated],
    })

    audit = Path("scripts/release-candidate-audit.ts").read_text(encoding="utf-8")
    record(result, "release-audit-artifact-wiring", audit.count("migration-list-sync-manifest.json") >= 2, {
        "occurrences": audit.count("migration-list-sync-manifest.json"),
    })

    plan = Path("docs/phase12-rc-validation-plan.md").read_text(encoding="utf-8")
    plan_tokens = ["CI `migration_list_governance` plus audit check `MIG-004`", "`migration_list_governance`"]
    record(result, "phase12-plan-wiring", all(token in plan for token in plan_tokens), {
        "missingTokens": [token for token in plan_tokens if token not in plan],
    })

    traceability = Path("tests/unit/phase12-traceability.test.ts").read_text(encoding="utf-8")
    trace_tokens = ["npm run validate:migration-list", "migration-list-sync-manifest.json", "sync-migration-list.mjs --manifest"]
    record(result, "phase12-traceability-control-wiring", all(token in traceability for token in trace_tokens), {
        "missingTokens": [token for token in trace_tokens if token not in traceability],
    })

    foundation = Path("tests/unit/database-foundation.test.ts").read_text(encoding="utf-8")
    dynamic_pattern = re.compile(r"toEqual\(\s*readdirSync\(\s*['\"]db/migrations['\"]\s*\)\s*\.filter\(\s*\(file\)\s*=>\s*file\.endsWith\(\s*['\"]\.sql['\"]\s*\)\s*\)\s*\.sort\(\s*\)\s*\)")
    static_anchor = re.compile(r"expect\(migrations\.rows\.map\(\(row\) => row\.filename\)\)\.toEqual\(\[")
    record(result, "dynamic-reconciliation-control-present", bool(dynamic_pattern.search(foundation)) and not static_anchor.search(foundation), {
        "dynamicControlPresent": bool(dynamic_pattern.search(foundation)),
        "staticArrayAnchorPresent": bool(static_anchor.search(foundation)),
    })

    result["measurements"] = {
        "migrationCount": len(migrations),
        "manifestCanonicalSha256": EXPECTED_MANIFEST_SHA256,
        "productSurfaceMovementFiles": len(changed),
    }
    result["verdict"] = "fail" if result["failedChecks"] else "pass"
    Path(args.json_out).write_text(json.dumps(result, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")
    return 0 if not result["failedChecks"] else 1


if __name__ == "__main__":
    sys.exit(main())
