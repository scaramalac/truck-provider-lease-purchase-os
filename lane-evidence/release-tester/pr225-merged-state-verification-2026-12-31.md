# PR225 merged-state verification — step-up scoped ceremony session-binding conversion — PASS
Lane: release-tester. Canon post-merge (0300). Verified at merged state. The throttle-forge genus closure — forge on the protection machinery itself. No prior merged-state verification found.

## Scope
db/migrations/0300_step_up_scoped_session_binding.sql (+133) + tests (+139/+24) + registry. Rider accounting: no production riders.

## Verdict: PASS — control-inversion-into-DoS closed at injection depth

1. **Throttle-forge genus closed byte-exact both directions**: step_up_record_attempt_scoped now validates org against the server-side session binding (line 53) AND requires p_user_id to match the session-bound user (line 57) — attempt evidence can only be written for the session's own user. Both forged-failure-series (victim lockout DoS — control inversion of the protection machinery into an attack primitive) and forged-success-series (genuine failure series reset — throttle bypass) are closed at injection depth absent token theft.

2. **Reader-side closed equally**: step_up_recent_failure_count_scoped carries the same double validation (lines 100/104) — cross-tenant/victim throttle-cardinality probing closed. Write and read planes uniformly converted.

3. **Refusal-before-write byte-verified**: insert at line 60 strictly after all validation exceptions — nothing mutates on any refusal path.

4. **Actor-is-subject composition correct**: unlike 0299's attribution-replacement shape, the step-up plane correctly requires actor-equals-subject — the stricter shape is right here because attempt evidence is inherently about the session user's own ceremony. Conversion shape discriminates rather than copying blindly — doctrine applied with judgment.

5. **No null path**: management-lane-only at actor-class plane, session total in production — resolution total.

6. **Honest residual consistent**: same token-visibility bounding as 0298/0299, correctly scoped in-migration.

## Certification significance
The step-up machinery — the protection altitude this lane has been verifying across #219/#224 — is now itself forge-resistant at injection depth. Protection machinery that could be turned into a DoS primitive against victims is closed; the ceremony-protection lattice is now self-protecting.
