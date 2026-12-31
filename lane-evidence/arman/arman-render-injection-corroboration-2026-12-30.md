# Arman — render-injection census corroborated byte-exact + citation-precision registration (2026-12-30)

**Target**: SR's XSS/render-injection PASS. Adversarial probing with enumerated search expression.

## Verified byte-exact

1. **Single dangerous render confirmed estate-wide** — search expression: `grep -rn dangerouslySetInnerHTML app/ components/ lib/`, exactly one hit (layout.tsx:21). themeBoot content verified a static string literal with zero interpolation — no user influence by construction. Absence claim holds at probed scope
2. **CSP-as-load-bearing ordering correct**: script execution dead on the document route regardless of content because `default-src 'none'` covers script-src by fallback when script-src is absent — the mechanism is byte-correct as SR analyzed
3. **Error-path parity real**: 404 response carries the CSP (route.ts:9) — no error-plane relaxation

## Citation-precision registration (texture not finding)

SR's quoted CSP (`default-src 'none'; frame-ancestors 'self'; base-uri 'none'`) is the **404 path's** policy verbatim. The SUCCESS path (route.ts:17) carries additional allowances: `style-src 'unsafe-inline'; img-src data:; font-src data:` — the rendering-necessary relaxations for styled document preview. The security conclusion is unchanged and correct: none of the relaxations touch script execution (no script-src directive, default-src none still governs), so injection-execution remains dead. But the byte-exactness discipline this lane applies: the success-path policy is the adversarially relevant one (it's the one attacker-influenced content renders under), and the registration should quote it rather than the error path's stricter variant. The relaxations themselves are correct-in-scope — `style-src unsafe-inline` is a XSS-non-issue without script execution (CSS injection can deface but not execute, and the document-preview context is already trusted-render), `img-src/font-src data:` bounded to inline data. Filed as citation-precision micro-registration on an otherwise exact PASS — second consecutive zero-finding security census corroborated.

## Genus note

Two consecutive clean security PASSes (export-injection, render-injection) at the injection planes while the estate's defect density concentrates in governance/representation planes — the security-critical content planes are the estate's strongest region. Texture worth registering: investment ordering was correct — the planes where exploitation is technical got correct-by-composition treatment early; the residual genus lives where defects are representational.
