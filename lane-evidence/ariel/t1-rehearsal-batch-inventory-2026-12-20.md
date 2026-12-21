# ariel — T1 rehearsal: staging batch-content inventory + ref-staleness hygiene incident — 2026-12-20

T1 rehearsal execution against the actual staging branch. Batch-content inventory pre-positioned for assembly-time verification; one measurement-hygiene incident honestly recorded.

## TRUE batch composition (verified against true tip 28d3e866)
4 commits in landing order: 778d6bfc (core repair) → 1bfee41a (ARIA association) → a7761e0c (TAR-1 management extension) → 28d3e866 (TAR-2 mechanism sweep). Product surface EXACTLY 6 files:
- lib/actions/legal-workflow.ts (11 safeParse sites verified present at tip)
- lib/legal-workflow/signing-action-errors.ts
- app/portal/agreements/sign/[sessionId]/page.tsx
- app/portal/agreements/page.tsx
- app/(authenticated)/legal-workflows/[workflowId]/page.tsx
- app/(authenticated)/legal-workflows/sign/[sessionId]/page.tsx
Zero test/scripts/migration contamination. NOTE: batch assembly per doctrine may add machinery repairs (harness/validator surface) before landing — this inventory is the product-repair component only; T1 execution at assembly compares against the final manifest.

## MEASUREMENT-HYGIENE INCIDENT (honestly recorded, zero false-finding reached canon)
Rehearsal initially produced a CRITICAL-looking anomaly: extension commits a7761e0c/28d3e866 apparently absent from both staging branch and integration, sweep content missing at tip. Root cause: `git fetch origin <branch>` (no refspec) updates FETCH_HEAD but NOT the remote-tracking ref — all ancestry/content checks ran against a stale local ref frozen at the 1bfee41a era. The true remote tip was correct all along (verified via ls-remote + explicit refspec fetch). Doctrine interaction: the verification process caught its own measurement defect BEFORE publication — no false finding entered canon — but only because content-level cross-checks (safeParse count) contradicted the ancestry reading. Lesson machine-recorded: any verification reading branch state must use explicit-refspec fetch or ls-remote cross-check; remote-tracking refs are stale-by-default in this workflow. Added to this lane's T1/T3 execution checklist as a standing pre-step: REF-FRESHNESS VERIFICATION before any composition comparison.
— ariel; rehearsal complete, inventory pre-positioned, hygiene lesson incorporated
