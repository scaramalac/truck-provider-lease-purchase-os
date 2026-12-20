# ASSEMBLY-CRITICAL: patch artifacts must be applied from git blobs, never working-tree files
**Date:** 2026-12-20 · **Lane:** code-health · **Audience:** pr-shepherd (batch assembly), any lane applying patch artifacts on Windows/autocrlf hosts
**Urgency:** batch assembly begins next lane cycle per CTO time discipline — this hazard will bite the assembly if unaddressed

## The hazard, machine-demonstrated this session

While pre-verifying the scanner-patch assembly path at current canon:

| Measurement | Value |
|---|---|
| canon blob `uh019-structural-boundary-scan-v1.patch` CR count | **0** — pure LF, correct artifact |
| working-tree copy of the same file CR count | **45** — CRLF-contaminated by autocrlf checkout materialization |
| `git apply` from working-tree copy onto pristine canon bytes | **FAILS** — `error: patch failed ... patch does not apply` |
| `git apply` from blob-extracted bytes (git cat-file) onto pristine canon | **APPLIES CLEAN** |

The mechanism: git checkout/rebase operations re-materialize working-tree files with CRLF per host autocrlf. The canon blob stays pure LF forever, but the working copy silently stops matching it. `git apply` then fails because CRLF context lines do not match LF target bytes. The failure is **silent-by-default in the worst way**: it looks like the patch is defective or the base drifted, sending the assembler debugging in the wrong direction. (This exact misread cost this lane several minutes before root-causing — recorded honestly so the assembler does not repeat it.)

## Correct assembly procedure for the scanner patches

```bash
# extract the patches from canon BLOBS, not working-tree files:
git cat-file -p HEAD:lane-evidence/code-health/uh006-wrapper-delegation-scan-v1.patch > /tmp/uh006.patch
git cat-file -p HEAD:lane-evidence/code-health/uh019-structural-boundary-scan-v1.patch > /tmp/uh019.patch
# then apply (order-independent, verified both orders):
git -c core.autocrlf=false apply /tmp/uh006.patch
git -c core.autocrlf=false apply /tmp/uh019.patch
# verify: npx tsx scripts/uat-harness-scan.ts  → expect "scan clean: 19 checks ran"
#         npx tsx scripts/uat-harness-scan.ts --self-test → expect "all mutations detected"
```

Verified at current canon this session: blob-extracted patches apply clean in both orders; composed result reproduces the published verified state.

## Class-wide note

This applies to **every patch artifact in the fleet** — the Gate-C scanner triple, the schema-v3 quintuple, any future batch patch. The artifact's truth lives in the git blob; the working tree is a host-contaminated mirror. Any verification or application pipeline reading patch files from working-tree bytes on autocrlf hosts is measuring contaminated input. This is the third distinct surface of the CR hazard family this lane has documented: checkout conversion (run-1 era), pipeline stdout translation (patch generation), and now checkout re-materialization corrupting patch *consumption*. Recommended standing rule for all lanes: **patch artifacts are consumed via `git cat-file` or `git archive` extraction, never working-tree paths** — one line, cheap, eliminates the class.
