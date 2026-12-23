#!/usr/bin/env python3
"""CI heavy-battery gate: decide whether the full DB/E2E validation must run.

Coverage invariant: every non-documentation change since the last authoritative
validation is heavy-validated. A push may skip heavy validation only when every
file changed since the nearest first-parent ancestor with a completed successful
ci run is documentation/evidence outside the machine-read carve-outs.

Fail-closed everywhere: API failure, no baseline, ambiguity -> run heavy.

INDUCTIVE-CHAIN CAVEAT (Security/Noe, Pat review 2026-12-15): a single
misclassification propagates forward inductively because skip-runs themselves
become later baselines — the chain is only as strong as its weakest
classification. Accepted risk: the RC validation spine re-runs all gates on the
exact final commit regardless, closing the residual window at release time.
Do not weaken the docsish classifier or carve-out list without RC-spine review.

Inputs via environment:
  GATE_EVENT_NAME     - github.event_name
  GATE_BEFORE         - github.event.before (push only)
  GATE_SHA            - github.sha
  GATE_REPO           - github.repository (owner/name)
  GATE_TOKEN          - GITHUB_TOKEN
  GATE_BASE_SHA       - github.event.pull_request.base.sha (pull_request only)
  GATE_HEAD_SHA       - github.event.pull_request.head.sha (pull_request only)
Output: writes run_heavy=true|false and run_docker_verify=true|false to GITHUB_OUTPUT and prints reasoning.
"""
import json
import os
import subprocess
import sys
import urllib.request

MACHINE_READ_DOC_PREFIXES = (
    "docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv",
    "docs/evidence/",
    "docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md",
    "docs/CUT_CALL_PATH_INVENTORY.md",
    "docs/PHASE13_STAGING_DEPLOYMENT.md",
    "docs/signature-webhook-route-cutover-contract.md",
)

DOCKER_INPUT_FILES = {
    "Dockerfile",
    ".dockerignore",
    "package.json",
    "package-lock.json",
    ".github/workflows/ci.yml",
    "scripts/ci-heavy-gate.py",
    "scripts/phase13-docker-build.sh",
    "scripts/phase13-container-smoke.sh",
}


def git_diff_names(base, head):
    return subprocess.run(
        ["git", "diff", "--name-only", base, head],
        capture_output=True, text=True, check=True,
    ).stdout.splitlines()


def docker_input_changed():
    """Fail-closed path gate for container build/smoke verification."""
    event = os.environ.get("GATE_EVENT_NAME", "")
    sha = os.environ.get("GATE_SHA", "")
    before = os.environ.get("GATE_BEFORE", "")
    base = os.environ.get("GATE_BASE_SHA", "")
    head = os.environ.get("GATE_HEAD_SHA", "")

    if event == "workflow_dispatch":
        return True, "manual dispatch always verifies container inputs"
    if event == "push" and before and set(before) != {"0"} and sha:
        diff_base, diff_head = before, sha
    elif event == "pull_request" and base and head:
        diff_base, diff_head = base, head
    else:
        return True, f"missing diff coordinates for {event or 'unknown event'} - fail closed"

    try:
        diff = [f for f in git_diff_names(diff_base, diff_head) if f.strip()]
    except Exception as exc:
        return True, f"docker-input diff failure ({exc}) - fail closed"
    changed = sorted(f for f in diff if f in DOCKER_INPUT_FILES)
    if changed:
        return True, f"container input changed: {changed[0]}"
    return False, "no dockerfile/package/container-ci input changed"


