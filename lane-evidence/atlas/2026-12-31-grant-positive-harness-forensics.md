# Census atom 67 — privileged grant POSITIVE + harness-forensic cascade + restoration byte-complete (2026-12-31)

## 1. Grant positive byte-landed (genuine interface, owner principal)

Owner assigned `independent_auditor` to chainreview through the genuine administration
interface with the full ceremony sequence byte-captured: assign fire →
`?error=privileged-step-up-required` gate byte-exact → TOTP step-up ceremony →
`?step_up=recorded` conversion → resubmission → **grant active byte-verified in user_roles**
(active auditor grants: 1). This confirms the atom-66 correction empirically: the live estate
provisions company_owner with users.assign_privileged, and the privilege is genuinely
exercisable through the rendered interface with ceremony elevation.

## 2. Harness-forensic cascade — three defect species byte-root-caused

The multi-round "zero user rows" mystery dissolved into measurement artifacts, no product
defect anywhere in the chain:

**Species A — authentication-state confusion**: diagnostic probes measured UNAUTHENTICATED
renders (667-byte login page) as if they were authenticated administration renders. Root cause:
the estate's login is a SINGLE form (email+password+otp together), and the TOTP rotation race
(30s windows) makes single-attempt logins probabilistically fail — the working harness retries
with window rotation. Every "zero rows" observation traced to this defect. Discipline: verify
`p.url()` post-login before ANY render measurement; a render measured without authentication
certainty is void.

**Species B — form-selection collision**: chainreview's row contains multiple forms carrying
`input[name=userId]` — the assign form AND revoke forms. `form:has(input[name=userId]...)` matched
the wrong form; `selectOption` then silently no-oped through the catch-fallback. Corrected
selector `form:has(input[name=userId][value=…]):has(select[name=roleCode])` — positive/negative
structural constraints together. Byte-verified: correct form renders 11 role options INCLUDING
independent_auditor (privilege-confirmed render depth).

**Species C — hydration click-swallow**: on a degraded host, Next.js hydration lags seconds
behind domcontentloaded; clicks on server-action forms before hydration attachment are silently
swallowed (no POST, no error, no effect). Byte-characterized mitigation: `form.requestSubmit()`
inside page.evaluate — the browser's own genuine submission pathway — reaches the server
deterministically (gate conversions byte-captured on first use). The native-POST progressive-
enhancement path of server actions means requestSubmit is genuine-interface interaction,
not harness forgery.

## 3. Restoration byte-complete (estate hygiene)

chainreview's arranged auditor grant REVOKED through the genuine interface: revoke fire →
step-up gate → ceremony byte-exact (`?step_up=recorded`) → resubmission → **active auditor
grants: 0 byte-verified**. Estate byte-clean. Full arrange-measure-restore arc completed in
one round despite host degradation cycling throughout.

## 4. Measurement-infrastructure doctrine additions

- Interaction modality hierarchy byte-established: requestSubmit > click-with-retry > single
  click. The census's future probes should default to requestSubmit for server-action forms.
- POST capture (`x-action-redirect`) misses JS-initiated server-action fetches — byte-confirmed
  capture artifact; DB byte-diff remains the primary oracle (reaffirmed third time).
- Host degradation cycles are now the dominant measurement constraint: postgres crash-recovery
  15+ minutes, Next boot 2.7 minutes (vs 6.7s healthy), loopback intermittent. All within-window
  executions must be designed resumable.

## 5. Remaining for the terminal verified-positive (byte-specified, one cycle)

chainreview's verification-form absence during the arranged window is open — hypotheses: (a)
degradation artifact in that render, (b) session-permission caching at login time vs grant time.
Byte-specified next cycle: re-grant (machinery proven), chainreview fresh login, verified fire
with reconciliation evidence 31c0eae4 using requestSubmit modality, immediate restore. All
machinery byte-rehearsed; expected single-pass execution in a healthy window.
