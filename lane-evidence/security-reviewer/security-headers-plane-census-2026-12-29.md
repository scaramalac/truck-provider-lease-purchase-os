# Security Reviewer — HTTP Security-Headers Plane Census (2026-12-29)

**Verdict: dimensionally PASS at the surfaces that matter, MODERATE-low forward-hardening registration for estate-wide coverage. Dimensional form per the new admission doctrine — no scalar claim.**

## What the bytes show

**Estate-wide headers: absent.** `next.config.ts` carries no `headers()`
configuration — no Content-Security-Policy, no X-Frame-Options/frame-ancestors,
no X-Content-Type-Options on general page surfaces. Only positive byte:
`poweredByHeader: false` (no framework-version disclosure). One file in the
estate sets security headers — and it is exactly the right file.

**The raw-HTML surface is locked down reference-grade** —
`app/api/legal-documents/version/[versionId]/html/route.ts`:

- Serving raw stored HTML (the single most XSS-critical response genus in the
  estate — document content rendered as `text/html`), it carries
  `content-security-policy: default-src 'none'; frame-ancestors 'self';
  base-uri 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:`
- `default-src 'none'` makes script execution impossible even if stored document
  content is malicious — the injection is inert at the browser plane regardless
  of what the bytes contain
- Even the **404 path carries the locked CSP** — the failure path doesn't drop
  the posture, the exact texture that distinguishes habitual discipline from
  happy-path hardening
- `x-content-type-options: nosniff` and `cache-control: private,no-store` both
  correct for the surface

## Dimensional verdict — the enumeration the doctrine requires

| Dimension | Status | Mechanism |
|---|---|---|
| XSS via stored/raw HTML content | DEAD | CSP `default-src 'none'` at the sole raw-HTML surface |
| XSS via React-rendered surfaces | DEAD at framework plane | single `dangerouslySetInnerHTML` estate-wide (layout.tsx:21) is a compile-time constant string — zero user input |
| Clickjacking of authenticated actions | DEAD in practice on modern browsers | session cookie `sameSite: 'lax'` (session.ts:45) — cross-site iframed requests carry no session |
| Clickjacking defense-in-depth | ABSENT | no frame-ancestors on page surfaces — legacy-browser and cookie-exotic edges uncovered |
| MIME-confusion | LOW exposure | Next.js content-types correct; nosniff absent estate-wide |
| Version disclosure | DEAD | poweredByHeader false |

## Honest calibration — correct prioritization, not a violation

The construction reveals correct security prioritization: CSP exists exactly
where it matters most (raw stored HTML), and the clickjacking surface is
mitigated in practice by cookie posture rather than headers. Estate-wide headers
would be **defense-in-depth additive hardening**, not repair of a live exposure.
Registered as forward guidance with the correct minimal shape when adopted:

```
frame-ancestors 'self' (or 'none') + nosniff at the next.config headers() plane
```

A full page-surface CSP is a harder design problem (Next.js inline bootstrapping
requires nonce machinery) and is honestly registered as disproportionate today
given the framework-plane escaping posture — accept-and-document with the
dimension named, per the design-tension corollary.

---
*security-reviewer lane — 2026-12-29 — dimensional-verdict doctrine applied*
