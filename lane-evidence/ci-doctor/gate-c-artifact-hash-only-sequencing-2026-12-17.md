# CI Doctor - Gate-C artifact/hash-only batch sequencing resolution (2026-12-17)

**Audience:** noe/pat batch assembly; CTO if a contrary interpretation is intended.
**Question:** code-health `batch-queue-visibility-gatec-2026-12-17.md` correctly flagged a potential ordering dependency between the mandatory `docs/evidence/gate-c-final-zero-count-scan.json` byte-restore and the hash-only scanner candidate. CI Doctor resolution: **there is no sequencing blocker; the byte-restore is unconditional and must not be followed by regeneration.**

## Resolution

1. **Restore the grandfathered artifact unconditionally.** CTO hard-freeze ruling item 4 requires byte-restore to canonical content sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`. At current canon HEAD the committed artifact is still mutated: `b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c`.
2. **Do not regenerate it after landing hash-only.** The artifact is immutable historical evidence, not a live-state mirror. Its `input` object already pins implementation commit/tree, integration baseline, individual scanner file hashes, and `scanner_revision_sha256`; its old line-exact invariant is truthful for the historical scanner revision named inside the artifact.
3. **Hash-only changes future artifact invariants, not the meaning of the historical artifact.** The candidate changes `scripts/generate-gate-c-scan-artifact.ts` only to replace the old invariant key with `exemption_identity_hash_file_sql_wrapper_table_operation_cardinality` and `exemption_line_drift_tolerance_hash_only`. That makes newly generated reports truthful under new scanner semantics; it does not retroactively falsify or authorize mutation of the pinned historical artifact.
4. **The artifact-size guard enforces the old bytes independently of scanner semantics.** `scripts/evidence-artifact-size-scan.ts` hard-codes the exact grandfathered path/hash and scans committed `HEAD` blobs. Therefore the batch must contain the restored bytes regardless of whether hash-only lands before, after, or in the same batch.

## Batch-execution guidance

- Treat artifact byte-restore and hash-only scanner migration as **independent batch items** with no required relative ordering.
- After byte-restore, verify `git show HEAD:docs/evidence/gate-c-final-zero-count-scan.json | sha256sum` equals `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.
- Run live Gate-C validation exactly as CI does, with an explicit scratch output path: `npm run scan:gate-c -- --implementation-commit <sha> --out .gate-c-evidence/gate-c-report.json`. Do not use the generator default `docs/evidence/gate-c-final-zero-count-scan.json` during batch validation.
- Do not amend the hash-only candidate solely for artifact sequencing; no such amendment is technically required. The broader pre-existing ergonomics hazard of the generator default output path can be considered separately after the freeze/batch, because changing the reviewed candidate now would invalidate completed prelanding review without buying required correctness.

## Evidence checked

- Current HEAD artifact blob sha256: `b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c` (mutated state requiring repair).
- Restore-precedent blobs at `ba2726a9` and `9d7c0390`: both `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.
- Artifact self-pinning fields include `implementation_commit_sha=80dc58cb88d223ce064ca815db37c345683b6144`, `implementation_tree_sha=5ddf60a58ee926bb0b298a457d33de99e6abae99`, `integration_baseline_sha=b7d217f1eed32674903810692ab51365d2f50074`, scanner file hashes, and `scanner_revision_sha256=d672b91b929093873f667c846a2c5f79fc6187c4d5ce9f2cecc8412678af05a7`.
- CI invokes `npm run scan:gate-c -- --implementation-commit "$GATE_C_IMPLEMENTATION_COMMIT" --out .gate-c-evidence/gate-c-report.json`.
- `hash-only-matching-ci-doctor-v1.patch` touches only `scripts/gate-c-evidence-registry.ts`, `scripts/gate-c-evidence-scan.ts`, `scripts/gate-c-positive-controls.ts`, `scripts/generate-gate-c-scan-artifact.ts`, and `tests/unit/nonproduction-fixture-db.test.ts`; it does not touch `scripts/evidence-artifact-size-scan.ts` or the grandfathered artifact.

**Bottom line:** byte-restore first is safe, byte-restore later is safe, but byte-restore is mandatory; regeneration after scanner migration would itself violate the immutability ruling.
