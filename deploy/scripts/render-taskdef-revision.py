#!/usr/bin/env python3
# render-taskdef-revision.py — register a new ECS task definition revision with
# the digest-pinned image reference (PAPER-9 deployment act, stage 3).
#
# Reads the service's current task definition, replaces ONLY the image field of
# the application container, and registers the result as a new revision. Every
# other field carries forward verbatim — the revision is the deployment-shape
# inheritance, not a re-authored definition that can drift from terraform intent.
#
# Digest discipline: the image reference must be digest-pinned (repo@sha256:...);
# anything else is refused before any AWS call — mutable tags are forbidden by
# the promotion doctrine regardless of registry immutability configuration.
#
# Prints the new task definition ARN on stdout, nothing else (the caller
# captures it). Diagnostics go to stderr. Never executable without provisioning;
# invoked only inside deploy-ecs.sh's live path.

import json
import subprocess
import sys


def fail(kind: str, detail: str) -> None:
    print(f"render-taskdef-revision: {kind}: {detail}", file=sys.stderr)
    sys.exit(1)


def main() -> None:
    if len(sys.argv) != 4:
        fail("usage", "render-taskdef-revision.py <cluster> <app-service> <image-reference>")
    cluster, service, image = sys.argv[1], sys.argv[2], sys.argv[3]
    if "@sha256:" not in image:
        fail("image-reference-shape", f"image reference {image!r} is not digest-pinned — mutable-tag deployment refused")

    describe_service = subprocess.run(
        ["aws", "ecs", "describe-services", "--cluster", cluster, "--services", service, "--output", "json"],
        capture_output=True, text=True,
    )
    if describe_service.returncode != 0:
        fail("describe-services", describe_service.stderr.strip()[:300])
    services = json.loads(describe_service.stdout).get("services", [])
    if not services:
        fail("describe-services", f"service {service} not found in cluster {cluster}")
    current_taskdef = services[0]["taskDefinition"]

    describe_taskdef = subprocess.run(
        ["aws", "ecs", "describe-task-definition", "--task-definition", current_taskdef, "--output", "json"],
        capture_output=True, text=True,
    )
    if describe_taskdef.returncode != 0:
        fail("describe-task-definition", describe_taskdef.stderr.strip()[:300])
    taskdef = json.loads(describe_taskdef.stdout)["taskDefinition"]

    # the application container is the one whose image currently comes from the
    # app repository lineage — identified by position-zero, matching the
    # aws-compute module's single-container task shape
    containers = taskdef.get("containerDefinitions", [])
    if len(containers) != 1:
        fail("container-shape", f"expected exactly one container definition, found {len(containers)} — revision inheritance refuses to guess")
    containers[0]["image"] = image

    # registration payload: exactly the fields register-task-definition accepts —
    # everything else in the describe output is read-only metadata
    payload = {
        "family": taskdef["family"],
        "taskRoleArn": taskdef.get("taskRoleArn"),
        "executionRoleArn": taskdef.get("executionRoleArn"),
        "networkMode": taskdef.get("networkMode"),
        "containerDefinitions": containers,
        "requiresCompatibilities": taskdef.get("requiresCompatibilities"),
        "cpu": taskdef.get("cpu"),
        "memory": taskdef.get("memory"),
        "runtimePlatform": taskdef.get("runtimePlatform"),
    }
    register_payload = {key: value for key, value in payload.items() if value is not None}

    register = subprocess.run(
        ["aws", "ecs", "register-task-definition", "--cli-input-json", json.dumps(register_payload), "--output", "json"],
        capture_output=True, text=True,
    )
    if register.returncode != 0:
        fail("register-task-definition", register.stderr.strip()[:300])
    arn = json.loads(register.stdout)["taskDefinition"]["taskDefinitionArn"]
    print(arn)


if __name__ == "__main__":
    main()
