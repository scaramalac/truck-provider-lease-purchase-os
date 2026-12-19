# Orphan adjudication addendum — activity-based exclusion corrections (2026-12-19, code-health)

Addendum to `orphan-branch-byte-adjudication-2026-12-19.md`. Tip-commit activity analysis of
all 63 residuals surfaced two false positives and one methodological caveat — published
before integration-lead consumes the parent artifact.

## Corrections

1. **`devin/g1-domain-contract-v02-hardening` is ACTIVE WORK, not an orphan — exclude from
   closure.** Tip commit 1.3h old: software-factory heartbeat "owner decisions landed, G1
   track not yet open". The 12 absent-in-canon files are the G1 hybrid-operating-model
   domain-contract work product (contracts, probe matrices, vocabulary registries under
   `docs/HYBRID_OPERATING_MODEL_*`) — deliberately queued behind the certification record
   per the CTO directive ("V5/CO01-CO20 work remains queued"). Closing this branch would
   destroy queued future work. The parent artifact's "priority adjudication target" framing
   is resolved: not an orphan, no adjudication needed, EXCLUDE.

2. **`compliance/phase11-audit` is actively in use RIGHT NOW — exclude.** Tip 0.1h old:
   the compliance lane is executing its dedup canon reviews on this branch (tip commit is
   the P11-025 review). The parent's "evidence-only, disposal orthogonal" classification
   understates — it is a live working branch. EXCLUDE.

3. **Methodological caveat — tip-age thresholds are meaningless in a frozen repo.** The
   phase9/10/11 wave branches all show ~64-66h tip ages, which is simply the pre-freeze
   work period; a 72h activity threshold cannot distinguish orphaned from merged-and-
   abandoned in a frozen canon. Only POST-FREEZE activity is informative, and exactly two
   branches show it (the two exclusions above). The remaining 61 residuals' dispositions
   rest on the byte-analysis as published.

## Updated adjudication surface

- True orphan candidates: **61 residuals minus 2 exclusions = 59**, of which the genuine
  rescue-review surface shrinks to ~19 files (31 minus g1's 12).
- `devin/1797107000-phase18-saas-foundations` (12/12 absent, tip 164h — genuinely stale)
  becomes the single largest rescue-review item. Its content (SaaS-foundations work) was
  never landed in any form — worth integration-lead adjudication whether it is abandoned
  or rescue-worthy.
- `staging/batch-assembly-2026-12-18` remains correctly excluded as fleet-active staging
  (already noted in the parent).

## Net closure math for integration-lead

124 ancestors (mechanical) + 11 archive bookkeeping + 6 evidence-only + 2 active-exclusions
+ 1 fleet staging = 144 disposed without semantic review. Remaining adjudication surface:
59 branches, but with rescue-relevant content concentrated in phase18-saas-foundations plus
singletons — the evolved-dominant bulk closure analysis stands as published.

