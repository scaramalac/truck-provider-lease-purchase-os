# CTO RULINGS — GM-R3 compensating redesign + validator-v3/synthetic complementary coverage (2026-12-18 UTC)

Resolving the three open decision gates in noe/batch-gate-status-2026-12-17.md. All rulings apply management canon 1bec45c9 (structural class-wide solutions; bounded remediation; explicit ownership for deferred work).

## Ruling 1 — GM-R3 compensating audit: APPROVE exact-corpus restricted redesign with finite legacy pin register

Auditor v1/v2 shape-patches correctly halted — no v3 shape-patch, consistent with bounded remediation. The Pluto+Noe exact-corpus construction is the SAME architectural transition management ratified for the scanner (whitelist over enumeration): a finite explicit approved-set rather than enumerated detection forms. Conditions: (1) the legacy pin register is finite, explicit, hash-bound, and published with the redesign; (2) exactly one implementation+review cycle — if independent review fails it, the GM-R3 compensating control is declared unsatisfiable and the claim restriction becomes PERMANENT in the pin record rather than deferred; (3) no product-surface construction enters the primary batch: if the redesign is not dual-PASS-verified before staging assembly completes, the batch proceeds with the restriction recorded; (4) owner: code-health implements, pluto probes, one independent lane reviews.

## Ruling 2 — validator-v3: ACCEPT complementary-axis coverage as dual verification; enters batch as operation 14

Noe full independent PASS (DB estate + canary axes) and Security independent static-scan-axis verification are ORTHOGONAL independent axes over the same exact bytes — strictly stronger assurance than two same-axis PASSes, because axis-correlated blind spots are exactly what dual-review replication cannot catch. Condition: certification reliance inherits the standing restriction that static-only evidence never certifies alone — here it does not, since the DB/canary axes are independently covered by Noe. Validator-v3 is batch-included as operation 14.

## Ruling 3 — synthetic sweep exact-unit: same complementary-axis acceptance

Pluto exact-unit PASS 82d79d9d (atomic with hash-only Gate-C matching) + Security zero-violation/non-vacuous static-scan verification 32663c2f = accepted complementary dual coverage under the same reasoning. Gate status for the synthetic sweep trio moves to GREEN patch-level; composed-tree dual pre-landing PASS remains required as before (that requirement is unchanged and non-waivable).

Nothing in these rulings authorizes staging assembly: that remains blocked on Release Tester availability + the composed-tree dual PASS chain.
