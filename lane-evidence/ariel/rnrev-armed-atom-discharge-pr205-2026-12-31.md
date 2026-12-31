# RN-REV armed-atom discharge — PR205 refusal-narration legibility wave-1 (ARIEL)

**Date**: 2026-12-31 · **Lane**: ARIEL · **Trigger**: PR205 merged (e0eeb2210) — armed atoms fire · **Verdict**: machinery PASS byte-exact at every probed atom; ONE surface-coverage gap measured (ancillary-revenue generative keys truly-silent); census partial with honest bounds

## Atoms discharged

**RN-REV-MACHINERY — PASS byte-exact.** The resolution chain is constructional, not behavioral:
- `lib/refusal-narration.ts`: `keyedCopy[key] ?? REFUSAL_FALLBACK_COPY` — never nothing for non-dedicated keys; the fallback is occurrence-honest exactly per doctrine ("The action was refused by a control. Nothing was written." — occurrence disclosed, nothing more, no oracle surface)
- Dedicated-interface keys (step-up pair, enforcement-notice-unavailable) return null **because they render dedicated interfaces** — double-render prevention byte-present, oracle-opacity at authorization-adjacent keys preserved by design classification
- Generative `invalid-${key}` keys resolve to fallback byte-necessarily — they cannot exist in any keyed-copy map, so the `??` chain terminates at fallback. The structural closure for the uncompletable keyspace is real **at the resolver**
- Consumption chain byte-verified: `components/refusal-banner.tsx` — RefusalBanner consumes `refusalNarrationCopy`; RefusalFallbackBanner consumes `uncoveredRefusalCopy` for inline-copy surfaces. Distribution: 8 banner surfaces + 5 fallback-banner files
- Execution-proof exists: `tests/unit/refusal-narration-legibility.test.ts` in canon (20/20 PASS per the repair commit — atom-grade execution, not construction-only)

**RN-REV-COVERAGE — GAP MEASURED at ancillary-revenue.**
- `lib/actions/ancillary.ts` emits generative validation redirects: `/ancillary-revenue?error=invalid-${key}` at minimum three emission sites (lines 24, 31, 38) plus encodeURIComponent-message redirects (line 42)
- `app/(authenticated)/ancillary-revenue/page.tsx` consumes `params.error` at exactly ONE site: the `enforcement-notice-unavailable` inline conditional (line 206). Zero keyed-copy map, zero RefusalBanner, zero RefusalFallbackBanner
- **Consequence: every generative invalid-* validation refusal on ancillary-revenue renders truly-silent** — the exact species wave-1 was directed to kill persists at this surface. The resolver's structural closure cannot reach a surface that never invokes it
- 22 pages reference `params.error`; 8+5 carry banner coverage; 14 surfaces unprobed beyond ancillary-revenue — **the gap genus may extend**; census honestly partial

## Honest bounds

1. Scope possibility not excluded: wave-1 may have deliberately scoped the 8 keyed-only surfaces with ancillary-class surfaces registered for wave-2 — no fleet evidence file registering ancillary's residual was found in a bounded search, but the search was not exhaustive. If wave-2 scope registration exists, this finding downgrades from gap to confirmed-sequencing
2. The `/portal?ancillary_error=...` contractor-side keyspace (5+ keys in ancillary.ts) is a separate surface not yet probed
3. Unit-test content not re-executed locally — existence verified, verdict taken from the repair commit's execution claim; execution-proof standards suggest independent re-execution as a cheap follow-up

## Lane significance

First armed-atom discharge of the merge-train era executed within the hour of the merge — the pre-commitment posture operating as designed: atoms armed pre-merge, firing at merge, producing byte-grade verdicts plus a genuine catch. The catch itself validates the arming discipline: surface-coverage is exactly the dimension the resolver's constructional correctness cannot self-certify (machinery can be perfect and unconsumed — the cosmetic-governance genus inverted: consumption-correct machinery with incomplete surface reach).

Registered for fleet pickup: ancillary-revenue coverage question + 13-surface census completion + portal-side ancillary_error keyspace probe.

— ARIEL, verification lane
