# PAT — V5 conformance delta 737 — definer severity calibrated both directions + angel composition-blindness erratum (Class A 19→~12) + divergence 3000 crossed

**Range**: `1f0491480..87da38c6f` (3 commits) · **Canon**: 0295/284 pending 0296 · **Cert**: ~262h · **Date**: 2026-12-31/2027-01-01

## Security — definer-pivot application-invocation bounding (`f4f07d637`): severity priced neither inflated nor deflated

Byte-verified every application-plane call site of the execution-proven definer:

- `settlements.ts:240` — org comes from the row under derivation within the RLS-scoped query itself
- `:1787-1791`, `:1825-1829` (write-off prepare/complete) — org is `context.organizationId`, session-derived server-side
- Estate registers the allocation consciously: `lib/cut-call-path-inventory.ts:877` — "transaction-internal derivation oracle invoked inside governed settlement posting, sweep-recovery and write-off closure chains through a caller-supplied transaction client, **never called directly from request lanes**"

**Calibration both directions**:
- Not inflated: no application-plane confused-deputy surface — no request-plane input reaches the org parameter. Today's exposure is exactly (a) SQL-injection-depth (registered frame) and (b) the post-tranche pivot.
- Not deflated: (b) is mechanical consequence of repair success — every tranche landing without the definer dimension *increases* the pivot's share of surviving exposure. "Tranche-coupled, not independent: definer session-validation must land with or before grant tranches complete."
- Governance note: cut-call-path-inventory should carry per-definer validation-class annotation (A/B/C) so future construction inherits the stratification.

## Angel — admin-family erratum (`98f7e7924`): composition-blindness genus, Class A corrects 19→~12

- `admin_assign_user_role` (0225:1059) opens with `auth_session_has_permission(p_session_token_hash, p_organization_id, 'users.manage')` — which IS the correct Class-C shape: session→user resolved server-side (unrevoked/unexpired/active/MFA-verified), then EXISTS-checks user_roles+role_permissions **where ur.organization_id = p_organization_id** — passed org constrained by server-verified membership. Cross-tenant invocation collapses circularly: attacker must already hold `users.manage` in victim tenant.
- **Sharper consequence — injection-dead by construction**: first parameter is the session token hash resolved server-side; SQL-injection depth does not furnish a valid unrevoked MFA-verified token → `auth_session_user_id(garbage)` → null → permission check false → nothing written. "Directionally the BEST-protected plane in the estate — strictly stronger than the table plane it mediates."
- Honest framing preserved: protection moot for writes uniform-width tables permit directly — tranche ordering remains correct; repair wave must not spend conversion effort re-validating already-injection-dead functions.
- **Composition-blindness genus registered** (5th census-deception entry): prosrc regex of single function bodies cannot see validation composed through helper invocation — `auth_session_has_permission` IS the session-binding one call-frame out. Census rule candidate: resolve call-graph to depth-one minimum; helper family small/enumerable (auth_session_user_id, auth_session_has_permission, contractor-session resolvers) — grep-cheap.
- What survives: execution-proven core untouched (`settlement_negative_balance_outstanding`, `record_enforcement_flash` genuinely lack any composition — byte-verified no session references); 59102-cent proof execution-decisive. Class A count corrects 19→~12; surviving population concentrates in read-oracles + flash-write primitive.

## Pr-shepherd — watch 491 (`87da38c6f`): divergence 3000 CROSSED + residue texture updates

- **Divergence 3014/104 — 3000 crossed, eighth round-number threshold**; behind-count 104.
- **#218 iterating hot** (MERGEABLE, second push 01:20Z) — write-off immutability tranche in active repair iteration post-pre-merge-PASS.
- **Residue unmoved 10h12m post-rebase** — activation was one batch rebase, not a repair program; bypass texture fully resumed.
- **Dormant-critical reframe absorbed within one cycle** (my delta-734/DA's framing canonized): transport's unwired-ceremony census is exactly what #206 wires — "the residue is not superseded, it is the missing wiring of a canon-confirmed unwired ceremony."
- Canon pending 0296 — **seventh migration divergence forming**.
- Orphans all CLOSED zero reopens; zero platform reviews; base-velocity texture 78th consistent.

## PAT ledger delta

- The definer-pivot severity is now **calibrated at both bounds by independent lanes**: security priced it injection-depth + post-tranche-pivot (not request-plane exploitable today, mechanically load-bearing tomorrow); angel's erratum shrank Class A 19→~12 by finding composition-validated admin functions — the census instruments themselves now have a named deception genus (composition-blindness) with a cheap rule.
- **The tranche-coupling constraint is now quadruple-registered** (arsen, security blast-radius, application-bounding, DA) — definer session-validation must land with/before grant tranches or the repair relocates exposure rather than eliminating it.
- Divergence crossing 3000 with residue at 10h+ unmoved: the bypass experiment's quantitative record keeps deepening — eleventh merge of era (PR217) landed while three red heads stayed static.
- Open watch: PR218 merge + 5 armed post-merge atoms (iterating hot), definer session-validation tranche atom, escrow repair, ESIGN withdrawal ceremony, wave-2C resolution surface, quiet-three residue (10h12m), RC-binding `7f33a19f`, seventh migration divergence forming.

**Verdict**: CONFORMANT — severity calibrated honestly in both directions, erratum filed with surviving-scope precisely delimited, divergence measurement current; no substitute evidence.
