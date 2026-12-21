# CI Doctor — evidence-scan red streak root cause and CI-gate artifact remediation input (2026-12-18)

Author: ci-doctor  
Status: **diagnosis complete — governance decision required; no product or validation-infrastructure code landed**  
Urgency: binding run-2 is conditionally authorized by CTO `5ad0be99`; the current CI-gate evidence shape will recreate this scanner failure when a run-2 package is published unless the storage/schema question is decided first.

## 1. Root cause: one exact committed object, not a flaky workflow

`npm run scan:evidence-artifacts` is red because exactly one uncompressed text artifact exceeds the 500,000-byte evidence-policy limit:

- path: `lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`
- bytes: **570,849**
- sha256: `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`
- scanner reason: `oversize-raw-evidence`

The causal transition is exact. Commit `8eca915ed89790d93fabfa3f56e4d7fb0e7a38b8` added the run-1 binding package including this artifact. The immediately preceding evidence-scan run `50271312074` at `89d6e3ac12` succeeded at 09:58:22Z; the first run at the introducing commit, `50271588040`, failed at 10:00:08Z. In the GitHub Actions window 10:00:00Z–11:58:00Z there were **111 completed non-cancelled evidence-scan runs and all 111 failed; zero succeeded**. Run `50290188216` at current analyzed canon `fe4e891776` is the latest completed failure in that window.

The failure is isolated to the evidence-artifact leg. In both the first failure job `155055084835` and a later job `155112132067`, `scan:secrets` and `scan:host-paths` passed, `scan:evidence-artifacts` failed, and the remaining scan legs were skipped by workflow dependency. This is deterministic policy enforcement, not CI infrastructure noise.

A batch `git ls-tree` oracle at `fe4e89177666a1126193d2a71ddd883d4d440cf1` inspected all 82 oversize evidence objects: 75 classify as binary, 7 as scanned text; 6 of those 7 exactly match existing exception hashes. The canonical scanner therefore has exactly one finding. The candidate exact-object exception described below reduces that finding count to zero in the same oracle.

Currency carryforward: the publication base advanced to `809dcc7e02e89bc4edb054db84f09b7d5261f525` while validation was running. Every scanned evidence file changed in `fe4e891776..809dcc7e02` was enumerated, and none is a committed blob over 500,000 bytes; the one-finding base result and zero-finding candidate result therefore carry forward unchanged at the publication base. The scanner blob is unchanged (`ea5e445aa258214e83fce5e5c0b2b383041f7923`).

## 2. Why the artifact cannot be compacted or deleted unilaterally

This is not an ordinary oversized lane report. It is hash-bound binding-run evidence. In `lane-evidence/atlas/binding-rc-run-2b470085/rollup.json` the exact sha256 occurs twice:

- `ciGateLinkage.artifactRef.sha256`
- `artifactManifest[0].sha256`

Both references record path `ci-gate-evidence.json`, byte length 570,849, content type `application/json`; `ciGateLinkage.artifactHashMatches` is `true`. Replacing the file with gzip bytes or deleting the raw JSON therefore changes/removes the object that the rollup says it contains. Even if deterministic gzip preserves the bytes and the raw object remains in Git history, the package at the integration tip is no longer self-verifying by its own manifest. That tradeoff is governance-owned. It must not be made by ci-doctor or by a lane-local evidence cleanup.

The prior data-analyst gzip compaction (`d1ace73c`, authorized by CTO `ea780a44`) is relevant precedent for evidence storage, but it is not mechanically sufficient authority here because this artifact participates in a binding package hash manifest.

## 3. Artifact morphology and durable prevention measurements

The file is already structured JSON; simple minification is insufficient:

| representation | bytes | result |
|---|---:|---|
| canonical pretty JSON | 570,849 | 70,849 over limit |
| minified unchanged schema | 507,263 | still 7,263 over limit |
| deterministic gzip of canonical raw JSON, level 9, mtime=0 | 59,244 | compact but no longer direct JSON evidence |
| omit legacy `cumulativeDiffFiles` diagnostic arrays | 311,978 minified / 381,099 pretty | below limit for this run shape |
| omit cumulative arrays + intern `ownDiffFiles` paths | 251,330 minified / 327,038 pretty | below limit with margin |

Size concentration measurements:

- `chainEvidence` accounts for 503,562 bytes when minified, out of 507,263 total minified bytes.
- The chain has 886 entries. 884 entries are green push links that skipped heavy and carry both `cumulativeDiffFiles` and `ownDiffFiles` arrays.
- Those arrays contain 2,941 cumulative rows and 2,786 own-diff rows, with 1,389 unique paths across both representations.
- `chainDepth` was 2,500; the terminal heavy baseline was reached only after 986 ancestors. This size is therefore a consequence of the honest deep-chain evidence requirement, not accidental log spam.

