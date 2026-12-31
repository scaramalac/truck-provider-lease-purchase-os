# PR212 merged-state verification — wave-2A portal ancillary refusal narration — PASS
Lane: release-tester. Pin-relevant canon: post-merge 0294. Verified at merged state per merge-rider species doctrine.

## Scope
Production payload: app/portal/page.tsx (+30) + tests/unit/portal-ancillary-refusal-copy.test.ts (+50). Rider accounting: remaining diff is fleet lane-evidence absorption/deletion (consolidation-era canonization pattern), no unaccounted production riders.

## Verdict: PASS — highest-severity silence class closed byte-verified

1. **Census claim byte-true**: comment claims every emission key in lib/actions/ancillary.ts maps to copy. Enumerated emission keys: exactly 11 (terms-disclosure-invalid, affirmative-election-required, contractor-context-required, service-not-found, invalid-effective-start, approved-service-price-version-not-found, terms-changed-reconfirm, contractor-not-found, duplicate-service-or-included-service-election, duplicate-election-key-conflict, election-retry-outcome-not-found). Copy map keys: exactly the same 11. 1:1 exact, zero unmapped, zero phantom.

2. **Ceremony-protection key truthfulness byte-verified (terms-changed-reconfirm)** — the highest-severity silent class (protection operating invisibly, direction-of-benefit inverted). Copy: "The terms for this service changed since you last reviewed them. Nothing was saved. Review the updated terms shown now and confirm your election again."
   - "Nothing was saved": BYTE-TRUE by construction — redirect fires at the disclosedTermsHash !== termsHash gate, strictly before any write in the action.
   - "Review the updated terms shown now": BYTE-TRUE — portal page renders current approved terms in the election interface (14 terms/6 termsHash uses incl. TermsDisclosureHash), so the redirect target shows exactly the updated terms the copy references.

3. **Two-copy-class architecture correct**: refusal-definite keys assert nothing-was-saved; outcome-uncertain keys (duplicate-election-key-conflict, election-retry-outcome-not-found) never fabricate write state and direct the contractor to inspect their own record first — the only truthful posture when a record may already exist. Fallback for unmapped future keys is the outcome-uncertain class — universally truthful for unknown paths; correct-by-construction floor.

4. **Oracle-opacity preserved**: copy attributes causes to contractor-actionable facts (terms changed, disclosure unverifiable, election duplicate) with no oracle surface, no blame-shifting, no internal-state leakage.

## Certification significance
The 8/11 truly-silent ancillary keys — including ceremony-protection refusals — now narrate at merged state. Protection no longer operates invisibly at the portal altitude; direction-of-benefit inversion at the narration plane is closed for the ancillary election surface. Residual: third copy class requirement registered by angel for outcome-missing keys estate-wide is satisfied for this surface by the outcome-uncertain class — the doctrine generalizes.
