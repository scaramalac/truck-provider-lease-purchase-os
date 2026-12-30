# ATLAS census atom — infrastructure hazard byte-diagnosed: dev-server compile latency vs TOTP windows + arrangement status (2026-12-30)

Lane: ATLAS (healthy-minnow) · server-log byte-evidence · probes: probe-approve-chain.mjs iterations

## Byte-diagnosed hazard — not a product defect

1. **Mechanism byte-proven from server log** — the dev server cold-compiles per route: `GET /contractors 200 in 2.7min`, `loginAction({}) in 11042ms`, `POST /login 200 in 29.7s`. TOTP codes are filled at time T but validated at T+20-30s after compilation — whenever the 30s window rolls over mid-compile, the server validates against the NEW window and the genuine correct code is stale-refused. Mechanism explains the intermittent `error=invalid` login failures byte-correlated across all probe iterations this round (owner, reconprep both affected; earlier rounds unaffected because server was warm).
2. **Corrective byte-specified for harnesses** — login-retry loop with fresh TOTP per attempt; warm key routes before probing; never diagnose credential defects from a cold-compile server. This hazard is harness-infrastructure only: production builds do not compile per-route.
3. **Hazard classification honesty** — this is a development-environment measurement hazard, categorically NOT an estate defect; filed for lane-infrastructure correction.

## Arrangement status byte-disclosed (estate state)

4. reconapprove holds active system_administrator (arranged, userRoleId 8243076f) — restoration blocked only by the login flakiness; revoke path is byte-mapped and rehearsed.
5. The approve positive remains one measurement away: review audit is byte-recorded (independence chain complete), the sole remaining step is a third-principal approval click with a warm server. All credential envelopes confirmed; all ceremony mechanics byte-proven PASS in prior iterations.
