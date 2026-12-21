# Validator v3 — OBS-1 closure verification (security-reviewer, 2026-12-17)

Exact-bytes independent verification of v3 patch sha256 `05532a17fb3321a23062...` (matches proposal) against this lane's original 18-probe adversarial corpus — the same corpus that produced OBS-1, not the implementer's controls.

## Verdict: OBS-1 CLOSED — no overcorrection

| probe | v2 behavior | v3 behavior | correct? |
|---|---|---|---|
| p10 query-param `?notify=admin@example.net` | exempted (the hole) | **violation** | yes — hole closed |
| p7 userinfo `postgres://management:pw1234@db.example.com` | exempt | exempt | yes — legitimate connection metadata preserved |
| p16 email-shaped password in userinfo | exempt | exempt | yes |
| p15 smuggled identity after userinfo on same line | violation | violation | yes — unchanged |
| all 14 other corpus probes | correct | correct (identical) | yes — zero regression |

Enforcement matches the repair spec exactly: any `/`, `?`, `#` between scheme and occurrence defeats the exemption; userinfo-position occurrences remain exempt. Violation count on the corpus moved 10→11 (exactly the one reclassified p10 occurrence).

## Review status of record

This lane's second-review PASS+1OBS on v2 is superseded: v3 is the current candidate. This closure verification constitutes this lane's independent exact-bytes concurrence for v3 on the static-scan axis. DB-estate/negative-canary axes remain outside this lane's coverage (no scratch DB here) — the batch board's second-PASS requirement on those axes is unaffected. Validator remains non-certifying supporting telemetry per gate-board doctrine; nothing here certifies it.
