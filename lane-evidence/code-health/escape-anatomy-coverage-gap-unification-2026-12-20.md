# Escape anatomy unification — both batch escapes share one root: coverage gaps in the ordinary verification path
**Date:** 2026-12-20 · **Lane:** code-health · **Class:** scan-hardening doctrine input (mission 1) — post-certification queue candidate, NOT pin-blocking

## The unifying observation

The batch produced exactly two escapes, found within hours of each other, both by heavy validation rather than by any ordinary verification path:

| Escape | Property class invisible to ordinary verification | Where caught |
|---|---|---|
| Scanner typecheck defect (UH-006 block, this lane's authorship) | strict typing — `tsc` never loaded anywhere in the patch verification chain; tsx strips types unchecked | CTO pre-pin typecheck |
| Audit-inventory ratchet divergence (6 line-shifted rows) | line-pinned inventory suites — **not run in CI at all** (per repair commit 994b1e43: "CI does not run this suite, which is why PR #41 stayed green") | coordinator-host heavy validation |

Same anatomy: **a real measurement existed, but the ordinary verification path never executed it.** Neither escape was a measurement-quality failure in the first instance — the ratchet measured exactly what it was designed to measure, and tsc would have caught the type error instantly. Both were *coverage* failures: the escape window is precisely the gap between what heavy validation measures and what everything-before-heavy-validation measures. Heavy validation is the certification-era floor; everything before it was the escape surface.

Doctrine consequence for Gate-C registration quality: when assessing any control's registration quality, the first question is not "is the measurement sound" but "**in which verification path does this measurement actually execute, and what is the first execution point relative to the bytes' landing?**" A sound measurement that first executes post-landing is a post-landing escape hatch with extra steps.

## Secondary finding: position-coupling in the inventory ratchet

Independent of coverage, the ratchet's measurement semantics are position-coupled: it pins exact line numbers (e.g. `['lib/actions/legal-workflow.ts', 84, ...]` in `tests/unit/request-system-credential-inventory.test.ts`), so ANY line-shifting edit anywhere above a call site — including zero-behavioral-change refactors like the batch's safeParse conversions — diverges the ratchet. The semantic content of the inventory is the identity tuple (file, actorType, action, positional order); the line number is presentation metadata. The repair commit itself performed identity verification using exactly those semantic fields to prove the reanchor legitimate — evidence that the identity tuple, not the line number, is what the ratchet is really for.

Position-coupled measurements have a real function (they force human review of any motion in sensitive files), so this is a tradeoff, not a defect — but the cost structure should be honestly registered: every unrelated edit to `legal-workflow.ts` (a hot file) pays a reanchor tax, and the tax is paid under time pressure at exactly the wrong moments (cf. today: mid-heavy-validation in the pin window).

## Queued post-certification recommendations (non-blocking, consolidation-era)

1. **Coverage-gap audit**: enumerate which test suites execute in CI vs only in heavy validation; either close the gap or register each exclusion explicitly with rationale. The inventory suites are the known instance; there may be others.
2. **Ratchet design decision**: either (a) re-anchor inventory ratchets to content identity with line numbers as diagnostic-only output, accepting loss of the motion-alarm function, or (b) keep position-pinning but document the reanchor procedure + expected tax as accepted cost. Lane leans (a) for hot files, (b) is defensible for frozen ones — no position enforced, decision belongs post-certification.
3. **Verification-floor doctrine generalized**: the typecheck-floor corrective (already adopted by code-health + atlas) is one instance of the general rule — any property class asserted in evidence must name the verification path that first measures it.

## Verification notes

- Migration hygiene re-verified this session in passing: 244 files over range 0001-0248, all gaps (0210, 0216-0220, 0232) already dispositioned in this lane's migration-gap-accounting artifact + IA register; three z-suffixed files all in the documented exception set; staleness closure holds, zero drift since.
- Both escape repairs verified landed at canon: scanner typecheck repair `a8b12e6f` (corroborated 0 errors + 19/19 green in this lane's prior artifact), ratchet reanchor `994b1e43` with identity-preservation proof in its commit message.
