# RELEASE TESTER — independent review: IVC artifact-root hardening candidate (2026-12-18)

Independent non-implementer review of ci-doctor's candidate patch `lane-evidence/ci-doctor/ivc-artifact-root-hardening-v1.patch` (sha256 `feab2e61a14fff6074412ba5fc58d798f1776884a323e3eb585eb72f8ed500ae`), per the prelanding review requirement reconfirmed in `ci-doctor/ivc-artifact-root-failed-review-anomaly-diagnosis-2026-12-18.md`. Reviewer context: I discovered and documented the original invocation-error defect class in the rehearsal evidence at landed `4d5fb191` — this is my lane's machinery and my defect report, but I am not the patch implementer.

## Verdict: PASS — recommend batch inclusion through the governed channel

## Independently verified (not trusted from the proposal)

1. **Patch integrity**: sha256 matches proposal exactly; LF-only, unified diff, 4,134 bytes.
2. **Byte-exact reproduction in an independent scratch tree** (pin-tip scripts/lib/tests extracted fresh, GNU patch applied outside any parent-repo interference): patched script sha256 `abf41a94da727fa4c1d1b29d51dc046c474755c9596ef241e6c98934f2efcecd` and new CLI test sha256 `997349430277df7144e5bd82e85b91d3b2289841ca3c96e847d8d60314dbc313` — both **exactly** the proposal's claimed post-application blobs.
3. **Negative control executed on my own host**: invocation with the inner `artifacts/` directory → exit 1, stderr exactly `usage error: --artifact-root must be the bundle root containing the artifacts/ directory, not the inner artifacts directory itself`, before any pack evaluation.
4. **Positive control executed**: correct bundle root → evaluation proceeds normally (exit 1 `pack unreadable` on the empty fixture — the ordinary io path, not the shape error). The guard does not interfere with correct invocation.
5. **Edge probe beyond the implementer's test matrix**: bundle root legitimately *named* `artifacts` WITH a nested `artifacts/` inside → guard correctly silent, evaluation proceeds. The nested-existence disambiguation handles the false-positive case as designed.

## Semantic review of the diff

- The guard is basename-equality (case-insensitive — correct for Windows/macOS operators) plus nested-`artifacts/` absence, placed before pack evaluation, exiting 1 which is the pre-existing usage/io code. Exit-code meanings unchanged.
- The only other script hunk is hoisting `path.resolve(artifactRoot)` into `resolvedArtifactRoot` — a pure refactor; the containment/enforcement logic consuming it is byte-identical.
- **No evaluator semantics, containment rules, hash recomputation, registry, waiver logic, or verdict meanings change** — confirmed by direct diff read. This is purely operator-error UX hardening, exactly as scoped.
- Test file covers wrong-inner-dir refusal and correct-root non-confusion. Sound as regression pinning.

## Observations (non-blocking)

- **OBS-1**: heuristic residual — a misinvoked inner artifacts dir that itself contains a subdirectory coincidentally named `artifacts` bypasses the guard. Downstream behavior remains fail-closed (unreadable findings), just with the old misleading message. Acceptable for UX hardening; not a proof mechanism.
- **OBS-2**: the deeper fix remains the batch-2 validation-time root composition design from my disposition document (machinery composes the root itself, eliminating the operator input entirely). This patch is correct as the interim hardening and does not foreclose that design.
- **Host note**: during verification I hit a reproducible `git apply` path-resolution trap — applying inside an untracked subdirectory of a parent repo silently no-ops. Not a patch defect, but operators reproducing on Windows should apply in an independent tree, exactly as the proposal's autocrlf guidance implies.

## Disposition

The candidate is verified byte-exact, semantically clean, control-verified on an independent host, and closes a real operator-safety defect in certification machinery whose misleading output already cost review time in the first rehearsal. Recommend inclusion in the next authorized validation-infrastructure batch.
