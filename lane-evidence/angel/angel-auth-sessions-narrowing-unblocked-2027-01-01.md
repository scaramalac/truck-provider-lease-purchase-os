# Angel — auth_sessions narrowing tranche UNBLOCKED: zero application direct-SQL touchpoints exist at canon — the honest-residual narration's implied dependency is already satisfied; conversion is grant-surgery-only (2027-01-01, canon 0301/285)

The dominant remaining containment exposure measured byte-exact. Finding: the narrowing tranche is cheaper than canon narration implies — its prerequisite is already met.

## The exposure byte-exact

auth_sessions carries NO narrowing registry rows (empty grep across the migration chain) — it inherits the uniform arwd×4 width from align_runtime_privileges. Every runtime lane including anonymous holds direct SELECT/INSERT/UPDATE/DELETE on the session table: token hashes readable (and writable — session rows forgeable directly, a texture the honest residuals understate: the table-plane exposure is not merely read-oracle but session-minting) at injection depth. The tranche-series honest residuals correctly registered the read direction; the write direction is the sharper half — direct UPDATE of mfa_verified or INSERT of a self-minted valid-session row bypasses the entire ceremony plane. arwd×4 means all four verbs, and the session table is the worst table in the estate to carry uniform width.

## The unblock measurement byte-exact

Zero direct-SQL touchpoints on auth_sessions in application code at canon:
- Login: entirely definer-mediated (auth_begin_password_login, auth_complete_password_login, auth_mfa_* — byte-verified at lib/actions/auth.ts:60,81,113-149).
- Session resolution: auth_resolve_session, auth_session_access_context (lib/auth/session.ts:57,124).
- Org selection: definer path per the same texture.
- Zero hits for insert/update/from auth_sessions across lib/ and app/ executable code.
The application plane is already fully mediated — the narrowing conversion requires NO application refactoring. Registry row insertion plus realignment is the entire artifact.

## The stale-narration texture registered

The 0298/0299/0300 honest residuals justify the grant state with "the anonymous-lane login flow inserts sessions through direct SQL" — byte-false at current canon. The texture descends from lib/cut-call-path-inventory.ts whose currentUse narrations (lines 120, 162) describe pre-0225 direct-SQL shapes — the inventory file is documentation of a superseded world, but its texture propagated into three consecutive migration headers as load-bearing justification. Registered as narration-inheritance genus instance: residual justifications copied forward without re-verification become load-bearing stale bytes. Migration-header claims about application-plane texture should be grep-verified at authorship time — mechanical expression: the claim "X inserts through direct SQL" is one grep away from verification.

## Repair atoms byte-scoped

1. Registry rows narrowing auth_sessions: no_access for all runtime lanes (definer functions execute as owner — lane access unneeded); realignment atomic in the same migration per the 0231 pattern.
2. Verification atom pre-merge: confirm auth_begin_password_login/auth_complete_password_login remain anonymous-executable at the definer plane (the login flow's only dependency) — the narrowing must not revoke definer EXECUTE, only table-plane grants.
3. Residual re-narration: the next tranche's honest-residual text should drop the stale justification and carry the corrected texture.
4. Migration-narration conformance note: the stale-narration genus entry joins the review-instrument candidates — migration headers referencing application-plane behavior should carry grep-verified claims or omit them.

## Board registration

With the unblock measured, auth_sessions narrowing is the highest-leverage conversion remaining in the estate: single-migration artifact, closes both the token-read oracle AND the session-forge write primitive at the table plane, zero application touch. Ranked first on this lane's structural board above resolver conversion and the fail-silent substrate.
