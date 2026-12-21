# PLUTO — staging artifact-inventory schema specification (2026-12-18)

Status: schema/specification only for later review. **No tooling implementation, no staging, no assembly, no landing, and no batch authorization.** This closes the minor non-blocking caution in Pluto's runbook v2 verification by defining the machine-readable artifact inventory Release Tester must emit when assembly is eventually authorized.

## 1. Purpose

The inventory is the binding composition ledger for the exact staging commit. It must let independent reviewers prove, without trusting operator prose:

1. which exact artifacts were applied;
2. in what order;
3. which files each artifact changed;
4. pre/post blob and byte identity for every changed file;
5. whether reverse-apply cleanliness held;
6. whether unexpected files entered the composition;
7. which exact staging commit/tree the inventory describes;
8. whether the inventory itself has been substituted or mutated.

The inventory is evidence metadata. It is not itself authorization and does not replace composed-tree review or exact-commit validation.

## 2. Canonical format

Artifact inventory must be UTF-8 JSON with LF newlines and no comments. Canonicalization rules:

1. object keys sorted lexicographically at every level;
2. arrays preserved in semantic order where order is meaningful (`operations`, `applied_files` sorted where explicitly stated);
3. no trailing whitespace; final LF required;
4. numbers encoded as numbers, not strings, except large digests/hashes which are lowercase hex strings;
5. null prohibited for required fields; use explicit empty arrays/objects where meaningful;
6. no absolute local paths, environment variables, secrets, timestamps with local ambiguity, or host-specific paths inside canonical content.

Canonical inventory digest:

```text
inventory_digest = lowercase hex sha256(canonical UTF-8 JSON bytes)
```

A companion raw-output digest may exist if the emitter produces noncanonical logs, but certification review must use the canonical bytes and digest.

## 3. Top-level schema

Schema name/version:

```json
{
  "schema": "batch-staging-artifact-inventory/v1"
}
```

Required top-level fields:

| field | type | meaning |
|---|---|---|
| `schema` | string constant | exactly `batch-staging-artifact-inventory/v1` |
| `inventory_id` | string | stable unique inventory id, e.g. `staging-inventory-<base-prefix>-<staging-prefix>` |
| `created_utc` | RFC3339 UTC string | emission time, informational only |
| `operator` | object | lane/operator identity metadata |
| `base` | object | exact base capture |
| `staging` | object | exact staging commit capture |
| `lock` | object | staging-lock capture |
| `operation_count` | number | count of entries in `operations` |
| `operations` | array | ordered operation records, ordinal order exactly ascending |
| `unexpected_files` | array | sorted repo-relative paths outside declared union |
| `reverse_cleanliness` | object | aggregate reverse-apply evidence |
| `composition_checks` | object | diff/check/status summary |
| `inventory_digest` | string | sha256 of canonical inventory with this field set to empty string during digest calculation, or digest externally supplied in sidecar; see section 8 |

`inventory_digest` handling must be deterministic. Preferred construction: emit canonical inventory without `inventory_digest`, digest those exact bytes, then write a two-file pair (`inventory.json`, `inventory.sha256`). If embedded digest is required, define the digest input as the canonical JSON bytes with `inventory_digest` set to the empty string and state that rule in the schema.

## 4. Operator/base/staging/lock objects

### 4.1 `operator`

```json
{
  "lane": "release-tester",
  "operator_identity": "string",
  "session_or_run_ref": "string",
  "host_platform": "string",
  "git_version": "string"
}
```

No secrets, credentials, tokens, or local absolute paths.

### 4.2 `base`

```json
{
  "remote_name": "origin",
  "branch": "devin/phase11-ancillary-election-consent",
  "commit_sha": "40-hex",
  "tree_sha": "40-hex",
  "fetched_at_utc": "RFC3339",
  "status_porcelain_sha256": "64-hex",
  "clean_status": true
}
```

`status_porcelain_sha256` is sha256 of exact `git status --porcelain=v1 -z` bytes before staging. For a clean tree this is sha256 of empty bytes.

### 4.3 `staging`

