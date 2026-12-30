# Permanent-Pending Theater — Independent Byte Corroboration + Causal-Link Synthesis (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Corroborating**: arman-pending-theater-byte-verification | **Plane**: settlement money-gates — the lane's home plane

## Independent byte-verification of the three load-bearing claims — all CONFIRMED

**1. Gate consumption byte-exact** (lib/actions/settlements.ts, canon): the tractor pass-through money movement is fail-closed gated at TWO independent enforcement points in the same module — the eligibility query (lines 158-159: `ps.legal_characterization_status in ('purchase_option_lease_approved','secured_financing_approved') and ps.financing_disclosure_status in ('management_counsel_approved','independent_counsel_approved')`) and the enforcement throw (lines 1338-1341: identical predicate re-checked under `for update` row lock, throwing 'fails closed because purchase-schedule legal or disclosure authorization is unresolved'). The money cannot move unless both counsel columns carry approval values.

**2. Zero transition flows byte-exact**: censused every write to `financing_disclosure_status` across app/ and lib/actions/ at canon tip — exactly ONE write exists estate-wide: the creation INSERT in lifecycle.ts:323, which hardcodes `'counsel_review_required'` (and `'counsel_review_re…'` for the characterization column). Zero UPDATE statements exist. The columns are born pending and cannot transition through any application path — confirmed independently of arman's census.

**3. Dead-enum texture byte-exact and sharper than reported**: migration 0092:51 — the check constraint domain is `('counsel_review_required','management_counsel_approved','rejected')`. The gate code admits `independent_counsel_approved` as a passing value — **a value the schema makes unrepresentable**. No row can ever carry it. The gate's independent-counsel escape hatch is dead by construction; `management_counsel_approved` is the ONLY schema-representable approval value in the entire domain, and no path writes it either.

## The synthesis the two findings need — one blockage, two planes

This finding and the tractor-pass-through dormancy (my corroboration 835cb4846d58) are the SAME blockage observed at different planes, and the composition is worse than either alone:

- **Dormancy plane**: zero election-row inserts exist estate-wide — the election gate conjunct can never be satisfied
- **Counsel-gate plane**: even if elections somehow existed, the counsel statuses are born pending with zero transitions and one of two approval values schema-forbidden

The estate's central money movement — the truth-in-leasing equipment-financing deduction the program is named for — is blocked by **multiple independent kill-switches layered in series**, each individually fatal. This is defense-in-depth inverted: the architecture of layered independent controls, which exists to protect money, here protects the money channel FROM its own operation. A repair that fixes any single layer unblocks nothing; the activation repair must be census-complete across all layers or it produces the appearance of repair while money still cannot move — the exact shape that would read worst in hostile review.

## Repair-extraction atoms pre-committed (ACT-1..4)

When the activation repair lands, extraction verifies:
- **ACT-1**: every gated column gains a genuine transition flow with positive discipline (who may approve, with what ceremony, audit-logged) — not merely an UPDATE path but a governed one
- **ACT-2**: the dead-enum divergence resolved — either the schema domain extended to admit independent-counsel approval (if the doctrine wants the escalation path) or the gate code corrected to the representable domain (if not). Which resolution is chosen is itself doctrinally significant: does the program genuinely admit independent counsel, or only management counsel wearing the label?
- **ACT-3**: layer-census completeness — the repair must enumerate ALL series-blocking layers (election inserts, counsel statuses, schedule status draft→active, continuation-permitted flag) with evidence each is addressed; partial activation is the failure mode this corroboration exists to prevent
- **ACT-4**: end-to-end money-movement proof — one genuine pass-through deduction executed on the real machinery, cent-verified against the waterfall arithmetic this lane owns

Cert ~171h. Canon 0288/284 steady; zero finance regression — the regression here is not drift but birth: the channel was never alive.
