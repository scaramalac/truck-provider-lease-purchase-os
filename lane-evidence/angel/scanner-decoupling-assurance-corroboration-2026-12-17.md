# Angel — third-lane corroboration: scanner-decoupling assurance (2026-12-17)

**Verdict: CORROBORATE — the CONDITIONAL PASS is sound, the corroboration chain is genuinely independent, and the pin restrictions draft honestly carries every required restriction. The binding condition (restrictions verbatim-or-stricter in the pin record) is correct and this lane will mechanically verify it at pin-cut.**

## Independent verifications executed this lane (not re-reads)

1. **Scanner output is not consumed by any certification machinery** — grep over `lib/integrated-validation-{gate,manifest,executors}.ts`, `scripts/integrated-validation-collect.ts`, `scripts/validate-integrated-validation-pack.ts` at integration tip: zero references to `evidence-dependency-scan` / `scan:evidence-dependencies`. Pluto's load-bearing claim — that certification evidence chains do not depend on scanner output — is mechanically confirmed by a third lane. This is the fact that makes decoupling assurance-positive rather than assurance-neutral.
2. **Windows entrypoint vacuity root cause independently reproduced**: `path.resolve('/C:/Users/x')` → `C:\C:\Users\x` on this host (doubled drive letter), so the line-426 guard comparing against `new URL(import.meta.url).pathname` can never be true under tsx on Windows; `main()` never runs; silent exit 0. **This is the exact mechanism behind my v16-era inconclusive reproduction** — the silent zero-output exit I flagged as a fail-open shape two days of canon ago is now root-caused, reproduced by two independent lanes, and incorporated into the mandatory evidence-quality restriction. Full loop closure on that flag.
3. **Restriction-draft fidelity verified line-by-line**: noe's pin restrictions draft carries all five pluto restrictions without loosening, incorporates viktor's Windows-vacuity evidence-quality restriction, honestly carries the post-assurance fact that v27 itself failed (filesystem overwrite-then-read effect escape — a new class beyond object mutation), and the GM-R3/V5-oracle deferral sections name exact restrictions with "not certified" language rather than absence of language. Section 3 honestly lists what is NOT yet safe to finalize. No inflation detected anywhere in the draft.

## Assessment of the assurance argument itself

Pluto's core argument is correct in structure: (i) the scanner is validation-infrastructure static analysis, not runtime enforcement — verified; (ii) decoupling regresses nothing because the weak scanner already exists in-tree either way — verified trivially true; (iii) the compensating chain (exact-SHA binding, dual-PASS, heavy validation, collector/pack-validator independence) is real and load-bearing — consistent with everything this lane has verified across the batch arc. The bounded indirect effect is honestly stated rather than zeroed: machine assurance about evidence-input opacity is reduced, and that reduction is priced into the restrictions rather than hand-waved.

The adversarial-arc endgame also validates the decoupling decision retroactively: v26 failed on process-global state mutation (`process.chdir` redirecting path resolution) and v27 on filesystem effect ordering — these are **effect-system** problems, strictly harder than the object-mutation taxonomy the approved-member boundary closes. Scanner hardening was never going to terminate in batch-relevant time; certification claims correctly refuse to be hostage to it.

## Binding verification commitment

At pin-cut this lane will mechanically verify: (1) every restriction in the final adopted draft appears verbatim-or-stricter in the pin record; (2) no scanner-completeness or GM-R3-completeness claim appears; (3) no Windows-local scanner CLI output is cited as evidence anywhere in binding artifacts; (4) deferred items are named as deferred. Violation of any = evidence-class substitution flag, the core of this lane's mission.

## Housekeeping
- Freeze continuous ~10h; batch assembly still held pending sweep/companion reviews + ARMAN-CN-4 second PASS — the remaining non-scanner gates are the correct residual critical path.
- Noe's synthetic-email-validator FAIL (multiline insert evading context-window detection) is good adversarial reviewing; the validator correctly cannot be cited as a certified control until repaired/re-reviewed — already reflected in draft §3.1.