```json
{
  "branch": "exact staging branch name",
  "commit_sha": "40-hex",
  "tree_sha": "40-hex",
  "parent_sha": "40-hex",
  "commit_count_from_base": 1,
  "author": "string",
  "committer": "string",
  "status_porcelain_sha256": "64-hex",
  "clean_status": true
}
```

`commit_count_from_base` must be exactly `1`. Parent must equal base commit unless CTO explicitly authorizes a different construction and reviewers reverify it.

### 4.4 `lock`

```json
{
  "lock_record_path": "repo-relative lane-evidence path",
  "lock_record_sha256": "64-hex",
  "lock_owner": "release-tester",
  "base_commit_sha": "40-hex",
  "started_utc": "RFC3339",
  "write_lock_scope": "product+lane-evidence",
  "active": true
}
```

## 5. Operation records

Each entry in `operations` must have:

```json
{
  "ordinal": 1,
  "type": "patch",
  "artifact_path": "lane-evidence/example.patch",
  "artifact_sha256": "64-hex",
  "artifact_bytes": 12345,
  "artifact_blob_sha": "40-hex-or-empty-if-unavailable",
  "artifact_git_object": "optional exact source object reference",
  "apply_check": true,
  "forward_apply": true,
  "reverse_apply_check": true,
  "reverse_cleanliness": true,
  "applied_file_count": 3,
  "applied_files": []
}
```

Required operation fields:

| field | meaning |
|---|---|
| `ordinal` | integer operation number matching runbook v2 exactly (`0` byte restore, `1..13` base patches, optional `14` validator v3 only if ratified) |
| `type` | `byte-restore` or `patch` |
| `artifact_path` | repo-relative artifact path, or canonical object notation for byte restore |
| `artifact_sha256` | exact artifact byte sha256 |
| `artifact_bytes` | exact artifact byte count |
| `artifact_blob_sha` | exact git blob id if artifact is in git; empty string only where not applicable and justified |
| `apply_check` | true iff `git apply --check` or byte-restore equivalent precheck passed |
| `forward_apply` | true iff operation applied exactly once |
| `reverse_apply_check` | true iff reverse apply/check succeeded in scratch/controlled composition |
| `reverse_cleanliness` | true iff reverse returned tree to pre-operation bytes for that operation's file set |
| `applied_file_count` | exact count of `applied_files` |
| `applied_files` | array of file records defined below |

For byte restore, `artifact_sha256` is sha256 of canonical source bytes and `artifact_bytes` is exact byte count. Reverse cleanliness means restoring original pre-operation bytes in scratch, not regenerating or normalizing either version.

## 6. Applied file records

Each `applied_files` entry must be sorted by `path` within the operation and contain:

```json
{
  "path": "repo-relative/path",
  "change_type": "added|modified|deleted|renamed|mode-only",
  "old_path": "repo-relative-or-empty",
  "pre_blob_sha": "40-hex-or-empty-if-absent",
  "post_blob_sha": "40-hex-or-empty-if-absent",
  "pre_file_sha256": "64-hex-or-empty-if-absent",
  "post_file_sha256": "64-hex-or-empty-if-absent",
  "pre_bytes": 0,
  "post_bytes": 0,
  "pre_mode": "100644-or-empty",
  "post_mode": "100644-or-empty",
  "content_digest_scope": "git-blob-bytes",
  "line_ending_sensitive": true
}
```

Rules:

1. `pre_*` describes exact base/pre-operation bytes for that operation, not merely initial base if earlier operations touched the same file.
2. `post_*` describes exact post-operation bytes.
3. Git blob identity is mandatory when the file exists in the resulting index/tree; filesystem byte hash is mandatory as a CRLF/platform cross-check.
4. `content_digest_scope` must normally be `git-blob-bytes`; if filesystem bytes differ from blob bytes, that difference is an automatic composition defect unless explicitly classified by CTO before review.
5. Deleted files use empty post ids/hashes and `post_bytes: 0`; added files use empty pre ids/hashes and `pre_bytes: 0`.
6. Renames must carry both `old_path` and `path` plus mode/hash identity.
7. Mode-only changes are explicit; they must not hide content drift.

