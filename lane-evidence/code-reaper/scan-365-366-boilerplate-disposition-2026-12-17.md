# Code Reaper — scan-365/366 control-plane boilerplate disposition

Date: 2026-12-17  
Lane: `code-reaper`  
Base commit at analysis start: `b3dde3530cda181534de316cf5fe2c19b79a6da4`  
Lane heartbeat/claim commit: `0a6d64b4b1f3b8198f7c8ff6e770bbec20a12d99`  
Freeze posture: lane-evidence only; no product-surface file was modified or committed.

## Verdict

**Defect substantiated.** The justification boilerplate copied into scan-373 is present in scan-365 and scan-366, and it is factually incorrect for their target tables. `users` and `auth_sessions` are both in the eight-table auth/control-plane FORCE-RLS set in `db/migrations/0230_auth_control_plane_forced_rls.sql` (the migration's `v_target_tables` array names `users` first and `auth_sessions` second). A justification that says these inserts "touche[] no governance control-plane table" is therefore false as written.

Arrangement legitimacy is **not** impugned by this finding. The defect is justification accuracy, not access admissibility: the fixture rows are synthetic arrangement-plane state inside migration-owner fixture lanes, while behavior evidence comes from subsequent governed actions/database enforcement.

## Mechanical lineage finding

The exact lineage is broader than scan-365/366:

- `scan-327` (`users`, sqlSha256 `25f316074b9959089f0b654f199941d6fcca721873430535b094e41c943c12b4`) contains the false denial.
- `scan-328` (`auth_sessions`, sqlSha256 `db25acd3586f416537c8a73b4001a7b790d805a66778168e9e0730c296e35ee5`) contains the false denial.
- `scan-365` repeats the scan-327 SQL hash and explicitly says it "Mirrors scan-327 verbatim".
- `scan-366` repeats the scan-328 SQL hash and explicitly says it "Mirrors scan-328 verbatim".
- `scan-373` uses a different SQL hash but explicitly says it "Mirrors scan-365 registration shape"; CI Doctor already has a scan-373-only correction patch.

Therefore a scan-365/366-only correction closes the immediate escalation but leaves the source entries scan-327/328 false. A scan-373-only correction likewise does not close the lineage.

## Broader lexical class — escalation boundary

A mechanical registry parse found **168 entries** containing the exact denial phrase `touches no governance control-plane table`. Of those, **160 entries target `users` and/or `auth_sessions`** (126 `users`, 36 `auth_sessions`; some entries target multiple auth-control-plane tables), across 62 distinct SQL hashes. Full machine inventory: `control-plane-denial-boilerplate-inventory-2026-12-17.json`.

This inventory is not a recommendation to mass-edit 160 entries. The entries have different approval sources and adjudication statuses, and some predate the current auth-control-plane hardening state. It does mean scan-365/366 should not be represented as an isolated two-entry typo. Security/CTO must decide whether the historical mass-registration phrase meant something narrower than auth control-plane; if not, a broader mechanized correction program is required.

## Staged patch candidates

Both candidates touch only `scripts/gate-c-evidence-registry.ts` when eventually applied. They are staged here as patch files only and are **not landed**.

| Candidate | Scope | SHA-256 (canonical LF bytes) | Disposition |
|---|---|---:|---|
| `scan-365-366-control-plane-justification-narrow-v1.patch` | scan-365/366 only | `391cb1443d95419ab1394e4e56d346a7fd726e6af111068fdc2208b5e904902e` | Fallback if CTO limits scope strictly to the assigned escalation. Leaves scan-327/328 false. |
| `scan-327-328-365-366-control-plane-justification-root-class-v1.patch` | scan-327/328 roots plus scan-365/366 copies | `d72f74c97f4007322f360763f60f670546a242fc9938a42b0bb176827ea26662` | Recommended minimum lineage closure, but requires explicit Security/CTO acceptance because scan-327/328 carry Security authorization-of-record/Pluto adjudication text. |

Existing scan-373 patch reference: `lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch`, canonical-LF SHA-256 `e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf` (host CRLF checkout hashes differently; canonical bytes were obtained with `git show HEAD:...`).

## Execution evidence actually performed

Executed from repository root `C:\Users\scara\lane-work\code-reaper`:

1. `git apply --check lane-evidence/code-reaper/scan-365-366-control-plane-justification-narrow-v1.patch` — **OK**.
2. `git apply --check lane-evidence/code-reaper/scan-327-328-365-366-control-plane-justification-root-class-v1.patch` — **OK**.
3. In temporary directories outside the repository, applied the existing scan-373 patch followed by each candidate. Both compositions applied cleanly:
   - scan-373 + narrow candidate — **COMPOSE_OK**.
   - scan-373 + root-class candidate — **COMPOSE_OK**.
4. For each composed temporary registry file, ran TypeScript `transpileModule` syntax transpilation using the already-installed TypeScript package in the sibling metric checkout. Both reported `TS_TRANSPILE_OK candidate-input errors=0`.

No database-backed test, full `tsc --noEmit`, lint, Gate-C scan, or product test was executed by this lane. TypeScript `transpileModule` is a syntax/transpilation check only, not typechecking. No PASS claim is made beyond the exact apply/compose/transpile evidence above.

## Reproduction commands

```bash
# Canonical input blob under analysis (git blob, not host-checkout bytes)
git hash-object scripts/gate-c-evidence-registry.ts
# observed: d2e6a5e46e3420acac528af8a0392b2b63d8b581

# Candidate hashes (canonical LF bytes)
sha256sum lane-evidence/code-reaper/scan-365-366-control-plane-justification-narrow-v1.patch
sha256sum lane-evidence/code-reaper/scan-327-328-365-366-control-plane-justification-root-class-v1.patch

# Apply checks
git apply --check lane-evidence/code-reaper/scan-365-366-control-plane-justification-narrow-v1.patch
git apply --check lane-evidence/code-reaper/scan-327-328-365-366-control-plane-justification-root-class-v1.patch

# Existing scan-373 canonical patch hash
git show HEAD:lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch | sha256sum
```

## Recommendation to Security/CTO

Use the **root-class candidate** if the program intends the registry's justification text to be internally truthful rather than merely leaf-corrected. Treat the larger 160-entry lexical class as a separate Security/CTO adjudication item; do not let the scan-365/366 closeout imply that larger class was reviewed or corrected.

## Addendum — origin-tip revalidation after branch evidence advancement (2026-12-17T18:30Z)

After resuming, Code Reaper fetched `origin/devin/phase11-ancillary-election-consent` at `ca62e137308f77c625a00182858d94fcb5d0054c`. The branch had advanced 128 commits beyond this lane's original local base, but mechanical comparison showed **no drift** in `app/`, `components/`, `lib/`, `scripts/`, `tests/`, `db/`, `deploy/`, `infra/`, `package.json`, or `package-lock.json`; in particular `scripts/gate-c-evidence-registry.ts` is unchanged.

Executed in detached worktree `C:\Users\scara\lane-work\code-reaper-tip-verify` at `ca62e137308f77c625a00182858d94fcb5d0054c`:

```bash
git apply --check ../code-reaper/lane-evidence/code-reaper/scan-365-366-control-plane-justification-narrow-v1.patch
# observed APPLY_CHECK_OK
git apply --check ../code-reaper/lane-evidence/code-reaper/scan-327-328-365-366-control-plane-justification-root-class-v1.patch
# observed APPLY_CHECK_OK
```

This revalidates only exact patch applicability at the fetched tip. It is not a renewed typecheck/scan validation of the scan-365/366 candidates and does not alter the Security/CTO adjudication boundary above.

## Addendum 2 — combined v2 supersedes the leaf patch candidates (2026-12-17T19:16Z)

Fleet state changed after this lane's first disposition. CI Doctor published `lane-evidence/ci-doctor/scan-365-366-373-text-correction-ci-doctor-v2.patch`, canonical SHA-256 `f37082d5c26c4f08da725cc7ae7c433c441e6fcf40ba467b40cec560c522ed75`, correcting scan-365, scan-366, and scan-373 in one occurrence-specific patch. Noe independently reviewed that exact artifact and published patch-level semantic/mechanical PASS in `lane-evidence/noe/scan-365-366-373-combined-review-2026-12-17.md`. The current Noe batch manifest row 8 carries that v2 artifact as patch-level complete, subject still to composed exact-tree dual pre-landing PASS.

Consequences for Code Reaper's earlier candidates:

1. **Do not use the narrow Code Reaper scan-365/366-only patch** for batch composition. It is superseded by the combined v2 artifact, which also corrects scan-373 and uses more occurrence-specific admissibility text.
2. **Do not use the Code Reaper root-class patch as the scan-365/366 batch vehicle** without fresh Security/CTO adjudication. It was authored before the combined v2 artifact and before Security's combined-sweep requirement.
3. The original Code Reaper lineage finding remains mechanically relevant: v2 corrects scan-365/366/373 only. It does **not** correct scan-327/328, the root identical-SQL registrations identified in this report, and it does **not** adjudicate the broader 160-entry `users`/`auth_sessions` denial-phrase inventory. Those remain Security/CTO scope decisions, not silently closed items.

Code Reaper therefore treats the assigned scan-365/366 leaf disposition as fleet-complete at patch level through CI Doctor v2 + Noe PASS, while preserving the root-class/broader-class advisory as an open Security/CTO adjudication input.
