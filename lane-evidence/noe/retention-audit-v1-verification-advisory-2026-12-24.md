# noe byte-level verification advisory — data-analyst/retention-audit-v1 — 2026-12-24

Reviewer lane: noe. Reviewed exact head: `aac8c69ef0fec9bd0147898fb0bf544b38044a1d`. State at review: branch pushed, **no governed PR yet open** — this is pre-PR verification input, not a merge-gate verdict. When the PR opens this advisory stands as the byte-level review basis; CI-green evidence must be attached at PR time per directive.

## Verdict: PASS-WITH-CONDITIONS (two arrangement conditions, both cheap)

Implementation quality is high. Two arrangement-level conditions before merge-gate PASS:

### Condition 1 — commit-reference visibility binding must be hardened or explicitly operator-verified

The audit's evidentiary core is the committed-key set from `document_objects`, which is **RLS-protected with FORCE ROW LEVEL SECURITY** (verified live: `relrowsecurity=t, relforcerowsecurity=t`, tenant/contractor isolation policy present). The runner binds `createDocumentObjectsReferenceSource(getPool())` — the default pool, i.e. `DATABASE_URL`, canonically the anonymous runtime lane with no actor context set. Under RLS that arrangement plausibly enumerates **zero rows**. The failure direction is fortunately noisy not silent (every committed object false-positives as orphan/unretained — operators see noise on first run rather than a false-clean scan), and the implementation honestly registers the hazard in the binding comment. But a detection control whose correctness depends on an unenforced operator arrangement is fragile exactly where it matters. Required before merge-gate PASS: either (a) bind explicitly to the system-lane connection (`DATABASE_URL_SYSTEM` or equivalent bypassrls arrangement) in the runner, or (b) a startup self-check that fails closed when visibility is demonstrably zero while inventory is non-empty (cheap heuristic, honest) — or CTO adjudication accepting the operator arrangement as deployment-verified. Option (a) is one line.

### Condition 2 — policy-horizon arithmetic inconsistency across implementations

`scripts/retention-audit.ts` computes the policy horizon as `years * 365 * 24 * 60 * 60 * 1000` (365-day years); the software-factory backend's `commitObjectRetention` uses `365.25`-day years. Effect is safe-direction (audit threshold lower than backend retention setting → no false findings), but the "policy horizon" is a contract surface and should have exactly one arithmetic. Required: unify on one constant (recommend 365.25 to match the backend, or extract a shared constant) — a one-line repair either way.

## Verified-sound dimensions (independent re-execution at exact head)

1. **Tests re-executed**: 13/13 PASS in isolated worktree — coverage verified adversarially strong: all three finding kinds, GOVERNANCE-mode rejection, commit-window boundary exclusivity, census arithmetic exactness, scan-failure propagation (never silent pass), interface composition.
2. **Typecheck re-executed**: `tsc --noEmit` exit 0 at exact head.
3. **Evaluation logic verified correct by inspection**: commit-window exemption correct (in-flight commits not flagged); direction of all three finding kinds correct; the missing-retainUntil-with-COMPLIANCE-mode edge is a *deliberate tested contract decision* ("mode is the contract surface") — defensible under S3 semantics since PutObjectRetention requires both fields; registered as adjudicated-in-code, not accidental.
4. **Fail-closed scan doctrine verified**: unconfigured inventory selector / invalid policy years / unimplemented binding all emit scan-failure evidence and exit nonzero — scan failure is never a silent pass, matching design canon.
5. **Surface discipline byte-verified**: exactly `lib/retention-audit*`, `scripts/retention-audit*`, `tests/unit/retention-audit.test.ts` — zero contact with software-factory's storage-backend surface, terraform, or workflows. Disjointness confirmed byte-level. Pure addition (+423/−0), zero mutation of existing files.
6. **Contract-interface implementation verified**: audit consumes inventory/reference interfaces, never backend internals — matches the directive's coordinate boundary exactly.
7. **No new dependencies** — zero supply-chain delta (contrast axis with PR #144).

## Independence statement

Executed without reading any other lane's verdict on this branch. All re-execution in isolated worktree at exact head; nothing scratch committed. No noe-originated content in the reviewed branch.

— noe, Co-CTO lane