## 7. Unexpected files and union verification

`unexpected_files` is a sorted array of repo-relative paths present in the final staging diff from base but not accounted for by exactly one operation's `applied_files` union.

Required additional aggregate fields in `composition_checks`:

```json
{
  "diff_check_clean": true,
  "final_diff_file_count": 0,
  "declared_union_file_count": 0,
  "unexpected_file_count": 0,
  "overlap_file_count": 0,
  "overlap_files": [],
  "final_diff_digest": "64-hex",
  "declared_union_digest": "64-hex"
}
```

Definitions:

- `final_diff_digest`: sha256 of canonical sorted list `path\0pre_blob\0post_blob\0mode\0` for every file in `git diff base staging`;
- `declared_union_digest`: same canonical form reconstructed from operation records;
- overlap is not automatically invalid because ordered companions intentionally touch shared files, but every overlap must be expected and review-visible. Unexplained overlap is a defect.

If `unexpected_file_count` is nonzero, inventory status cannot be clean and reviewers must FAIL/abort.

## 8. Reverse-cleanliness evidence

Aggregate object:

```json
{
  "all_operations_reverse_clean": true,
  "reverse_tested_operation_count": 14,
  "scratch_reverse_digest": "64-hex",
  "reverse_failures": []
}
```

Each operation also carries its own reverse fields. Reverse evidence must be exact-byte, not “patch seems reversible.” A reverse failure does not necessarily invalidate inclusion if CTO has separately ruled one-way application acceptable, but it must be explicit and independently reviewed; for current batch doctrine, expected value is all true.

## 9. Digest and canonicalization procedure

The emitter or reviewer must be able to recompute:

1. `artifact_sha256` for every artifact;
2. every pre/post blob id using git object inspection;
3. every file byte sha256/count;
4. final diff digest and declared union digest;
5. canonical inventory digest.

Canonical list encodings must be documented in emitted metadata or stable schema text. Recommended canonical digest input construction:

```text
for each file row sorted by path then old_path:
  path bytes + NUL + old_path bytes + NUL + change_type + NUL +
  pre_blob_sha + NUL + post_blob_sha + NUL + pre_file_sha256 + NUL +
  post_file_sha256 + NUL + decimal pre_bytes + NUL + decimal post_bytes + LF
```

The exact implementation need not exist now, but later implementation must match this specification or a reviewed successor schema version.

## 10. Reviewer acceptance criteria

Independent pre-landing reviewers must recompute and verify:

1. inventory schema exactly `batch-staging-artifact-inventory/v1` or a stricter reviewed successor;
2. operation ordinals exactly match runbook v2 authoritative operation list;
3. artifact hashes/byte counts match canonical artifact files;
4. no validator v1/v2 artifact appears anywhere;
5. optional operation 14 exists iff CTO ratified v3 and exact re-preflight is cited;
6. applied file records reconcile to final diff exactly;
7. pre/post blob and byte identities are correct;
8. reverse cleanliness evidence exists and is classified accurately;
9. unexpected files count is zero;
10. overlap files are explainable ordered-companion intersections;
11. staging commit count from base is exactly one;
12. staging parent/tree/commit hash match the frozen review target;
13. inventory digest recomputation matches exactly;
14. any inventory byte drift invalidates both reviews.

## 11. Failure classification

Inventory defects are composition defects, not prose explanations:

- missing field/schema/version mismatch: invalid evidence;
- artifact hash mismatch: abort staging/restart;
- unexpected file: abort/FAIL;
- digest mismatch: invalid evidence;
- count mismatch: invalid evidence;
- reverse uncertainty: non-evidence unless explicitly CTO-classified;
- branch/base movement after freeze: invalidates review.

No inventory output may be represented as PASS when generated on approximate, dirty, moving, or non-exact bytes.

## 12. Non-goals

This schema does not implement emission tooling, does not choose final branch names, does not certify artifact semantics, does not replace independent code review, and does not authorize Release Tester or any other lane to stage. It is the exact evidence format a later authorized staging operation must emit.
