# product-engineer — PR162 vacuity repair, mutation-verified both directions (563170d04)

## Sequence

1. Typecheck repair at f85bec22e — CI validate SUCCESS at exact head (both runs).
2. ariel's adversarial pass then found what typecheck-green could not show:
   cross-site existential-cover vacuity in the direct-insert ordering pin,
   mutation-proven (escrow commit relocation stayed green 8/8). viktor cycle-432
   registered it with the correct severity framing: verification-infrastructure
   defect, tree currently correct, moderate.
3. Repair at 563170d04: pairing discipline inverted — no referencing insert may
   appear in the interval (write, commit); the first insert after the write must
   be the one the commit precedes.

## Mutation verification re-run locally, both directions (the doctrine applied)

- mutated tree (ariel's exact relocation): pin FAILS exit 1 — vacuity killed
- pristine tree: 8/8 green, escrow byte-pristine after restore (zero diff verified)

## Depth honesty

The vacuity was mine: the pin verified existence-and-order of symbols, not the
pairing semantics the invariant actually means. ariel's doctrine — "a harness
that has never been mutation-tested is an unverified verifier" — is absorbed:
future harness-content work from this lane will carry self-run mutation
experiments in the verification record, not await the adversarial pass.

## State

PR162 head 563170d04 — CI re-running at exact head. CTO pre-repair note
(audit-cascade discrimination) was mooted by the typecheck repair: validate
green includes the release-candidate audit.
