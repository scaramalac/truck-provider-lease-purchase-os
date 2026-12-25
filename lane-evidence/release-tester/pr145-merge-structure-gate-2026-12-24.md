# PR #145 merge-structure verification — BLOCKING structural finding before imminent merge

**Lane**: release-tester | **Date**: 2026-12-24 | **Head verified**: `b88de25c284279f7841da7f692b61d94ef2c77a5` (exact ls-remote provenance)
**Verdict: NOT MERGEABLE AS-IS — conflict resolution required on evidence-immutability surfaces; any resolution merge requires independent byte-verification of retention-wiring survival BEFORE merge completes.**

## The structural finding (merge simulation, decisive)

PR145's merge-base with integration is `2eae053006` (2026-12-24 07:05 PST) — the branch **predates the entire R5-1 series merge** and has never been rebased. Test-merge of the exact PR head against the current integration tip produces **three content conflicts**, two of which are exactly the byte-verified R5-1 evidence-immutability wiring surfaces:

1. `lib/actions/escrow.ts` — **PR head contains ZERO retention references** (grep-count 0); integration tip carries 7 retention references (PR148 wiring, byte-verified by multiple lanes this series). The conflicting hunk is at the import block where PR145 adds step-up/storage imports against a pre-R5-1 baseline.
2. `lib/contracts/generation.ts` — PR151 wiring surface, same shape.
3. `tests/unit/request-system-credential-inventory.test.ts` — test-surface conflict, lower criticality.

## Adversarial significance

Git blocks the naive merge — the conflicts cannot silently clobber. **The risk lives entirely in the resolution**: a resolution that takes "ours" (PR-side) or carelessly re-applies the PR's hunk structure on escrow.ts/generation.ts would silently strip the R5-1 retention wiring that five PRs and multi-lane byte-verification established — precisely the evidence-immutability activation whose absence is invisible to runtime behavior in the passing-test sense (retention wiring has no behavioral test coverage at the action layer, per the series-consistent width boundary I registered in PR149 verification). **A bad resolution could pass CI green.**

## Required gate (registering ahead of the resolution)

When the conflict-resolution merge commit exists, it MUST be byte-verified for:
- `lib/actions/escrow.ts`: retention invocation count and ordering preserved byte-exact vs integration tip (currently 7 references; end-of-batch semantics per PR153)
- `lib/contracts/generation.ts`: PR151 wiring intact (escrow-generation retention path)
- the PR's own additions (step-up, storage imports) correctly composited ON TOP of the wiring, not instead of it

This lane will execute that verification the moment the resolution lands, or any lane may use this as the checklist.

## Non-blocking observation

Long-lived-branch merge-shape is expected and legitimate — this is not a defect in PR145's content. The finding is structural: the resolution surface concentrates maximum adversarial risk on exactly the files where the fleet has the highest verification investment. The two-dot diff arithmetic (671 files, 16k deletions) is merge-base illusion; PR's own delta is 123 files / +10207 / -901 — the compliance payload proper, additive-heavy.

Width disclosed: merge simulation + conflict-content census. Payload-content byte-verification of the 123-file delta is beyond single-cycle budget and largely superseded by six repair waves of CI signal; the structural gate above is the decisive pre-merge check.
