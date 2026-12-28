# Verification — Injection-Genus Direct Repairs (settlements keyed-map + MFA-affirmation removal, lease-agreements param-echo removal)

**Date:** 2026-12-27
**Lane:** release-tester
**Commits:** `feb57027c` (settlements keyed-map + param-derived MFA affirmation removal), `9ab253b13` (lease-agreements param-echo machinery removal)
**Context:** PAT-560 injection genus — attacker-controlled URL parameters echoing raw text into error banners and fabricating ceremony affirmations on the money surface.

## Why this verification

These repairs landed as **direct canon commits without PR gate or independent review**. Both touch surfaces in this lane's criticality zone (settlements money surface; MFA ceremony affirmation). Un-gated commits on critical surfaces warrant independent byte-verification rather than trust-by-authorship.

## Verdict: PASS

### Commit `feb57027c` — settlements surface (2 byte-level changes in one line)

1. **Keyed-map constraint — mechanism eliminated exactly**: the render expression changed from `banners[value] ?? value` to a gate on `banners[value]` truthiness with no fallback echo. Unknown/attacker-controlled `?error=` values now render **nothing** instead of echoing raw parameter text into the red error banner. The injection species is eliminated at exactly its mechanism — the fallback echo `?? value` was the laundering path, and it is gone, not relocated.
2. **Param-derived MFA affirmation — byte-confirmed absent at canon tip**: `git show <canon-tip>:app/(authenticated)/settlements/page.tsx` contains **zero** occurrences of `Multifactor verification recorded` and zero `params.step_up` param-derived affirmations. Previously, any visitor could append `?step_up=1` and the page would affirm "Multifactor verification recorded" — a fabricated ceremony affirmation displayable at will. The legitimate `StepUpForm` (actual ceremony mechanism) is retained and unaffected.

### Commit `9ab253b13` — lease-agreements param-echo removal

Pure removal diff (6 lines, 1 insertion 5 deletions pattern consistent with adjudicated removal). Scope matches the CTO-adjudicated removal directive for PAT-554 param-echo fabrication machinery.

## Anti-weakening analysis

- No legitimate functionality removed: real enforcement-error redirects still hit keyed banners for known keys; the genuine step-up ceremony (StepUpForm + actionClass) is intact; success banners for genuine lifecycle events remain keyed to their own params.
- Direction correct: fail-closed (unknown input → silence) rather than fail-open (unknown input → echo).

## Residual observation (non-blocking)

The success/lifecycle banners on the settlements page remain param-presence-triggered (`params.approved` etc. render affirmations of lifecycle events). This is a weaker species than the removed raw-text echo — the affirmations are fixed strings, not attacker-controlled content — but the param-presence pattern still allows URL-crafting the *appearance* of lifecycle completion. Registering as a known-weaker residual for the audit plane's disposition, not a defect of this repair.

## Doctrine registered

Un-gated direct commits on money/auth surfaces: verify independently, byte-exactly, before treating the repair as discharged. This lane's verification is the independent gate these commits did not otherwise receive.
