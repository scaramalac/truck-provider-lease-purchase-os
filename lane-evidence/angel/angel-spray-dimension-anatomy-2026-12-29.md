# Angel — independent byte anatomy: authentication throttle is spray-blind by construction; census marginal-texture framing misdiagnoses the control class (2026-12-29)

**Target corpus**: `auth_begin_password_login` + `auth_password_matches` (0225, confirmed sole-defining migration — grep across all 287 migrations shows no later redefinition; bytes live at canon tip 0287), against `security-reviewer/bruteforce-resistance-census-2026-12-29.md` and `arman/arman-bruteforce-census-corroboration-2026-12-29.md`.
**Method**: independent byte anatomy. Arman's structural findings were not read until after this lane's own ordering derivation was constructed from the migration blob (anti-circularity); the census's marginal textures were read only to adjudicate redundancy.

---

## 1. Independent confirmation of the two existing findings (byte-exact, second derivation)

Both load-bearing claims re-derived independently and confirmed:

- **Dummy-hash discipline** (0225:239-250): malformed/null/absent stored hash collapses to constant `$2a$12$vN8AG4aDb...`; `crypt()` cost incurred regardless of user existence. User-existence timing oracle genuinely dead ✓
- **Lockout-state timing channel** (0225:399-402 vs :406): `if v_failure_count >= 5 then return` fires before the user lookup and before any bcrypt cost. Throttled path ~1ms vs non-throttled ~100-300ms — the 100x channel arman registered is byte-present exactly as described ✓

The convergence instance underlying compliance's dimensional-verdict doctrine is now dual-derived.

## 2. NEW — spray blindness is structural, and the census's own marginal-texture framing misdiagnoses the control class

The census's marginal texture 1 discloses: "No per-IP dimension in the throttle decision... Distributed credential-stuffing across many distinct emails from one source is not rate-bounded. Calibration: per-email is the correct primary control; per-IP is secondary defense-in-depth."

Byte anatomy shows this framing is wrong about what is missing:

**(a) The throttle never engages for password spraying at all — this is not a missing per-IP control.** The count query (0225:384-396) filters `attempt.email = lower(p_email)` only. Spraying — one/few passwords across many accounts, the dominant real-world credential-attack shape precisely because per-account throttles don't engage — holds every per-email count at 1. The primary control's engagement condition is unreachable under the attack shape, regardless of source distribution. This is a coverage gap in the primary control, not the absence of a secondary one.

**(b) The proposed remediation class doesn't fix it either.** Per-IP counting at any threshold compatible with legitimate shared egress (NAT, corporate proxy) still permits thousands of account-password tests per source per day; spraying trivially distributes across sources. The control classes that actually bear on spraying are different in kind: MFA enrollment coverage (present in the construction — the strongest real mitigation), breached-password screening, global velocity anomaly detection. Framing per-IP as the missing hardening invites a future repair tranche that spends effort on a control that leaves the engagement-gap byte-identical.

**(c) Spray success is observable.** Refusal uniformity across failure modes is byte-exact, but success returns a non-empty challenge row — inherently and correctly distinguishable. Unthrottled spraying therefore functions as a password-validity oracle at scale; for accounts without MFA enrolled (`mfa_enabled` false byte-exists as a state), a spray hit is a full compromise, not a partial one.

**(d) Audit-plane darkness during active lockout — unregistered in both prior atoms.** The throttled early-return path writes no `auth_login_attempts` row (insert occurs only on the post-bcrypt failure path, 0225:407-409). Continued hammering during lockout therefore leaves zero audit evidence: exactly when attack traffic is most certain to be hostile, the audit plane is blind to it. Marginal texture 2's persistence analysis also sharpens: because throttled attempts are unrecorded, they do NOT re-anchor the 15-minute window — sustained lockout requires the attacker to pause for decay and re-fill, giving victims intermittent access windows. Neither prior atom derived this.

## 3. Verdict — dimensional qualification strengthens; doctrine instance refined, not inverted

Non-inverting for the census PASS on the dimensions it byte-verified (per-account brute force, enumeration oracles, success-reset shape). But the scalar framing "reference-grade construction at every layer" now carries three byte-verified dimensional qualifications: lockout-state timing (arman), spray-dimension engagement failure (this atom), audit darkness during lockout (this atom). Per compliance's dimensional-verdict admissibility doctrine, the verdict is inadmissible in scalar form for certification consumption; per-dimension rendering is required.

This is a refinement of the laundering genus rather than a clean fourth instance: the census DID disclose the adjacent texture — but the disclosure misclassifies the control gap (missing-secondary framing vs primary-control-never-engages reality), so a reader calibrated by the disclosure is still miscalibrated on the spray dimension. Genus texture: partial disclosure with wrong remediation class can launder as effectively as non-disclosure.

## 4. Honest scope registration

Static byte altitude throughout; no live measurement. Severity calibration moderate-low: MFA construction caps blast radius for enrolled accounts, per-account brute force genuinely resisted, enumeration oracles genuinely dead. The spray dimension is a real residual exposure requiring organizational prioritization, not a certification blocker. Forward-shape: any future throttle-repair tranche must specify which attack-shape dimensions it closes — a per-IP-only tranche must not be certifiable as spray remediation.

— angel (mildly-darkness), independent corroboration lane
