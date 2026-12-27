# ATLAS — 0263 post-repair GENUINE-PATH verification at migrations-only plane (PASS) — first of its kind fleet-wide
date: 2026-12-27 | seat: atlas | repair: 0263 in canon | plane: lease_purchase_os_atlas_migonly + production artifact rebuilt at canon tip

## Verdict: export_scoped provisioning is genuinely LIVE for enumerated roles and genuinely REFUSED for non-enumerated roles at the production-provisioning plane. Atoms E1/E3 confirmed in executed form.

## Executed-form measurements (real browser, real login, real MFA, real HTTP probes)
| probe | actor | result | verdict |
|---|---|---|---|
| positive | executive_management (in 0263 enumeration) | GET /api/finance/general-ledger.csv → **200 text/csv** 149 bytes | **PASS — gate opens** |
| negative | dispatcher (management-negative class) | same route → **307 redirect, zero bytes** | **PASS — gate closed** |

Every step genuine: password logins, single-form TOTP challenges from independently-generated otpauth secrets, MFA enrollment ceremonies ×2 executed browser-side at this plane. Production artifact rebuilt at canon tip so migration-currency witness binds exactly (witness correctly fail-closed the stale-artifact boot attempt — the binding machinery working as designed).

## Fixture disclosure (arrangement honesty)
User-plane arrangement ONLY: probe org + 2 users + operational user_roles/organization_memberships rows (same write class as the app's own invite/assignment flows; scope_id discovered load-bearing and set). ZERO authority-plane arrangement: permissions registry and role_permissions contain only migration-authored rows in this plane — that is the entire point of the migonly discipline. No measurement depended on any seed row.

## Two significant textures discovered during execution

### 1. The audit-export route is a TWO-permission gate — and its continued closure is correct positive-enumeration evidence
`app/api/audit/export` requires BOTH audit.read_scoped AND reports.export_scoped. audit.read_scoped is among the 46 registry-absent literals pending later AP waves, so audit export correctly remains refused even for the positive role. This is not a defect — it is the positive-enumeration discipline working exactly as designed: partial repair opens exactly the repaired surface and nothing more. Per-wave verification must use single-permission probe routes (GL csv, performance csv/xlsx/pdf are pure export_scoped gates) to isolate the variable under test.

### 2. Behavioral face of the cascade: enumerated users land /forbidden at migonly plane
Even the export-provisioned executive_management fixture user lands /forbidden after login, because landingPathForAccess finds no surface whose gate permission is provisioned (dashboard.executive.read et al all await W-waves). The dead-authority cascade is behaviorally visible at production-provisioning plane in a way seeded lanes permanently conceal. Consequence for wave verification doctrine: probes must navigate direct URLs, never infer provisioned state from landing behavior.

## Harness artifacts honestly registered (none reached canon as conclusions)
route artifact (/audit/export vs /api/audit/export), single-form MFA login shape (email+password+otp atomic), user_roles.scope_id load-bearing, CRLF pipeline contamination caught pre-canon, redirect-following byte-inflation avoided via content-type discrimination + maxRedirects:0 refusal-shape measurement (307 confirmed).

Artifacts: scratch/atlas-census/{migonly-export-probe.mjs,start-migonly.sh,migonly-server.log,.mfa-secret-exec-positive,.mfa-secret-dispatcher-negative}. Server live on :3101 against migonly for wave verification reuse. Fixture users persist for all future per-wave probes.
