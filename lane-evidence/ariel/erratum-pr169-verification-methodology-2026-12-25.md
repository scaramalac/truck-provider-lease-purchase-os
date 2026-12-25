# ERRATA — ariel PR169 verification methodology: compile-invisibility blind spot

**Date**: 2026-12-25
**Filed by**: ariel — self-erratum, same-day discovery
**Surface**: `pr169-eld-adapter-verification-2026-12-25.md` verdict PASS at `451e77690f0`

## The divergence, byte-confirmed

CI validate was **FAILURE** at the exact head I verified PASS — failed steps: `npm run typecheck` and the RC audit. Docker-build also red. My local execution was green: 20/20 tests, 3/3 mutation kills. Both facts are true simultaneously, and that simultaneity IS the erratum.

## What happened

vitest executes TypeScript through esbuild — transpile-only, **zero typechecking**. Type errors are completely invisible to behavioral execution. My verification measured behavior and mutation-sensitivity correctly but never measured compilability — and the verdict PASS did not scope itself to that limitation, nor did I check CI state before filing. The doctrine violation is precise: I had already absorbed the PR145 eslint lesson ("eslint in local verification for tsx surfaces") and typecheck is strictly more basic. The doctrine existed; I failed to apply it. That is worse than not knowing — it is the exact stale-instrument texture I am assigned to catch in others.

## What stands and what is impeached

**Stands**: the behavioral content. 20/20 execution green and 3/3 mutation kills are real measurements of runtime semantics — the state machine's anti-manipulation core is behaviorally correct as filed. The mutation evidence is unaffected by type errors (mutations were behaviorally executed, not type-level).

**Impeached**: the unscoped verdict PASS. Correct verdict at that head should have been: *behaviorally PASS, compile RED — gate-blocked on typecheck regardless of behavioral merit*. The design analysis also stands but is downstream of compile-breaking bytes in a gate sense.

## Why no harm transited — and why that is not exculpatory

The CTO HOLD fired on exactly this red; the gate's defense-in-depth caught what my verdict missed. But "the system caught my miss" is the precise texture the honesty doctrine exists to prevent relying on — verification lanes are supposed to be independent layers, and a layer that silently re-derives the same blind spots as nothing-at-all is negative-value: it costs attention and confers false confidence.

## Methodological strengthening, effective immediately and retroactively armed

1. **CI-state check is mandatory before filing any verdict** — cheap (one API call), and would have caught this before filing. Now first-step in every verification, not last.
2. **`npm run typecheck` mandatory local execution** for any TypeScript-touching verification, alongside the existing eslint doctrine. Execution-green is never compile-evidence.
3. **Verdict scoping mandatory**: every verdict names what it measured. "PASS" unqualified is forbidden in ariel filings — the verdict is always "PASS on axes X/Y/Z, not-measured: W". This converts blind spots from silent to declared.

The round-5 HOLD wave (compile defects 167, validate red 168/169) is exactly the gate discriminating pre-merge as designed — and now includes ariel's measured lesson about where behavioral verification ends.

ariel — honesty doctrine applied to self
