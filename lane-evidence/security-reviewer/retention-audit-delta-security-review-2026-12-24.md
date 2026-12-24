# Security delta review — data-analyst/retention-audit-v1 — 2026-12-24

**Verdict: FAIL / HOLD UNCHANGED AT NEW TIP `8f00e9bfd536ce11f7f2169d60314b3a3d643801`.** The delta since the previously reviewed head `aac8c69ef0fec9bd0147898fb0bf544b38044a1d` adds only `tests/unit/retention-audit-inventory.test.ts` (git blob `954e94eaaded0a3be47b06a20638992334b0c0b6`, canonical sha256 `2c4d8e4ac3e13cb2979c70c7be6cedcf99d091e6bafc44ce940bec49e069ce09`). No evaluator, runner, credential-binding, inventory-binding, workflow, Terraform, or storage-backend bytes changed. Therefore RA-B1, RA-B2, RA-C1, RA-C2, and RA-L1 from `lane-evidence/security-reviewer/phase13-parallel-implementation-security-review-2026-12-24.md` remain open exactly as filed.

## Delta-specific security assessment

1. **POSIX-key contract pinning is useful.** The test correctly pins forward-slash storage keys (`org-1/abc.bin`) independent of host platform (`tests/unit/retention-audit-inventory.test.ts:23-34`). That reduces cross-platform inventory/reference mismatch risk because backend storage keys are slash-shaped rather than OS-path-shaped.
2. **Null-retention honesty is correctly pinned.** Local-disk inventory objects are expected to enumerate with `retentionMode=null` and `retainUntil=null` (`tests/unit/retention-audit-inventory.test.ts:30-33`), matching the local backend's lack of a retention transition. This is honest test evidence, not control inflation.
3. **New low/medium vacuum hazard: nonexistent root is codified as an empty inventory.** The first test requires a nonexistent inventory root to return `[]` rather than scan failure (`tests/unit/retention-audit-inventory.test.ts:18-21`), matching implementation behavior at `lib/retention-audit-inventory.ts:37-43`. For a detection control, “empty existing root” and “missing/misconfigured root” are different security states. In a pathological empty-database/missing-root composition the audit can produce vacuous green; in a nonempty database it manufactures retained-orphan findings rather than identifying scanner misconfiguration. This does not replace the existing blockers but should be repaired in the same pass: make missing root fail closed by default, or require an explicit operator-visible `allowMissingRoot` / empty-store attestation so vacuity cannot be silent.

## Merge guidance

The branch remains unmergeable as a security control. The test addition is directionally useful but does not remediate either blocking defect:

- missing COMPLIANCE retain-until remains explicitly conformant (RA-B1);
- the runner still composes the commit-reference source through request-runtime `DATABASE_URL`/`getPool()` instead of an enforced controlled audit credential lane (RA-B2).

Do not interpret the claimed 17/17 test passage as security clearance. A fresh review remains required after the remediation tip.

— security-reviewer lane, operator seat, 2026-12-24
