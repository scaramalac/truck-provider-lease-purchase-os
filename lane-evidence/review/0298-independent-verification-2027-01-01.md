# reviewer-0298 — independent security verification of migration 0298

**Date:** 2027-01-01  
**Scope:** static byte review only. No database, server, or git operations were used. Claims below are tied to bytes actually read; security-effect statements are labeled analysis/inference rather than execution measurement.

## Bottom line

Migration 0298 is sound on the two central enforcement questions: the financial derivation arithmetic and the enforcement-flash write controls were preserved, and the conversion did **not** convert actor-discriminating security-invoker enforcement into a definer. Both target functions were already `security definer` before 0298.

Two precision findings matter:

1. The strict thesis “the bodies differ only by session-validation inserts” is **not byte-true**. `settlement_negative_balance_outstanding` also required the mechanical SQL-language-to-PL/pgSQL wrapper change (`select`→`return`, `begin/end`), and `record_enforcement_flash` deliberately replaced its actor-assignment line with a system/request-lane conditional. That attribution replacement is explicitly narrated in 0298 and is security-strengthening, not a hidden regression.
2. The migration/lane-evidence formulation that anonymous-lane validation “refuses by construction” is **too strong as a property of the validator bytes**. The validator has no explicit anonymous-lane rejection branch; it accepts any non-system caller when the asserted organization matches a valid session binding. Anonymous execution of the two converted functions is separately denied by their execution registries, so this is primarily a wording/boundary-precision defect in the commentary, not evidence of a direct anonymous execution path for these two functions.

## Source-of-truth identification

Repository-wide migration grep for `create or replace function` found exactly these definitions:

- `settlement_negative_balance_outstanding`: 0291 line 39, replacement in 0292 line 67, conversion in 0298 line 142. Therefore the latest pre-conversion body is **0292**.
- `record_enforcement_flash`: creation/replacement in 0281 line 51 and conversion in 0298 line 180. Migration 0283 lines 16-30 only insert table/function privilege-policy rows; they do not replace the function. Therefore the latest pre-conversion body is **0281**.

## Byte comparison and claim adjudication

| # | Claim | Verdict | Byte evidence |
|---|---|---|---|
| 1 | Latest pre-conversion original of `settlement_negative_balance_outstanding` is 0292. | **verified** | 0292 lines 67-96 define the function; the next definition is 0298 line 142. |
| 2 | Latest pre-conversion original of `record_enforcement_flash` is 0281. | **verified** | 0281 lines 51-79 define it; 0283 lines 16-30 are registry inserts only; the next definition is 0298 line 180. |
| 3 | 0298’s comment that the outstanding-derivation arithmetic is byte-identical to 0292. | **verified** | 0292 lines 74-95 and 0298 lines 151-172 contain the same `greatest` arithmetic, origin-posted predicate, recovery predicates, write-off predicates, organization/balance filters, casts, and `coalesce` structure. After normalizing only the mandatory top-level SQL/PLpgSQL keyword (`select` versus `return`), the extracted arithmetic text compared exactly equal in my byte comparison; SHA-256 of the normalized arithmetic text: `511964d1d616cf8acf2956aa7b550bdbf170ec7339e39cd44b76d9122a2f38bb`. |
| 4 | The enforcement-flash null-actor guard, insert shape, surface cap, message truncation marker, and return path are byte-preserved. | **verified** | Original: 0281 lines 62-78. Converted: 0298 lines 196-212. The extracted common tail compared exactly equal; SHA-256: `17f33fe6d51f4734e60d3dca5382c7e7be5d116c70771d4376e98fdf58ba16da`. |
| 5 | Strict claim: every converted definer body matches its original modulo **only** session-validation inserts. | **contradicted as a strict byte claim** | For the settlement function, 0292 lines 67-74 are a `language sql` body beginning `select greatest`, while 0298 lines 142-151 are `language plpgsql` with `begin`, validation, and `return greatest`; 0298 lines 173-174 add `end`. Those wrapper changes are mechanical but are not validation inserts. For the flash function, 0281 line 61 (`v_actor := app_current_user_id();`) was replaced by 0298 lines 190-195, which add both validation and a system/request-lane attribution conditional. The extra conditional is not hidden: 0298 lines 176-179 narrate exactly that attribution conversion. |
| 6 | No enforcement logic was dropped or weakened. | **verified by static byte comparison** | Settlement: every arithmetic predicate in 0292 lines 74-95 survives in 0298 lines 151-172; validation at 0298 line 150 is additive. Flash: the original null-actor refusal (0281 lines 62-64) survives at 0298 lines 196-198; the same insert columns and values, including `left(p_surface, 200)` and the 2000/1980 truncation expression, survive at 0298 lines 199-210; validation at line 190 is additive. The request-lane actor source changes from caller-controlled GUC attribution to session-bound attribution at lines 191-195 — analysis: this strengthens attribution rather than weakening it. |
| 7 | The conversion does not convert actor-discriminating invoker enforcement in the genus pinned by 0304. | **verified** | Both pre-conversion functions were already definers: settlement in 0292 lines 69-72; flash in 0281 lines 53-55. Neither original body contains `current_user`/`app_actor_type()` actor discrimination. `app_current_user_id()` is only a GUC read (0147 lines 3-10). The new lane branch uses `app_session_actor_type()` (0298 line 191), whose 0224 lines 17-32 body maps `session_user`, not `current_user`. This is outside the 0304 genus described at 0304 lines 58-68, where `app_actor_type()`/`current_user` discrimination silently disappears inside a definer. |
| 8 | “Anonymous lane — no authenticated session can ever exist, so every org-scoped validation refuses by construction.” | **contradicted as written** | 0298 lines 117-126 special-case only `system`; otherwise they raise only when no bound organization exists or the organization mismatches. There is no `anonymous` branch. The session table itself carries user/token/expiry/revocation fields (0001 lines 125-136) plus `selected_organization_id` (0028 lines 3-4), not a lane binding. Therefore the validator bytes do not make anonymous refusal a construction property; they make absence/mismatch of a valid session binding the refusal condition. Impact is bounded for these two converted functions because their registries deny anonymous execute: settlement at 0291 line 222 and flash at 0283 line 29. At canon tip, the token-hash theft residual is separately narrowed by 0303 lines 74-79 and catalog-validated at 0303 lines 97-110. |

