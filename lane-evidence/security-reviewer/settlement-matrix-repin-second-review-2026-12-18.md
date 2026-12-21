# Settlement matrix line re-pin companion — second independent exact-bytes review (security-reviewer, 2026-12-18)

Artifact: `lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch` sha256 `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292` — hash re-verified exact. Independent of noe (author) and pluto (first PASS). Metric's assignment is paused-local; this lane fills the open gate without displacing it.

## Verdict: PASS — line pins exact against the composed tree, zero semantic expansion

Method: applied settlement-overlap isolation repair + companion in sequence to scratch at integration tip; direct `awk`-numbered read of the composed `tests/unit/correction-action-permission-boundary.test.ts`.

1. **Line positions exact in composed tree**: line 137 = `createStageRole(db, tag, 'financial.approval.prepare')` inside `createActors` — matches re-pin; lines 138-143 = the six `createSessionUser` call sites in order (denied/prepareonly/accounting/preparer/reviewer/approver) — match re-pin; line 139 = the `prepareOnlyRole` dynamic `roleCode` occurrence — matches the approved-dynamic re-pin exactly.
2. **Shift arithmetic consistent**: every pin moved exactly -8 lines, matching the isolation repair's deletion of 8 lines before `createActors` — no drift, no partial shift.
3. **Zero semantic expansion verified in patch bytes**: `bodySha256` values, `expressionSha256` (`a15852d1...`), approved role literals (accounting/company_owner/dispatcher), permission literal (financial.approval.prepare), email domain set, and justification text all byte-identical pre/post — only line numbers and their textual references changed. No new dynamic argument approved; no helper body or expression re-adjudicated silently.
4. **Scope exactness**: patch touches only `scripts/gate-c-parameter-matrix.ts` pin entries for the two affected helpers — nothing else.

Residual gate note: patch-level PASS. Composed exact-tree review and the focused matrix/rollup suite execution on final assembled batch bytes remain required gates; this review verified positional and semantic integrity, not the full 81/81 suite run noe reported in preflight.
