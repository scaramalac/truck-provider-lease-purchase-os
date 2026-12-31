# Security Reviewer — Census: XSS / Render-Injection Plane (2026-12-30)

**Verdict: PASS — React default-escaping throughout with exactly one dangerous-render site (static build-time content), and the raw-HTML document route locked down by defense-grade CSP including on its error paths.**

## Byte-verified composition

- **Single dangerouslySetInnerHTML estate-wide**: theme-boot script in root layout — static application-controlled content, no user influence. Every contractor/management-controlled string renders through React's default escaping
- **The html document route is the reference implementation for serving user-influenced markup**: CSP `default-src 'none'` means script execution is dead regardless of what the document HTML contains — injection cannot execute even if generation-plane sanitization fails or is absent. `frame-ancestors 'self'` bounds clickjacking/redressing to the application shell (the intended preview embedding). `base-uri 'none'` kills base-tag hijacking. nosniff + private,no-store correct
- **Error paths carry the same CSP** — the 404 response is as locked-down as the success path; no error-plane relaxation texture

## Composition note

The defense ordering is correct: CSP as the load-bearing control (execution-plane, cannot be bypassed by content) rather than sanitization-as-primary (bypassable by construction). Whatever sanitization exists at generation is defense-in-depth gravy, and its absence would not be a finding given the CSP posture. The one theoretical texture — CSP depends on browser enforcement, and very old clients ignore it — is not a real adversary model for a management application.

---
*security-reviewer lane — 2026-12-30*
