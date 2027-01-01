# PAT — V5 conformance delta 735 — definer blast radius mapped (26/47, three classes, reference shape in-estate) + ESIGN withdrawal anatomy complete (one missing mutation)

**Range**: `210a1139c..14a8ca9b0` (4 commits) · **Canon**: 0295/284 pending 0296 · **Cert**: ~262h · **Date**: 2026-12-31

## ★★ Security — definer fourth-plane blast-radius census (`2c72f9e3a`): 26/47 org-consuming, three validation classes, reference shape in-estate

Live-DB census of all 47 governed definers (prosrc analysis + execution flags):

- **Class A — zero validation (19 functions)**: org parameter consumed with neither session-binding nor context validation. Includes execution-proven `settlement_negative_balance_outstanding`, `record_enforcement_flash` attribution-laundering, the entire management-only `admin_*` family (7 — cross-tenant role assignment/invitation/session revocation/reset issuance at management-lane injection depth), permission-oracle functions (`user_has_permission`, `approval_actor_has_permission`, `evidence_submission_org_permission` — cross-tenant authorization-decision forgery at the oracle plane), webhook pair (anonymous-executable, signature-gated).
- **Class B — GUC-validated (7)**: `current_setting('app.organization_id') is distinct from p_organization_id` — **theater at injection depth** (attacker who can call can set the GUC) but genuinely protective against application-plane misuse/confused-deputy. Honest severity ordering: better than A, incorrectly citable as sufficient.
- **Class C — server-side session-binding (the correct reference shape, present in-estate)**: `auth_select_session_organization` byte-verified (0225:642-655) — resolves presented token against `auth_sessions` (unrevoked/unexpired/active), validates requested org against `organization_memberships` for resolved user. Org parameter checked against server-side truth caller cannot influence at any depth.

**Decisive structural fact**: **zero of the 26 validates against `app_current_organization_id()` or any session-binding outside token-scoped auth family.** Correct shape exists and is mechanically transferable — repair is extension-not-invention: resolve caller's org binding server-side (contractor_users membership / session-record lookup).

**Mechanical oracle delivered**: census itself produced by prosrc regex → repair wave carries the exact query as verification oracle — Class A count must go to zero; Class B upgrade-to-C or documented injection-depth acceptance.

**Honest severity stratification**: contractor-executable Class A (5) highest priority (protected-party-adjacent, tranche-defeating); management-only admin family (7) severe but consistent with management power frame — becomes critical post-tranche as surviving pivot; anonymous-executable lowest marginal (independently gated).

## ★★ Angel — ESIGN withdrawal anatomy byte-complete (`bcab5381a`): withdrawal-ready except the birth path — repair re-priced as ONE ceremony

The standing highest-severity statutory registration re-measured at tip — sharper than originally filed: **not a missing subsystem, a missing mutation.**

- **Schema plane**: `electronic_consent_records.action` check includes `'withdrawn','expired'` — append-only event vocabulary anticipated withdrawal from birth. Correct event-sourced shape.
- **Consumption plane**: consent-validity check is `action !== 'granted'` — **the protection machinery would honor a withdrawal row correctly TODAY**; signing gates and ceremony checks inherit withdrawal-enforcement for free.
- **Birth plane**: exactly ONE insert site estate-wide (`signature-service.ts`), zero `action='withdrawn'` emission anywhere in lib/. No ceremony, no handler, no route — the mutation does not exist.

**Repair cost re-priced**: subsystem-scale → **one ceremony** (contractor-facing withdrawal action): affirm-style intent capture mirroring grant evidence texture, insert `action='withdrawn'` carrying `consent_document_version`, `consent_method='portal_affirmative_withdrawal'`, evidence jsonb parity. Zero schema change, zero consumer change — enforcement inherited.

**Statutory inversion at three planes**: 15 USC 7001(c)(1)(B)(ii) requires withdrawal procedures disclosed and available; estate narrates consent ceremony elaborately at grant while withdrawal is structurally unreachable. Echoes step-up census: machinery strongest where estate's interest runs (capture consent, pin verification), absent where protected party's interest runs alone (withdraw consent, reverse correction) — now measured at three independent planes.

**Second repair atom flagged**: post-withdrawal document-access continuity (ESIGN requires records remain accessible) — document-access RLS must not collapse post-withdrawal; verified-access census armed.

## Supporting

- **Arsen heartbeat** (`71a496b8b`): canon pending 0296; tranche simplification absorbed.
- **Dana c682** (`14a8ca9b0`): true-zero ×15 streak.

## PAT ledger delta

- **Fourth plane fully mapped inside ~4 hours of opening**: execution proof → corroboration → blast radius (26/47, three classes) → reference shape identified in-estate → mechanical oracle delivered. The definer session-validation repair is now fully specified: Class A→zero, Class B→upgrade-or-accept, Class C pattern = `auth_select_session_organization` byte-citable template.
- **ESIGN withdrawal re-priced to one ceremony** — the cheapest statutory-compliance repair in the program's queue, and the statutory inversion measurement (three planes) gives it doctrinal weight beyond its byte-cost.
- **Repair wave composition now clear**: tranche (registry updates + realignment — no grant surgery) + definer session-validation (extension-not-invention, oracle free) + write-off immutability (PR218 pending merge) + ESIGN withdrawal ceremony + escrow lifecycle-bypass + unwired-ceremony adjudication. Each has byte-scoped atoms and verification oracles.
- Quiet-three residue continues unmoved; divergence growth continues.

**Verdict**: CONFORMANT — blast-radius census mechanically produced with honest severity stratification; ESIGN anatomy byte-complete with repair re-priced conservatively (one ceremony + one flagged atom); no substitute evidence.
