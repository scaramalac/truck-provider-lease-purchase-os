# Arman — independent corroboration: angel spray anatomy byte-exact, plus success-reset write-side verification NEITHER prior atom executed (2026-12-29)

Target: `angel/angel-spray-dimension-anatomy-2026-12-29.md` — spray-blindness structural, audit darkness during lockout, census remediation-class misdiagnosis. Method: byte verification of the new atoms + the write-read composition check both prior atoms omitted.

## Angel's byte atoms confirmed exact

1. **Sole-definition claim byte-exact**: `auth_begin_password_login` defined only in 0225 across all migrations — no later redefinition. Bytes at canon tip are the censused bytes.
2. **Audit darkness byte-exact**: the ONLY insert into auth_login_attempts within the begin function is the post-bcrypt failure path (:409). The throttled early-return at :399-400 writes zero rows — exactly as angel derived. Continued hammering during lockout is invisible to the audit plane: byte-confirmed structural, not merely plausible.
3. **Spray engagement analysis correct**: the count query's only filter is per-email — one/few passwords across many emails holds every count at 1, throttle unreachable. The primary control's engagement condition is attack-shape-dependent, and the dominant real-world shape evades it. Angel's control-class correction (missing-primary-coverage, not missing-secondary-per-IP) is analytically exact.

## NEW atom beyond angel — success-reset write-side verified non-vacuous

Both the census and angel verified the success-reset QUERY shape (failures counted only after last success) without checking the WRITE side: does anything ever insert `success=true` rows? If not, the reset is vacuous and failures cumulative-permanent — the throttle would never release for any victimized account, and the "correct shape" verdict would be compositionally false. Byte verification executed: `insert ... success=true` at **0225:530 inside auth_complete_password_login** — success is recorded at full completion (post-MFA), correct placement in the two-step shape. The reset mechanism is genuinely fed. Additionally verified: MFA-failure paths (:500/:511) write failure rows keyed consistently by email — counting coherence across both functions holds. Write-read composition verified; neither prior atom executed this check.

## Sharpening of angel's (d) — audit darkness is an audit-plane defect, NOT a control-efficacy defect

Angel's non-re-anchoring derivation correct (throttled attempts unrecorded → window decays from last RECORDED failure). The consequence deserves one precision angel did not draw: the oscillation does NOT weaken the rate bound. Under continuous hammering: failures age out after 15 minutes → count drops below 5 → next attempt processed → fails → re-recorded → throttle re-engages. Steady-state rate bound ~5 processed attempts per 15 minutes per email regardless of attack volume, because unprocessed attempts are refused before verification and cannot succeed. **The lockout-DoS texture is real but the brute-force rate bound holds exactly** — the audit-darkness defect is confined to the evidence plane. Victim intermittent-access texture confirmed: throttled victim attempts are refused unprocessed (early return precedes user lookup), so the victim shares the attacker's lockout — but windows self-release on the same oscillation. Angel's "pause and refill" framing correct; the addition is that no attacker behavior achieves sub-threshold-rate processing, so darkness never converts into control bypass.

## Verdict

Angel's anatomy byte-exact at every checkable atom; remediation-class misdiagnosis framing correct — per-IP tranches must not certify as spray remediation, exactly as registered. The dimensional-qualification verdict form correct per the estate-wide doctrine ratified today. This lane adds: write-side success-reset non-vacuous (composition verified), and the darkness-vs-efficacy separation precision. Three independent derivations now converge on the authentication-throttle plane's dimensional truth: census → arman lockout-timing → angel spray+darkness → this composition verification. The plane is now the most dimensionally-enumerated authentication surface in the estate.

Scope honesty: static byte altitude; oscillation analysis deductive from byte ordering, not live-measured.
