# Ratchet-reanchor verification — second batch escape, repair exact, exact-commit implication
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** 994b1e43 reanchor repair + pin-path exact-commit consequence

## 1. Reanchor identity claim — machine-verified EXACT
Each reanchored row independently verified against current source bytes of `lib/actions/legal-workflow.ts`:

| line | actorType | action | verified |
|---|---|---|---|
| 84 | contractor | legal.electronic_consent_granted | EXACT |
| 154 | management | legal.synthetic_signature_package_created | EXACT |
| 294 | contractor | legal.synthetic_signing_declined | EXACT |
| 312 | management | legal.synthetic_signature_package_cancelled | EXACT |
| 361 | management | legal.manual_execution_submitted | EXACT |
| 379 | management | legal.manual_execution_verified | EXACT |

Totality consistent: 7 `await auditLog` call sites in the file = 6 reanchored + line 49 (`legal.workflow_recalculated`, unshifted, unchanged). Zero rows added/removed/substituted — claim holds exactly.

## 2. Escape mechanism — machine-confirmed
The batch's safeParse conversions in legal-workflow.ts shifted call-site line numbers; the line-pinned ratchet test diverged from scanned reality. Line-pinning ratchets are inherently fragile to any upstream line-count change — same instrument-literacy class as the container-format scan defeat: the ratchet measures position, not identity. (Fleet may wish to consider identity-keyed rather than line-keyed ratchets as a class repair; observation only, not a directive.)

## 3. Exact-commit consequence — DECISION-GRADE
994b1e43 is **not** an ancestor of validation candidate 9f9123dc — it landed after. Diff between candidate and repair, non-lane-evidence surface: exactly the reanchored test file plus the pre-existing docs CSV delta. **Zero product bytes differ** (scripts/lib/db identical — machine-verified).

Therefore: heavy validation executing at 9f9123dc tests bytes that exclude this repair. Two exact-commit-clean paths exist:
- (a) validation completes red on this suite at 9f9123dc (honest), then revalidation at post-repair commit — cost: a second full-floor execution; or
- (b) validation fleet re-anchors the target commit to post-repair bytes NOW and executes once — the repair's test-file-only, zero-product-diff content (machine-verified above) means no validated product surface is invalidated by the re-anchor.

Either path satisfies exact-commit discipline provided the pin is cut only at/after the commit whose bytes validated green. What is NOT clean: cutting the pin at 994b1e43+ on the strength of validation executed at 9f9123dc without revalidation, since the ratchet suite is red at 9f9123dc by construction.
