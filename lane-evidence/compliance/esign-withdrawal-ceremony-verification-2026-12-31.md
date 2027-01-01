# ESIGN Withdrawal Ceremony — Landing Verification (artifact 162)

**Date:** 2026-12-31 · **Subject:** migration 0297_esign_withdrawal_ceremony.sql (wave-2B)
**Verdict:** POSITIVE REPAIR — withdrawal right now operative with correct protection anatomy

## Byte-verified atoms

1. **Evidence-bearing ceremony.** The withdrawal insert (0297:115-121) carries `typed_name_plus_withdrawal_affirmation` as method, evidence payload, and `false` consent-given flag — the same evidentiary discipline as affirmative consent. Withdrawal is not a bare flag-flip; it is a witnessed act.
2. **Audit emission.** `electronic_consent_withdrawn` event written to legal_workflow_events (0297:123-124) — the act enters the immutable audit plane at birth.
3. **Latest-record revocation semantics.** The schema vocabulary and every consumer were withdrawal-aware since foundation; a newer `withdrawn` row revokes signing eligibility estate-wide with no consumer change (0297 header anatomy, confirmed by consumer census).
4. **Consumer coverage includes the protected-party surface.** `withdrawn` is consumed in app/portal/agreements/page.tsx — the contractor-facing surface reflects withdrawal state — plus lifecycle, legal-workflow, disputes, and kpi planes (6 consumer files byte-enumerated).
5. **Definer-policy registration.** runtime_security_definer_function_policy row inserted (0297:135) — ceremony runs under the wave-2B session-binding regime, closing the confused-deputy texture at the consent plane.

## Compliance significance

ESIGN (15 U.S.C. §7001(c)(1)(C)) requires that consent withdrawal be available and effective. Pre-repair, the vocabulary existed but no ceremony path created the withdrawn record — a decorative-vocabulary instance of the election-theater genus (protection text without protection mechanism). Post-repair the right is operative end-to-end: invocable, evidenced, audited, estate-wide effective, and visible to the protected party.

One standing observation (not a violation): re-consent after withdrawal is not byte-examined here — if the estate permits re-signing after withdrawal, that is legally permissible re-consent; if it permanently bars, that is over-protection. Neither texture is a compliance defect. Registered for completeness only.