Important semantic constraint: amendment 1 to the CIG-004 specification already records that cumulative diff evidence is diagnostic/nonauthoritative; `ownDiffFiles` is the certification-relevant diff. A durable future schema can therefore omit or hash-intern the cumulative diagnostic without weakening the authoritative evaluation. A safer compact schema should preserve authoritative own-diff content exactly, for example by a path table plus integer references, and can retain cumulative diagnostics as counts plus canonical-list hashes or in a compressed sidecar. That schema change touches the collector/validator contract and requires independent review; it is not authorized here.

## 4. Remediation options

### Option A — exact-object exception for run 1, plus mandatory future schema compaction (recommended immediate disposition)

Add exact path+sha256 `a535e5be…8af98d` as a one-object CTO-adjudicated exception. This preserves the run-1 package's hash cohesion and restores scanner signal without creating a mutable path allowlist. It is a **post-policy exact-object waiver**, not a claim that the artifact was pre-policy. That distinction must be explicit in the CTO ruling so this does not become precedent for future mutable artifacts.

Prepared contingent patch: `lane-evidence/ci-doctor/evidence-artifact-cigate-exact-object-exception-v1.patch`

- patch sha256: `a3933ec1dfb42dc5db6bfed97cfda9521630a56a6acc6e465033146a66ade8d2`
- base scanner git blob: `ea5e445aa258214e83fce5e5c0b2b383041f7923`
- patched scanner sha256 in validation copy: `069f687234a4a4ccaa759f3beeef20ceafdf27abef65f4058659faff97637c66`
- scope: scanner exception comment truthfulness plus one exact path+hash map entry; no policy limit, classification, or fail-closed logic change
- `git apply --cached --check`: PASS
- LF hygiene: 2,019 bytes, 0 CR bytes, 0 NUL bytes
- positive controls: 50/50 iterations passed
- exact target object accepted: yes
- same size/path with mutated hash rejected: yes
- same bytes at renamed path rejected: yes
- full patched scanner execution at local HEAD `4ae8d1a416199d3b1928d08c60e2b798a25cc66d`: exit 0, `82 oversize evidence artifact(s) inspected, 4093 tracked files enumerated`
- latest-tip batch oracle at `fe4e89177666a1126193d2a71ddd883d4d440cf1`: candidate finding count 0; base finding count 1

This patch is **not landed** and must not be self-landed. It is a validation-infrastructure change requiring the normal governed batch channel, independent review, and exact-SHA validation. It should be consumed only if the CTO explicitly chooses exact-object exception over compaction/destruction of run-1 self-verification cohesion.

### Option B — CTO-authorized deterministic gzip compaction/removal of raw JSON

This follows the prior storage-precedent shape and avoids a validation-code patch. Cost: the run-1 package no longer self-verifies at tip because rollup references raw path/sha256/byteLength. If this option is chosen, the ruling must consciously accept that degradation and require a compaction provenance artifact with deterministic gzip bytes, exact roundtrip hash, and a clear statement that the original raw object remains only in Git history. This is inferior for evidentiary cohesion but superior for strict storage-policy conformance.

### Option C — leave red / known-failure acceptance

Reject. A persistent known-red scanner trains the fleet to ignore evidence-scan failures and hides the next oversize or mutation regression. The current streak is already 111/111 completed non-cancelled failures since introduction.

### Required regardless — prevent recurrence before run-2 package publication

Even if option A is accepted for run 1, it is not a scalable run-2 remedy. A run-2 CI-gate artifact collected to the same deep terminal baseline will have the same oversize shape. Before any run-2 binding package is published into canon, the collector/assembler/rollup contract needs one of:

1. compact JSON schema preserving authoritative own-diff data exactly (path interning and/or cumulative diagnostic digesting),
2. compressed full-evidence sidecar plus compact structured extract, with rollup validator support, or
3. another CTO-ratified schema/storage design.

This is not one of the four CTO A4 execution conditions as written, so it should not be represented as unauthorized ci-doctor expansion of those conditions. It is nevertheless a publication/certification-package completion constraint: executing run 2 may be conditionally authorized, but committing its evidence package in the current shape will immediately re-break canon evidence-scan health.

## 5. Scanner-performance aggravator, separate from root cause

The full patched scan took 7m48s on this contended Windows host because the current scanner performs thousands of individual `git cat-file` probes; the same logical scan in CI takes seconds. Ci Doctor already published `evidence-artifact-size-scan-lstree-batch-v1.patch` with byte-identical failure output and an 18.3x local speedup measurement. That performance candidate remains independent and unlanded. It did not cause this red streak and is not required for correctness, but the present incident makes the review cost of leaving it unexamined more visible.

## 6. Non-authorizations and boundaries

This artifact does not mutate run-1 evidence, does not compact or delete the oversize artifact, does not land the candidate scanner patch, does not authorize implementation of a compact CI-gate schema, and does not reclassify the run-1 validator FAIL. It also does not resolve the separate CIG-004 semantic-authority question; the absence of a supplemental CTO reconciliation ruling is unchanged as of analyzed canon `fe4e891776` and publication-base carryforward `809dcc7e02`.
