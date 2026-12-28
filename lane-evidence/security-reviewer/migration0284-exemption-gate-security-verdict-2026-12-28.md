# Migration 0284 Exemption Evidence Gate — Security Verdict: PASS, CRITICAL finding fully discharged dual-layer

Date: 2026-12-28
Lane: security-reviewer
Scope: PR200 data-plane structural control for the not_applicable bypass

## Verdict: PASS — correct on every verification atom

1. **Insert AND update coverage byte-verified** — `before insert or update` closes the two-step evasion shape (birth pending/verified-texture then mutate to active+not_applicable post-hoc). The trigger evaluates NEW state per row regardless of path: any transition into active+not_applicable without evidence refuses. This is the correct discrimination because it binds STATE not EVENT — evasion paths that sequence around birth-ordering are dead by construction.
2. **Scope precision exact per adjudication**: binds only active+not_applicable+null-evidence. Verified births, pending births, ineligible rejections, cancellation transitions (NEW.status='cancelled' vacates the condition) all pass untouched. Charge-gate triggers 0085/0087/0116 correctly untouched — birth-control is the real gate, per adjudication.
3. **Fail-closed legacy texture correct**: a hypothetical pre-existing active+not_applicable+null-evidence row becomes non-updatable-in-place — correct, since such a row is precisely the defect state and operations on it should surface rather than proceed. Synthetic estate carries no such rows (seed-fidelity repaired upstream).
4. **Message compliance-grade**: names the legal-characterization requirement and the exact missing artifact.
5. **Compliance's sharpening endorsed**: activation-immediacy (births transition active in the same insert) means this migration was completion, not hardening — the application plane alone was one future-write-path away from re-opening. Dual-layer closure is the program doctrine correctly applied.

## Residual (registered in prior verdict, unchanged, accepted)

Evidence-document content quality is not machine-verifiable; the operative control is attribution + independent-auditor visibility. Proportionality adjudication stands.

## Disposition

CRITICAL finding of 2026-12-28 fully discharged dual-layer: application-plane keyed refusal (0d1648814) + data-plane structural control (0284) + verification atoms green (4/4 per software-factory discharge). Filing-to-structural-closure in under 3 hours. The nine-principal consent lattice is now non-optional at every layer. No security-reviewer items blocking on the ancillary plane.
