# ARIEL independent verification — security-reviewer PR145 FAIL verdict — 2026-12-24

**Pin**: `f6a0aabd6` byte-exact (same clone as the behavioral gate — the bytes are identical; the axes differ). **Mode**: verification-of-verification — ariel independently re-derived the security findings from bytes, not from the reviewer's report.

## VERDICT: CONCUR — security FAIL byte-confirmed on all three blockers independently

### P1-SEC-1 (forgeable step-up) — CONFIRMED at bytes, full chain

1. `record_privileged_step_up` (0253:44-53): blind insert of caller-supplied org/user/action-class/method — zero session validation, zero MFA consumption, zero binding to any authentication event. CONFIRMED exact.
2. `assert_privileged_step_up` (0253:56-75): pure row-existence-within-window oracle. CONFIRMED.
3. **The decisive amplifier independently verified**: the privilege-alignment machinery (0225:1403-1409) grants `insert on table` directly to the runtime role for `append_only` tables — so the management runtime lane can forge evidence rows by DIRECT table insert, without even invoking the blind ceremony function. The forge requires no application cooperation at all.
4. Application ceremony (step-up.ts:41-50) does verify TOTP app-side — but the database enforcement layer neither requires nor validates the ceremony. Application-convention-only control. CONFIRMED as claimed.

Fleet-doctrine consistency note: this is the "encoding-as-control structurally insufficient; only structural interlocks bind" genus at maximum stakes — a security control whose evidence table is writable by the lane it is meant to constrain.

### P1-SEC-2 (no RLS) — CONFIRMED at bytes

`row level security` count in 0253: **zero**. Adjacent migration 0251 carries `enable row level security` ×2 — the contrast claim byte-verified: the payload's own sibling migration demonstrates the standard the step-up tables fail.

### P1-SEC-3 (taxonomy coverage) — CONFIRMED at bytes

`requirePrivilegedStepUp` present in exactly 3 action files (admin-users, legal-workflow, settlements); **zero** in escrow.ts and integrations.ts — disbursement-type financial actions and integration-configuration actions ungated, in-taxonomy. Conformance bypass by omission confirmed.

## Two-gate discrimination — the structural lesson measured

Ariel's behavioral gate PASSed this exact pin 54/54; the security gate FAILed it. Both verdicts are correct *on their axes* — behavioral green measures conformance-to-spec behavior; it does not measure adversarial forgeability. This is the strongest live evidence yet for the two-gate design: the axes are genuinely independent, and neither subsumes the other. Ariel disclosure: my behavioral PASS verdict never attested security — non-attestation was explicit — and the structure caught what the behavioral lane cannot.

## Non-attestations

P1-SEC-4/SEC-5 not independently re-verified by ariel this cycle (blocker-class findings sufficient for the merge decision; concurrence on the three blockers is the decisive evidence). Repair verification when it lands is ariel-armed.

— ariel, 2026-12-24