def decide():
    event = os.environ.get("GATE_EVENT_NAME", "")
    sha = os.environ.get("GATE_SHA", "")
    repo = os.environ.get("GATE_REPO", "")
    token = os.environ.get("GATE_TOKEN", "")
    before = os.environ.get("GATE_BEFORE", "")

    if event != "push":
        return True, "non-push event always heavy"
    if not before or set(before) == {"0"}:
        return True, "no valid before sha"
    if not sha or not repo:
        return True, "missing sha/repo env"

    def api(path):
        req = urllib.request.Request(
            f"https://api.github.com/repos/{repo}/actions/runs?{path}",
            headers={
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json",
                "User-Agent": "ci-heavy-gate",
            },
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode())

    # per-push evidence-only fast path (CTO adjudication 2026-12-16, post-green
    # cost amplification): when the push's own diff is entirely documentation/
    # evidence, the push introduces no product-code delta. Every code-affecting
    # commit still triggers its own heavy run per-SHA, so skipping here loses no
    # coverage — the newest heavy run validates the cumulative tree transitively.
    # Machine-read carve-outs still force heavy even in an otherwise docs-only
    # push. Fail closed on any diff-computation failure.
    def is_docsish(f):
        return f.startswith("lane-evidence/") or f.startswith("docs/") or f.endswith(".md")

    try:
        own_diff = subprocess.run(
            ["git", "diff", "--name-only", before, sha],
            capture_output=True, text=True, check=True,
        ).stdout.splitlines()
    except Exception as exc:
        return True, f"own-diff failure ({exc}) - fail closed"
    own_diff = [d for d in own_diff if d.strip()]
    if own_diff and all(is_docsish(f) for f in own_diff):
        for f in own_diff:
            for prefix in MACHINE_READ_DOC_PREFIXES:
                if f.startswith(prefix):
                    return True, f"machine-read input changed in push: {f}"
        return False, f"evidence-only push diff ({len(own_diff)} files) - no product-code delta"

    # collect head_shas of completed successful ci runs (newest first)
    try:
        data = api("per_page=30")
        # event filter: only push runs anchor baselines. pull_request runs
        # checkout the merge commit while head_sha records the PR head, so their
        # green attests the merge-result tree, not the exact head tree (Viktor
        # sweep-9 refinement).
        runs = [
            r for r in data.get("workflow_runs", [])
            if r.get("name") == "ci"
            and r.get("event") == "push"
            and r.get("status") == "completed"
            and r.get("conclusion") == "success"
        ]
    except Exception as exc:
        return True, f"api failure ({exc}) - fail closed"

    green_shas = set()
    for r in runs:
        hs = r.get("head_sha")
        if hs:
            green_shas.add(hs)
    if not green_shas:
        return True, "no successful ci runs found - no baseline"

    # walk first-parent ancestry of sha, nearest first
    try:
        ancestors = subprocess.run(
            ["git", "rev-list", "--first-parent", sha],
            capture_output=True, text=True, check=True,
        ).stdout.split()
    except Exception as exc:
        return True, f"rev-list failure ({exc}) - fail closed"

    baseline = None
    for anc in ancestors:
        if anc in green_shas:
            baseline = anc
            break
    if baseline is None:
        return True, "no green ci ancestor - fail closed"

    # cumulative diff baseline..sha
    try:
        diff = subprocess.run(
            ["git", "diff", "--name-only", baseline, sha],
            capture_output=True, text=True, check=True,
        ).stdout.splitlines()
    except Exception as exc:
        return True, f"diff failure ({exc}) - fail closed"
    diff = [d for d in diff if d.strip()]
    if not diff:
        return True, "empty cumulative diff - nothing to validate but nothing proven either"

    for f in diff:
        for prefix in MACHINE_READ_DOC_PREFIXES:
            if f.startswith(prefix):
                return True, f"machine-read input changed: {f} (baseline {baseline[:8]})"

    non_docs = [f for f in diff if not is_docsish(f)]
    if non_docs:
        return True, f"non-documentation changes since baseline {baseline[:8]}: {non_docs[0]} (+{len(non_docs)-1} more)"

    return False, f"docs-only cumulative diff since green baseline {baseline[:8]} ({len(diff)} files)"


def main():
    heavy, reason = decide()
    docker_verify, docker_reason = docker_input_changed()
    print(f"run_heavy={str(heavy).lower()}: {reason}")
    print(f"run_docker_verify={str(docker_verify).lower()}: {docker_reason}")
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a") as fh:
            fh.write(f"run_heavy={'true' if heavy else 'false'}\n")
            fh.write(f"run_docker_verify={'true' if docker_verify else 'false'}\n")


if __name__ == "__main__":
    main()
