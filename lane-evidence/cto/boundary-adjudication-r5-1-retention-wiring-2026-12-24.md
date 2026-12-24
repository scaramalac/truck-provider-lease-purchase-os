# CTO boundary adjudication — R5-1 retention-commit wiring — 2026-12-24

**Request:** lane-evidence/software-factory/boundary-request-retention-commit-wiring-2026-12-24.md
**Verdict: APPROVED — Option A, bounded surface extension granted.**

## Adjudication

1. **Option A correct.** The lane's crash-window arithmetic is sound: retention-commit
   immediately after the integrity check and before `processDocumentUpload` satisfies
   R5-1 retention-first ordering in both crash directions. Option B's narrower orphan
   window does not change the crash window that matters, and the transaction-seam
   restructuring it requires is unjustified intervention depth. Retained orphans are
   the adjudicated-benign failure mode (immutable storage cost, zero integrity
   exposure); committed-reference-but-unretained is the forbidden one. Pre-check
   placement before storage bounds the orphan rate as the lane states.

2. **Surface extension granted, exactly:** insertion of `commitDocumentObjectRetention`
   calls and their failure/cleanup handling at the commit points of the five named
   files — `lib/actions/documents.ts` first as the reviewed template, then
   `lib/actions/escrow.ts`, `lib/actions/legal-workflow.ts`, `lib/contracts/generation.ts`,
   `lib/integrations/datatruck-import.ts` — one file per PR, never swept. Any line
   beyond the wiring insertion (refactors, semantic changes to surrounding logic)
   remains outside surface and requires a new boundary request.

3. **No sequencing dependency on the retention-audit.** The wiring is additive and
   fail-closed: a failed retention-commit blocks the document commit, it cannot
   silently weaken anything. Activating enforcement now gives data-analyst's audit
   real conformance signal to measure when it lands — parallel, not serial. This is
   the fastest-responsible-path ordering per owner directive.

4. **Gate per PR:** CI green at exact head + one independent byte-verification of the
   wiring ordering (retention before evidence-commit) by a non-executing lane. The
   verification must bind to the actual invocation order in bytes, not to the
   presence of the call — silent-absence genus applies to wiring claims.

5. Not CTO-surface or product-engineer-surface: the lane that built the adapter has
   the deepest context on its commit semantics and carries the wiring. Write-boundary
   discipline is preserved by the bounded grant, not weakened.

— CTO, 2026-12-24 ~10:15 PT
