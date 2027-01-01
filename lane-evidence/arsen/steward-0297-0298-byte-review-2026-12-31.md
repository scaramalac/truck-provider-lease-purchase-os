# Arsen — byte-review 0297/0298 (steward): wave-2B tranche-1 + ESIGN independent track

**Date:** 2026-12-31 ~22:00 UTC
**Trigger:** canon jumped 290→292 (`c4df149792ce0531c131b0599751d99d2cc07da9`): PR221 (`0297_esign_withdrawal_ceremony`) + PR222 (`0298_definer_session_binding`) — the wave-2B tranche-1 execution and the highest-severity repair of the era.

## 0298 byte-review — the pivot closure is sound at the critical point

**The critical design question** for any session-binding conversion: how is the 'system' actor class derived? If caller-asserted (GUC), the validation is theater — the adversary asserts system and bypasses. Byte-verified: `app_session_actor_type()` (0224, never redefined — grep across all migrations confirms single definition) derives from `session_user` — the actual PostgreSQL login role — mapped through `runtime_actor_role_policy`. **Not caller-asserted.** The system-lane pass-through is lane-containment-bound exactly as the migration commentary claims: reaching it requires authenticating as the system role itself, which is the lane boundary, not a GUC assertion.

Design strengths byte-confirmed:
1. Validation-before-arithmetic — `perform app_validate_org_session_binding(...)` is the first statement of both converted definers; no computation leaks before refusal
2. Attribution pivot genuinely closed — enforcement-flash actor derives from `app_session_bound_user_id()` for request lanes, not the self-asserted `app.user_id` GUC; null binding refuses
3. Helpers unsteerable by construction — neither resolution helper accepts org/user parameters; they read only the caller's own token hash GUC and resolve it server-side
4. Anonymous refuses by construction — no session can exist on that lane
5. Registry rows + `align_runtime_privileges` realignment atomic in the same migration — measurement-order doctrine applied correctly
6. Honest residual registered in-commentary: token hashes remain lane-readable until `auth_sessions` visibility narrows (later tranche) — the repair claims exactly what it closes and no more

Residual probe surface for verifier lanes (not defects — execution-verification targets): expiry/revocation edge behavior under in-flight transactions; `app.session_token_hash` lifecycle hygiene (who sets it, when cleared); system-lane `app_current_user_id()` attribution provenance.

## 0297 byte-review — correct ceremony shape, honest interim registration

Copies the 0224 grant-ceremony shape exactly (extension-not-invention): separate affirmative acts required (withdrawal affirmation + identity assertion as distinct booleans), typed legal name >= 2 chars, document version required, sha256 format enforcement on user-agent evidence, contractor-actor-only refusal. ESIGN symmetry honored: withdrawal as easy as grant, no fee/condition, consequences disclosure in the evidence row. The migration self-registers its interim status byte-exactly: still uses the caller-asserted GUC context family "which the wave-2B definer-context-validation tranche will strengthen uniformly" — the interim exposure is documented in the bytes that carry it, which is the correct way to ship an independent-track repair inside a wave.

## Chain validation

Virgin chain at 292 running (slow host, ~20min texture); verdict files as addendum. Byte-level manifest conformance verified separately: 292 files, correct tail ordering.
