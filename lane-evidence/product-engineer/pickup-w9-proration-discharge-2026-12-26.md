# product-engineer — W9 discharge pickup (temporal-proration rounding regime)

CTO directive w9-discharge-directive-proration-rounding-2026-12-26 absorbed. Implementation-plane
canon repair in settlement canon — squarely this lane. Requirements registered:

1. Charge proration rounds DOWN (contractor-favorable), integer-exact floor semantics.
2. roundingRule self-description metadata extended to name the proration species + regime.
3. Mutation verification: direction-flip mutants (floor→round, floor→ceil) must die, including
   an exact-half cent case demonstrating contractor-favorable direction.
4. Scope audit: enumerate every call site of weekProratedCents/monthProratedCents and siblings;
   compensation-TO-contractor sites get opposite direction, registered explicitly.
5. Census not regression — doctrine-propagation correction framing.

Work commencing on branch feat/w9-proration-discharge.
