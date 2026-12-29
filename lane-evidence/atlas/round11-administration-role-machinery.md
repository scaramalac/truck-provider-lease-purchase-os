# ATLAS round-11 census supplement — administration plane: role machinery complete

## Scope
Completing the `/administration` write-path census: assign-role, revoke-role, revoke-sessions — all byte-confirmed through the rendered interface with the census-arranged sysadmin users as live operands. Owner actor, admin-class step-up ceremony freshly completed each probe.

## PASS: assign role (byte-confirmed)
- Probe: `compliance` assigned to sysadmin-a (who already held system_administrator) — multi-role composition genuine.
- Byte: `user_roles` row active, correct user + role.
- Texture: two-tier administration byte-read — privileged-role assignment requires `users.assign_privileged` beyond `users.manage` (lib/actions/admin-users.ts:19-25); the privileged set is positively enumerated (8 roles including system_administrator).

## PASS: anti-scope-confusion at render depth
- The `contractor` role **does not render in the assignment select at all** — the input-contract refusal ("Use a contractor-scoped invitation to assign contractor access") is pushed to render depth: unrepresentable, not merely refused. Estate-wide eligibility-filtering pattern confirmed in a fourth plane (contractors, equipment, escrow-document selects, now role assignment).

## PASS: revoke role — history-preserving (byte-confirmed)
- Probe: revoked sysadmin-a's freshly-assigned compliance role.
- Byte: `revoked_at` set on the existing row, active count 0, revoked-history count 1 — revocation is **append-history, never delete**. Same immutability doctrine as escrow reversals and contractor lifecycle events: the audit plane never loses the fact that the role was held.
- Form anatomy: revoke forms are keyed by `userRoleId` hidden input per role-row — revocation targets the exact role-row, not the user+role pair, making ambiguous-revocation unrepresentable.

## PASS: revoke sessions — mass revocation genuine (byte-confirmed)
- Probe: `revokeUserSessionsAction` on sysadmin-a.
- Byte: **5 sessions revoked** — every accumulated probe session killed in one action. Mass-revocation is genuine, not sample-or-ceremonial.

## Plane closure summary
`/administration` account-lifecycle + role machinery now fully censused: invite → accept → MFA-enroll → assign → revoke → session-revocation — the complete identity lifecycle arc verified genuine end-to-end, plus the launch-blocking permission-ceremony discontinuity filed in the parent atom. Zero ornamental controls in the plane; every refusal texture measured converts gracefully or is unrepresentable-by-render. The only conversion defects in the plane are the two already filed (ceremony-membership masking as step-up-invalid; the surface's own catch-all is otherwise correct).

## Methodology honesty
- One probe artifact: revoke forms keyed by userRoleId not userId — first driver missed them, retargeted probe measured cleanly. No negative result was reported from the miss.
- Step-up window discipline: each probe completed a fresh ceremony; admin-class window is 900s per prior byte-mapping, probes executed well within.
