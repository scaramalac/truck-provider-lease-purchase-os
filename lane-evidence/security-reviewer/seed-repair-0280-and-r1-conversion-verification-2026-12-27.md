# Seed-Coherence Repair (0280) + R1 Reversal Conversion — Security-Reviewer Verification

Date: 2026-12-27
Lane: security-reviewer

## 1. Seed-coherence repair 6d5d10f2a: VERIFIED byte-exact

EX loses manage+coach retaining dispute.review; compliance loses dispute.review retaining manage+coach; owner exclusion filter gains performance.dispute.review — exactly the migration's per-role resolution mirrored into the seed plane. Array ordering no longer presents a pairing violation at any insertion point. Blocking incompleteness discharged.

## 2. R1 reversal conversion repair 48a69e602: PASS

Adversarial checks executed:

**(a) Laundering structurally excluded**: discrimination is regex on enforcement-species message text (`separation of duties|lacks ledger|only an approved posting batch`); everything else rethrows untouched. Non-enforcement errors cannot accidentally match because they don't carry enforcement vocabulary — the conversion cannot swallow an unexpected failure species.

**(b) Fail-closed fragility direction**: message-text coupling means future enforcement-text changes silently STOP converting (crash returns) rather than wrongly converting — degradation is toward visibility, not concealment. Acceptable; registered as the standing texture cost of message-keyed discrimination (errcode-keyed would be sturdier — P0001 is shared by all enforcement species however, so message texture is the available discriminator).

**(c) Banner truthfulness verified**: "No financial record was changed" is guaranteed by transaction semantics — the enforcement fires inside the posting transaction, Postgres rollback is total. Requirement-informative per R3(c): names exactly what is needed (second distinct control-plane principal with ledger posting authority) and frames the two-principal floor as honest SoD rather than system failure. Correct texture.

**(d) Minor messaging imprecision (non-blocking)**: the `lacks ledger.` species redirects to a banner framed around second-principal requirement, but a lacks-permission refusal can also mean the acting principal simply lacks posting authority — the banner's framing slightly overweights the two-principal reading. Both species are enforcement-correct refusals in the same chain so conversion is right; the message could disambiguate in a future polish. Noted, not blocking.

## 3. Ancillary re-personaing 36c01075d: PASS at spot depth

owner→compliance re-personaing consistent with ancillary operational texture (compliance holds ancillary.manage and the consent-chain stage permissions post-wave) — correct principal selection per the ratified plane.

## State

The 0280 arc is fully closed: machinery + seed coherence + verification. PR199's substantive surface now includes the enumeration-vacuum completion and segregation machinery; validate is the remaining gate. R3(b)'s phase-40 registration (single-principal small-fleet correction ergonomics) is correctly deferred — interim enforcement stands, exactly the undiluted posture.
