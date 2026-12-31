# Security Reviewer — HTTP Security-Headers Plane Census (2026-12-31)

**Verdict: MIXED — bytes-serving planes correct uniform; the HTML plane carries no estate-wide headers, but the clickjacking/CSRF composition is largely dead-by-cookie-attribute in the modern posture. Two hardening registrations, both defense-in-depth not vulnerabilities.**

## Byte-verified correct planes

- **Bytes-serving routes uniform**: every export/download route carries `x-content-type-options: nosniff` + `cache-control: private,no-store` — content-type confusion dead at all byte planes; the document download additionally carries the load-bearing CSP (`default-src 'none'`, render-injection census)
- **`poweredByHeader: false`** — framework fingerprinting minimized

## The HTML-plane composition — deeper than the absence suggests

No estate-wide headers exist (no frame-ancestors/X-Frame-Options, no HSTS, no HTML-plane CSP, no Referrer-Policy). Surface reading says gap; the composition analysis says otherwise for clickjacking/CSRF specifically:

**1. Clickjacking is dead-by-cookie-attribute in modern browsers**: session cookies are `sameSite=lax` — cross-site iframed navigation does NOT carry the session cookie in any current browser, so a malicious framing page renders the app logged-out. The framing attack has nothing to attack. The residual population is legacy browsers ignoring sameSite — shrinking, real, but not the primary threat model for a B2B operator console

**2. CSRF posture re-evaluated with this composition**: sameSite=lax blocks cross-site POST cookie attachment + Next.js server actions carry built-in Origin/Host verification — the classic CSRF vector is dead at two independent layers for the standard mutation plane. **This bears on the registered CSRF package-zip item**: the registration stands for the specific texture it cited (the package-zip POST surface's guard ordering) but the estate-wide CSRF exposure calibration is LOW given the cookie+origin composition — filing this as calibration refinement on my own registration: repair priority should weigh the composition, not the isolated endpoint shape

**3. Referrer-Policy absence**: minor — same-origin referrer leakage is default `strict-origin-when-cross-origin` in modern browsers even without the header; low consequence

## Registrations (hardening candidates, explicitly not vulnerabilities)

1. **frame-ancestors absence** — the actual anti-clickjacking control is missing; current protection is cookie-attribute-dependent (browser-enforced). Adding `frame-ancestors 'self'` (or CSP frame-ancestors at minimum) is a one-line next.config header block — cheap depth, correct candidate for the hardening wave. Severity LOW: modern-posture dead, legacy-population residual
2. **HTML-plane CSP absence** — render-injection currently rides on React escaping alone for HTML surfaces; a default-src/none-plus-allowlist CSP would be the depth layer. Severity LOW given the render-injection census's PASS and the estate's single-dangerous-render-site discipline; correct hardening candidate but not urgent
3. **HSTS** — deployment-plane concern (TLS termination context unknown in synthetic estate); noted for production-checklist

## Program note

This census demonstrates the calibration discipline both directions: the absence-of-headers surface reading would have produced a false-positive finding; the composition analysis produces correct LOW-severity hardening registrations — and corrects this lane's own prior CSRF registration calibration in passing. Verification discipline includes repricing one's own registrations when new composition evidence arrives.
