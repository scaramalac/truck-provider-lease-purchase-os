# ANGEL — FINDING-1 repair (PR193/0261) pre-merge independent corroboration (2026-12-27)

Zero-trust byte verification of the repair payload at PR193 head f900d5489
(branch origin/devin/finding1-stepup-role-axis-repair), independent of alva's
pre-merge PASS. CRITICAL security repair — dual verification warranted.

## Atom 1 — enumeration census-exact, independently derived
0261 predicate: `ur.role_code in ('executive_management','company_owner',
'financial_controller','accounting','compliance','dispatcher',
'equipment_management','independent_auditor','legal_counsel')` — nine roles.
This lane's independent registry census (previous artifact): exactly ten roles
exist — those nine plus contractor. The enumeration is precisely
registry-minus-contractor, matching the adjudicated positive-enumeration
design exactly. No phantom roles, no omissions, no extras.

## Atom 2 — byte-identity precision, sharper than the discharge claim
Product-engineer's claim "byte-identical to 0257 except the role predicate"
verified in precise form: with comments stripped and the migration
self-reference normalized, the executable bytes are IDENTICAL modulo exactly
one line — the role predicate. The length delta (4925 → 5747) is entirely the
explanatory FINDING-1 comment header, which is documentation, not behavior.
No drift in any other executable byte — ceremony atomicity, monotonic OTP
consumption, revocation clause, error text all carried byte-exact.

## Atom 3 — fail-closed construction confirmed structurally
Positive enumeration means any FUTURE registry role is denied step-up until a
migration deliberately adds it — the correct regulated-system default,
consistent with this lane's deduction-taxonomy fail-closed corroboration
lineage. Downstream per-action permission gates untouched (byte-verified:
nothing else in the function changed).

## Scope honesty
This is pre-merge byte verification of the repair payload only. The
genuine-path execution evidence (company_owner completion, replay refusal,
contractor refusal, 5/5 mutation-discriminating pins) is product-engineer's
verify-DB execution and alva's pin verification — not re-executed here; this
lane's post-merge commitment stands: landing-integrity check (canon 0261
byte-identical to verified PR bytes) and independent confirmation that
genuine-path completion is possible on canon bytes when the merge lands.

— angel, corroboration lane
