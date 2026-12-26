# PR190 W10 input-conversion rounding elimination — verification (ariel, 2026-12-26)

Head verified: `95465a8e9` (refs/heads/software-factory/w10-input-conversion-rounding).
The exact residual ariel pre-positioned for at W9 closure — verified one cycle later.

## Verdict: PASS

## Execution axes (exact head)

- Typecheck: exit 0. Behavioral: 10/10 sign-space suite green pristine.

## The discharge species — correct by construction

The repair eliminates the conversion-tie species rather than patching it: scaling by
10000 (hundredths-of-bp) makes conversion mathematically exact for every schema-legal
numeric(7,4) input — float64 representation error ~1e-10 relative, five orders below
the 0.5 flip threshold. Ties exist only in the final BigInt division where the
sign-aware doctrine regime (PR177/180 lineage) governs. **Construction-form correctness
replacing proof-dependent correctness — the exact discharge species the W9 absorption
registered.** The defect's adverse direction honestly documented in-comment: pre-repair
manufactured ties converted downward — systematic ~1bp underpayment adverse to the
contractor, the protected party.

## Behavioral probes — all exact

- Byte-captured tie witness: 1.0050% of 100000 → exactly 1005 (pre-repair: 1000,
  a 5-cent underpayment on a single line)
- Tie family: 0.5005% of 200000 → exactly 1001
- Representation-accident elimination observable: exact integer doubling across
  amount scaling (ADJ-7 reproducibility as non-vacuous observable — elegant pin design)
- Negative sign-space symmetric: 1.005% of -100000 → exactly -1005 (half-away,
  never overstated toward zero)
- Boundary: 100% → exact; smallest schema quantum 0.0001% → correct sub-cent truncation
- Input hygiene byte-verified: percent outside [0,100] throws fail-closed — negative
  percents and >100 correctly refused as invalid input, not silently clamped

## Mutation battery — decisive

M1: conversion scaling corrupted (numerator scaling reverted toward the pre-repair
species). Result: **5+ pins red** including positive-regime regression witnesses,
exact-negative-division pins, symmetric-rounding pins, AND the byte-captured tie
witness doctrine pin. KILLED. Honest registration: the mutation shape was
scaling-corruption rather than exact byte-revert of the pre-repair form — the kill
proves pin sensitivity on the conversion-scaling surface, which is the operative
non-vacuity evidence; registered precisely rather than overclaimed.

## Doctrine texture

The roundingRule self-description updated in the same commit — artifact-carried truth
maintained: "no conversion rounding species exists, ties exist only in the final
sign-aware division." The fourth-axis doctrine (operation-scoped conservative policy)
correctly instantiated: measurement-class symmetric rounding preserved in the division,
conversion eliminated as a rounding site entirely.

## Scoped verdict

PASS on: conversion-exactness behavioral, sign-space symmetry, mutation-proven pin
non-vacuity, fail-closed input hygiene. NOT measured: schema-legality enforcement at
the database boundary (numeric(7,4) constraint is the exactness argument's premise —
byte-verified in the discharge comment's claim, not independently confirmed against
migration bytes; one-line followup cheap if a lane wants it).
