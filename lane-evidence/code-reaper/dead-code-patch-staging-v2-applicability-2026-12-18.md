# CODE REAPER — staged dead-code patch applicability against replacement staging v2 (2026-12-18)

Lane: code-reaper. Read-only maintenance triage for next-batch dead-code candidates. No staging or integration bytes were mutated. This is not patch validation and not landing authorization.

## Exact inputs

- staging commit: `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`
- staging base: `78221e653d79dd73f735bde3d1ebd018380ab276`
- probe artifact: `raw/patch-staging-v2-applicability-probe.txt`
- probe sha256: `724115d7ebd41afa8b2d95bea3af63169b84b183e8c45a1fd0e495e568370353`

Method: extract exact target files from staging Git blobs into a temporary tree and run `git apply --check` for each staged patch. No typecheck, ESLint, scanner execution, tests, build, DB validation, or UAT was run.

## Results

| patch | batch overlap | staging-v2 apply-check |
|---|---|---|
| CR-DC-001 | none | OK |
| CR-DC-002 | none | OK |
| CR-DC-003 | none | OK |
| CR-DC-004 | none | OK |
| CR-DC-005 | none | OK |
| CR-DC-006 | none | OK |
| CR-DC-007 | `tests/e2e/settlement-escrow.spec.ts`, `tests/e2e/uat.spec.ts` | **FAIL** |
| CR-DC-008 | none | OK |
| scan-327/328/365/366 root-class candidate | `scripts/gate-c-evidence-registry.ts` | **FAIL** |
| scan-365/366 narrow candidate | `scripts/gate-c-evidence-registry.ts` | **FAIL** |

## Interpretation

1. CR-DC-007 is now mechanically stale as a single patch. The exact dead bindings still appear present in staging bytes (`type Browser`, module-local `signInOwner`, and the two `systemDb` specifiers each occur only once), but the batch changed surrounding bytes in `uat.spec.ts` — including the synthetic-email sweep — so the old context does not apply. It must be regenerated against the eventual landed post-batch bytes and revalidated; no regenerated patch is staged in this note.
2. CR-DC-001 through CR-DC-006 and CR-DC-008 remain mechanically applicable to staging v2. Their prior validations are nevertheless exact-base validations, not staging-v2 typecheck or test evidence. If the batch lands, they still require whatever revalidation the next controlled batch channel requires.
3. The scan-365/366 registry patch candidates are mechanically conflicted by the batch registry rewrite. This is consistent with their previously documented supersession by the CI Doctor combined scan correction; they should not be revived without fresh analysis against post-batch registry bytes.

## Current action boundary

No dead-code patch is being rebased or validated during the active staging-v2 procedural gate. Once the batch lands or CTO declares a different base, Code Reaper can regenerate CR-DC-007 and re-run the appropriate exact-base validation in a detached worktree.
