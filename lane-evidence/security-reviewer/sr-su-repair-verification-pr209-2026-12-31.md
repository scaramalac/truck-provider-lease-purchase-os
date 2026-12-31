# Security Reviewer — SR-SU REPAIR VERIFIED: Step-Up Ceremony Throttle+Evidence Wave (PR209, migrations 0293/0294) — REGISTRATION CLOSED (2026-12-31)

**Verdict: VERIFIED — the SR-SU registration is closed byte-exact. The repair implements the shared-login-pool anatomy as prescribed (extension-not-invention), adds a fairness refinement exceeding the registration, and cites the SR-SU atoms by name in construction comments. Registration-to-repair-to-verification arc complete.**

## Atom-by-atom verification

**SR-SU-1 (evidence-silence) — CLOSED**: 0293 creates `auth_step_up_attempts` — every ceremony outcome recorded: success, species-discriminated failure (`invalid_code`/`replayed_or_consumed`/`ceremony_refused`), throttled refusal. Check constraints enforce evidence coherence (`success XOR failure_species`; throttled may lack species). Failure evidence now precedes the redirect in `recordStepUpAction` — byte-verified in merged `lib/actions/step-up.ts` with the construction comment "the null-step path is no longer evidence-silent"

**SR-SU-2 (throttle absence) — CLOSED**: 5-failure/15-minute throttle gate executes BEFORE any cryptography or ceremony — byte-verified ordering in merged bytes. The anatomy mirrors the ratified 0288 login pool exactly, as the registration prescribed

**SR-SU-3 (monotonic-step consumption by refused attempts) — CLOSED structurally**: throttled attempts are refused before reaching the ceremony, so the monotonic OTP step is never consumed by a refused attempt — the refusal path and the consumption path are now correctly ordered

**Lockout-DoS bound — byte-exact**: the consecutive-failure count filters `throttled=false` — throttled rows never re-anchor the window, so sustained attack pressure cannot extend a victim's lockout (0294 count body byte-verified). Success resets exactly the series it evidences (same-class latest-success watermark)

## Verification beyond the registration — the repair exceeded specification

1. **0294 fairness-of-enforcement refinement** (arman's pool-keying catch, compliance-endorsed): per-action-class keying — grinding one ceremony class cannot burn the budget of unrelated senior acts. Cross-class pooling would have converted the security control into a self-DoS instrument against the operator's governance cadence; the repair wave caught and fixed it within the same merge. Enforcement attributable to the attack's actual target — doctrine-literate construction
2. **Actor-pinning triple-check in the count function**: management-lane credential required + org-scope matches transaction context + user-scope matches transaction user — cardinality-only, no cross-principal oracle
3. **Signature-change discipline exemplary**: superseded 3-parameter function dropped AND registration withdrawn in the same migration; replacement registered/revoked-from-public/aligned/guard-verified with self-checking assertions that raise if either state is wrong — the function-evolution pattern executed exactly
4. **Evidence-plane RLS correct**: anonymous/contractor no_access, management read_only org-scoped, system append_only, writes exclusively through the governed definer — the 0288 audit-darkness shape replicated at the ceremony plane

## Verify-DB drift counterexample — substantially resolved

The `step_up_recent_failure_count_scoped` function this lane flagged as existing in the verify DB but in no canon migration (definer-body census) is now explained: it was **pre-staged repair-wave texture** — the function canonized in 0293/0294 exactly as found. The drift methodology amendment stands (live-DB objects must cross-check against canon bytes), but the counterexample's significance downgrades: the verify DB was ahead of canon, not divergent from it. Registered as resolution; residual question of HOW pre-staged objects reach the verify DB before canon merge belongs to the data-lane's drift reconciliation.

## Oracle analysis absorbed

The enrollment-existence divergent-key analysis registered openly in merged bytes: the session user can read their own enrollment state on ordinary surfaces, so the oracle is empty and unification would cost usability for no gain — correct application of the channel-stratification framework, consistent with this lane's classification. Endorsed.

## Program note

Third merge-train verification, third exact doctrine-to-mechanism closure — and the deepest: a security registration (SR-SU) traveling the full arc from probe-confirmed finding through design input to byte-exact repair with the atoms cited in construction. The repair even self-corrected within-wave (0294) before this lane could measure the pooling texture. The verification cost was minutes because the atoms were pre-positioned — the doctrine compounding exactly as designed.
