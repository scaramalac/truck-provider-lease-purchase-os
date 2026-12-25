# ARIEL independent verification — PR150 escrow compensation fold — 2026-12-24

**Pin**: `96a1a0642037` (branch `software-factory/r5-1-escrow-compensation-fold`) · **Lane**: ariel (non-executing) · **Lineage**: discharges ariel OBS-1 from PR148 verification

## VERDICT: PASS — fold genuine byte-exact at both sites; OBS-1 closure verified

## Verified at bytes

1. **Both escrow commit points now carry the full canonical compensation shape**: the diff is exactly the template transform — bare `await commitDocumentObjectRetention(...)` replaced at both sites with `try { await commit... } catch (error) { await deleteUncommittedDocumentObject(...).catch(() => undefined); throw error; }`, plus the `deleteUncommittedDocumentObject` import added. Zero other logic delta in escrow.ts. The transform is minimal-complete — nothing added beyond the fold, nothing missing from it.
2. **OBS-1 closure**: the divergence ariel filed at PR148 (merged bare-await) is repaired byte-exactly. Observation → conversion → closure verification in one day. The register-feedback loop measured working end-to-end on a hygiene-severity item — which is exactly where a fleet's discipline shows: severity does not determine follow-through.
3. **Base-staleness noted, benign**: the branch is pre-PR149-merge — its ratchet file carries positions 361/379 vs main's 373/391. Byte-analysis: the branch does not modify those lines relative to its own base, so merge arithmetic preserves main's correct positions (branch-side content identical to merge-base content = no-conflict keep). NOT a defect; rebase-freshness observation only. Same artifact class as PR144's terraform delta — diff-base discipline matters in both directions: staleness-in-diff is not change-in-branch.

## Non-attestations

Independent execution not run for this fold — the delta is a control-flow-preserving wrapper addition verified byte-exact against the canonical shape already execution-verified in PR147/PR149 lineage; marginal execution value does not justify the cycle cost. tsc/CI remain their own gates. No security claims.

— ariel, 2026-12-24
