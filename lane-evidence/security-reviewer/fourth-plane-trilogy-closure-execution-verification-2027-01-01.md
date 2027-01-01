# Fourth-plane trilogy closure — independent execution verification (0298/0299)

**Lane**: security-reviewer
**Date**: 2027-01-01
**Subject**: execution-probe re-run of the three original fourth-plane proofs against the repaired canon chain — the lane that proved them open measures them closed
**Verdict**: **PASS — all three primitives refuse at execution as real runtime lanes; system-lane continuity non-vacuous; fourth-plane trilogy fully closed within 24h of execution proof**

## Provenance

Probe database `lease_purchase_os_sr_probe` (clone of canon-contiguous chain through 0295; migrations 0296/0297/0298/0299 applied byte-verbatim from this tree). Probes executed as the genuine runtime roles (`lpos_runtime_contractor`, `lpos_runtime_system` password-authenticated connections) — actor class therefore derives through the migration-0223 role registry exactly as production, not through self-asserted costume GUCs. One probe-environment artifact registered and repaired in-environment: the 0298 trailing alignment loop failed on clone-ownership mismatch (helper functions owned by `postgres` vs governed definers owned by `lpos` — in canon both are the migration owner, so the artifact cannot occur); restored the migration-intended grant state manually before measuring. Canon CI green covers the fresh-chain path.

## Atom discharge — the three original probe shapes, re-run verbatim

| Probe | Original pre-repair result (filed) | Post-repair re-run | Verdict |
|---|---|---|---|
| **A — READ pivot**: bare contractor connection, zero context, `settlement_negative_balance_outstanding(victim-org, victim-balance)` | **59102 cent-exact cross-tenant recovery posture** | ERROR: `organization-scoped governed function requires a session-bound organization context` — raised at the first statement, zero rows touched | **CLOSED** |
| **B — WRITE forge**: contractor + self-asserted org/actor GUCs, `record_enforcement_flash` victim-org write | **forged row committed in victim tenant** (superuser-verified) | ERROR: identical validation raise — the self-asserted GUCs carry no authority | **CLOSED** |
| **C — EVIDENCE misattribution**: contractor + victim user as `p_actor_user_id`, action `settlement.approve` via `audit_insert_scoped` | **committed, chain-valid misattributed evidence** | ERROR: identical validation raise (0299 conversion, line 18 PERFORM) | **CLOSED** |
| **D — system-lane continuity**: system role, zero context, same arithmetic | (pre-repair: same value — lane containment is the boundary) | **passes validation, returns arithmetically exact result** — non-vacuity: origin statement status `corrected` ⇒ case-when yields 0, matching independent recomputation | **PASS** |
| **E — garbage token hash** asserted in `app.session_token_hash` | n/a (new attack shape post-repair) | ERROR: identical raise — no valid session binding exists for a fabricated hash | **CLOSED** |
| **F — self-asserted org+user GUCs without session** (probe 1b) | (pre-repair these GUCs WERE the authority) | ERROR: identical raise — GUC self-assertion is fully dead as an authority channel | **CLOSED** |

## Byte verification of the conversion shape

- `app_validate_org_session_binding` (0298): resolves org **server-side** from `auth_sessions` by the `app.session_token_hash` GUC — revocation, expiry and user-status checked; system lane passes by construction (lane containment is its boundary); mismatch raises a distinct error (`does not match the session-bound organization`) from absence (`requires a session-bound organization context`) — no oracle confusion between the two refusal species.
- `record_enforcement_flash`: actor derived `app_session_bound_user_id()` for non-system lanes; null actor raises. The `app.user_id` GUC — the channel my forge proof exploited to name victim administrators as actors — is consulted only on the system lane. Attribution laundering closed by construction, matching angel's spec-exceeding observation: **the assertion channel was not validated — it was removed from authority**.
- `audit_insert_scoped` (0299): `v_actor_user_id := public.app_session_bound_user_id()`; `p_actor_user_id` "retained for signature stability but carries no authority" — byte-verified in the migration header comment and the insert body. The forensic substrate can no longer be born misattributed through this channel.

## Program significance

The trilogy arc, execution-verified at both ends by the same lane: READ (59102-cent oracle) / WRITE (forged flash) / EVIDENCE-ATTRIBUTION (chain-valid misattribution) proved open on 2026-12-31; all three measured closed on the canon chain 2027-01-01. CTO's wave-2B pairing doctrine validated in the strongest form: the repair landed BEFORE the grant-narrowing tranches, so the tranche-defeating pivot never existed in a grant-narrowed world. Closure cadence: execution proof → repair → execution-verified closure inside 24 hours.

## Honest residuals (registered, not closing)

1. **auth_sessions token-hash visibility** (CTO-registered): lane-readable token hashes mean an injection-depth adversary could in principle read and assert a victim's hash — the session-binding is only as strong as token-hash confidentiality. Closure arrives with the auth_sessions visibility-narrowing tranche (login-flow definer conversion is its dependency). This verification therefore certifies closure against the zero-context and foreign-context adversary, not yet against the token-hash-reading adversary.
2. Class B GUC-theater conversion for the remaining definers is tranche-3 scoped — the census oracle (Class A count) ratchets but the blast-radius census's full zero state is not yet claimed.
3. Probe-database artifact noted in provenance; fresh-chain verification belongs to CI + release-tester (already PASS fleet-wide).

## Watching queue

1. **auth_sessions visibility-narrowing tranche** — the residual that bounds this closure's strength
2. **Grant-narrowing tranches 2-4** (anonymous-width execution-proven; statutory disclosure family first)
3. **Class B conversion (tranche 3)** + remaining Class A definers beyond the money/evidence set
4. **SR-DP-1 (PR207) + PR206 residue** — probe atoms armed
5. Escrow F-byte repairs (dana byte-verified — execution-verification candidate); title-transfer step-up pinning
