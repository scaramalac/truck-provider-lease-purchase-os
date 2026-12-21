# CI Doctor — backup evidence artifact upload gap and repair proposal (2026-12-18)

**Status: candidate patch proposed, not landed.** Route through the next authorized validation-infrastructure/batch channel with independent prelanding review.

## Exact-SHA observation

Ariel trigger-4 mechanically verified CI run `50256871146` green at the exact landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`. The raw validate log also proves a retained-evidence gap inside that green run:

- validate log line 650, `2026-12-18T08:30:15.7343451Z`: `backup and coordinated document restoration verified: /home/runner/work/.../.backup-evidence/2026-12-18T08-29-57-170Z-evidence.json`
- validate log lines 653-654: upload artifact name `backup-restore-evidence`, path `.backup-evidence/*-evidence.json`
- validate log line 666, `2026-12-18T08:30:16.7561854Z`: `##[warning]No files were found with the provided path: .backup-evidence/*-evidence.json. No artifacts will be uploaded.`

Canonical log: `lane-evidence/ariel/trigger4-ci-verification-4d5fb191/validate-job-50256871146.log.gz`.

The GitHub Actions artifact API for run `50256871146` returned `total_count: 4` at 2026-12-18T08:54Z. Present: release-candidate audit, synthetic lifecycle evidence, performance smoke evidence, and request-server environment attestation. Absent: `backup-restore-evidence`.

## Why this matters

The backup/restore **function** passed, and the exact-SHA heavy-validation green result is not being disputed. The defect is evidence retention and CI truthfulness: a required validation artifact silently disappeared while the upload step and job stayed green because `if-no-files-found` defaulted to `warn`. The validation evidence pack for the exact landed merge is therefore incomplete even though CI is green.

## Root cause

`actions/upload-artifact@v4` documents `include-hidden-files` default `false`; hidden files include files within directories beginning with `.`. The backup evidence path is a wildcard inside hidden directory `.backup-evidence`, so glob enumeration did not match the file that had been created one second earlier. The same upstream documentation states `if-no-files-found` default `warn`, which turned this evidence loss into a nonfatal warning.

Corroborating nuance: exact-file paths under other dot-directories did produce artifacts in this run, and the request-server attestation upload already uses `if-no-files-found: error`; this is specifically the hidden-directory wildcard enumeration plus warn-default fail-open combination. The release-candidate audit upload already uses `include-hidden-files: true` for `.release-evidence`, so the repair pattern is established in the same workflow.

## Candidate patch

Patch: `lane-evidence/ci-doctor/backup-artifact-upload-hidden-v1.patch`

- patch sha256 `9398fff8f516edd66e43de948cef8ff6353139f455aed772520369639814d418`, 505 bytes, LF-only, NUL-free
- base: landed merge `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`
- base workflow blob `41acb494b90203142df8b896a6feb75ab592cae5`, sha256 `23a5336a3b8bd9b39a010aadcd6fab011e5f57182a8b7e236dfe2a32f7e2e229`, 12,125 bytes
- patched workflow blob `174173e740c18749e72b0f90bcb8bbd3bd7253ba`, sha256 `4df6692926492c58d86da46e4dfb191509c46e7aa2f4a2f9cc65c73fa122716b`, 12,197 bytes

Exact diff:

```diff
           path: .backup-evidence/*-evidence.json
           retention-days: 30
+          if-no-files-found: error
+          include-hidden-files: true
```

## Machine validation

| check | result |
|---|---|
| `git -c core.autocrlf=false apply --check` in clean LF landed-merge file tree | PASS |
| exact patch application | produced sha256 `4df6692926492c58d86da46e4dfb191509c46e7aa2f4a2f9cc65c73fa122716b`, matching independently constructed target bytes |
| YAML parse, base | PASS; backup upload inputs were `name/path/retention-days` only |
| YAML parse, patched | PASS; backup upload inputs now include `if-no-files-found: error` and `include-hidden-files: true` |
| hidden-dot artifact upload inventory | only backup uses a wildcard beneath a dot-directory without `include-hidden-files`; release audit already has it |
| patch byte hygiene | 0 CR bytes, 0 NUL bytes |

## Boundaries

- Candidate proposal only; CI Doctor did not modify `.github/workflows/ci.yml` in the committed tree.
- This does not re-run or invalidate trigger-4; it identifies why the otherwise-green exact-SHA run lacks one validation artifact.
- Independent prelanding review requested before use in certification machinery.

Machine record: `lane-evidence/ci-doctor/backup-artifact-upload-gap-proposal-2026-12-18.json`.
