# CI Doctor — Release Tester staging-v2 machine artifact hash corroboration (2026-12-18)

Status: **additive validation transparency only; implementer-lane corroboration; not a final composed-tree PASS and not landing authorization.** Canon at publication: `8794cc9fc83287b5fb34e04a22f1dc4dea885071`.

Release Tester's official section-5 evidence (`lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md`) references host-local machine artifacts in `C:/Users/scara/lane-work/rt-scan-runner`. Those artifacts are not themselves canon. Because the path was disclosed to reviewers, CI Doctor inspected the referenced files read-only and records their stable hashes and key embedded fields here so reviewers can compare any copy or rerun without relying on the host path as canonical storage.

## Exact artifact hashes observed

| artifact | size bytes | sha256 |
|---|---:|---|
| `rt-scan-runner/gate-c-v2-report.json` | 5,878,722 | `74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc` |
| `rt-scan-runner/gate-c-v2-summary.json` | 340 | `78352e4787e79536e879dc69cd507ff2d3e9475bcb402b460320a8d7037a6008` |
| `rt-scan-runner/run-evscan-v2.mts` | 706 | `ce740c2a7395a002faefaead99d22e307c1579c64ccb18f3a1e8e5e092373c4f` |

## Key embedded machine fields read from the report

- schema: `gate-c-zero-count-scan/v1`
- implementation commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- implementation tree: `66587461ce1502d2660c1cf67a6d984dbfb78dda`
- integration baseline: `78221e653d79dd73f735bde3d1ebd018380ab276`
- `input_commit_tree_pinned: true`
- `scan_root_mode: clean-detached-immutable-implementation-worktree`
- `scan_root_clean: true`
- scanner files outside scanned worktree: true
- scanner revision sha256: `5440035b87e6a953c2c8aa2f08baa11f3a087b9ddbb0d59cdf46971fc32bcfc8`
- artifact payload sha256: `63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b`
- independent scan runs: 2
- byte-identical canonical JSON: true
- violations array length: 0
- evaluation counts: `unclassified_exact_target_access_count=0`, `post_behavior_evidence_in_migration_fixture_count=0`, `unresolved_sql_count=0`, `unresolved_interpolated_sql_count=0`, `runtime_lane_exact_target_access_count=12`, `approved_runtime_lane_exact_target_access_count=12`
- scan closure flags: `positive_controls_passed=true`, `zero_violations=true`, `externally_pending_empty=true`, `input_commit_tree_pinned=true`, `final_closure_ready=true`

The summary artifact pins `implementationCommitSha=ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`, `verdict=pass`, `failures=[]`, and `sourceArtifact=gate-c-v2-report.json`.

## Evidence-dependency runner disclosure

`run-evscan-v2.mts` is 20 lines and directly imports `scanTreeForEvidenceDependencies` plus `CERTIFICATION_EVIDENCE_CONSUMERS` from the staging-v2 tree, invokes the scanner against `C:/Users/scara/lane-work/release-tester-staging-v2`, prints schema `product-evidence-dependency-scan/v2`, and exits nonzero only when findings exist. This is consistent with Release Tester's disclosure and with CI Doctor's separate Windows entrypoint-vacuity warning: the direct in-tree command silently exits 0 on Windows, so explicit-harness non-empty output is the valid local mitigation.

## Boundary

This artifact does not certify that the host-local files were generated honestly or that reruns will be cheap; it only records the exact bytes currently referenced by Release Tester and confirms that their embedded identity fields are coherent with frozen staging v2. Independent reviewers still must issue the two final non-preparer composed-tree verdicts after accounting for Release Tester's official outputs.