## Exact semantic diffs

### `settlement_negative_balance_outstanding`

Original 0292 lines 67-96 versus converted 0298 lines 142-174:

- header remains `stable security definer` with the same search path;
- language changes from SQL to PL/pgSQL;
- `begin` and `perform public.app_validate_org_session_binding(p_organization_id);` are added before arithmetic (0298 lines 149-150);
- top-level `select` becomes `return` (0292 line 74 versus 0298 line 151);
- the arithmetic expression otherwise compares byte-exactly;
- `end` is added for PL/pgSQL.

### `record_enforcement_flash`

Original 0281 lines 51-79 versus converted 0298 lines 180-213:

- the header and PL/pgSQL definer posture are unchanged;
- validation is inserted as the first executable statement at 0298 line 190;
- the single original actor assignment at 0281 line 61 is replaced by a lane conditional at 0298 lines 191-195: system keeps `app_current_user_id()`, non-system lanes use `app_session_bound_user_id()`;
- every subsequent enforcement/write-control byte is preserved exactly through the final `end`.

## Independent assessment of the session-binding construction

Verified facts:

- `app_session_bound_organization_id()` reads `app.session_token_hash`, joins `auth_sessions` to `users`, and requires `revoked_at is null`, `expires_at > now()`, and `u.status = 'active'` before returning `selected_organization_id` (0298 lines 56-70).
- `app_session_bound_user_id()` applies the same session validity triple and returns the session user (0298 lines 85-99).
- `app_validate_org_session_binding` bypasses only the system lane (lines 117-119), refuses missing binding (lines 120-123), and refuses organization mismatch (lines 124-126).
- `app_session_actor_type()` is `security invoker` but maps `session_user` through `runtime_actor_role_policy` (0224 lines 17-30); its comment explicitly limits it to the original PostgreSQL login role (line 32).

Analysis/inference: because the lane discriminator is `session_user`, definer execution does not erase the login-role identity the way the `current_user`-derived genus described in 0304 lines 58-68 would. The system carve-out therefore is not caller-asserted through `app.actor_type`; reaching it requires the database login role itself to map to the system class.

## Existing-evidence correction

`lane-evidence/arsen/steward-0297-0298-byte-review-2026-12-31.md` line 14 says “Anonymous refuses by construction — no session can exist on that lane.” That is too absolute for the validator bytes for the reasons in claim 8. The accurate statement is narrower: anonymous execute is registry-denied for both converted functions, and an anonymous-lane invocation of the validator refuses **unless** a valid session-token hash binding is asserted and matches the supplied organization. The distinction matters because lane-independent session rows are exactly why token-hash secrecy remains load-bearing.

No contradiction was found in Arsen’s central line-8 claim that `app_session_actor_type()` derives from `session_user`; 0224 lines 24-29 verify it.

## Residuals / non-findings

- I did not execute the migration chain or probe runtime behavior; this review does not measure expiry/revocation races, alignment output, or application behavior.
- The system lane’s continued use of the `app.user_id` GUC for flash attribution (0298 lines 191-193) is explicitly retained by design and narrated at lines 176-179. It is not a regression from 0281, but it remains a trust assumption about controlled system-lane machinery.
- The conversion does not add contractor-own narrowing to the outstanding derivation. That is not a dropped control — the pre-conversion derivation also had no contractor parameter or ownership predicate — but it remains a separate authorization/information-plane question outside this byte-preservation review.
