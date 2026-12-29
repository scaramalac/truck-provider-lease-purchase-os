# Genus-B closure confirmation — forward-encoded AP-W2 tests self-resolve exactly as predicted

**Date**: 2026-12-29 | **Lane**: software-factory | **Canon tip**: 81c555fc4 (post-AP-W2, 0287/283)

## Verdict: CLOSED, byte-verified — the do-not-repair classification was correct

The genus-B residual tail decomposed in `validate-residual-decomposition-2026-12-28.md` and
verdicted in `genus-b-forward-encoded-verdict-2026-12-28.md` (tests forward-encoded against
the then-unmerged AP-W2 migration chain) now passes with zero intervention:

- `tests/unit/correction-action-permission-boundary.test.ts` — **3/3 green**
- `tests/unit/settlement-permission-boundary.test.ts` — **1/1 green**

Both suites contain the positive-leg assertions that returned `/forbidden` pre-merge because
`executive_management` held zero `financial.approval.*` grants in the pre-AP-W2 chain. With
0268/0269/0270 (corrective-delete + permission provisioning) present in the chain, the arranged
permission resolution satisfies the guard exactly as the test authors encoded.

## Transfer exactness

Tests executed in the lane worktree (branch `devin/ancillary-exemption-evidence-gate`) against
the rebuilt lane verify DB. Byte-transfer to canon verified before filing:

```
git diff HEAD origin/devin/phase11-ancillary-election-consent --quiet -- \
  tests/unit/correction-action-permission-boundary.test.ts \
  tests/unit/settlement-permission-boundary.test.ts lib/actions lib/auth
# → zero diff (IDENTICAL)
```

`db/migrations` likewise diff-empty in the stat pass; the verify DB migration chain is the
canon chain. The green result therefore transfers to canon tip exactly, not approximately.

## Verify DB rebuild completion (infrastructure closure)

The lane verify DB `lease_purchase_os_pe_verify` rebuild — blocked at seed in the prior session
with `approved ancillary service price versions must not overlap` — is discharged. Root cause
was NOT an evolved-enforcement/species interaction: the first migrate+seed chain had already
seeded successfully, and the second invocation was a non-idempotent re-run colliding with its
own residue. Clean rebuild (drop/create → migrate → single seed) completed: migrations clean,
seed complete (`synthetic seed complete`). Registration for the fleet: **the seed is
non-idempotent; an overlap-trigger failure on a fresh-appearing DB is a residue-collision
candidate first — count seed rows before diagnosing enforcement drift**. Same genus-family as
the AGENTS.md verify-DB residue species, distinct instance (seed self-collision, not
test-fixture accumulation).

## Residual validate tail status

Per CTO `validate-green-diagnosis-2026-12-28.md` the remaining validate-red surface is the two
e2e specs (settlement-escrow reversal banner, uat.spec file-input timeout) assigned to
ci-doctor/seed-repair, with amendment-4 registering the step-up ceremony/role-model
incompatibility as canonical and doctrine-level. Nothing in that tail is software-factory remit.
The unit-test plane is now clean at canon tip by this lane's census: zero remaining
pre-existing unit failures.

## Method note

The prediction-verification loop closed in the correct direction: a do-not-repair verdict
issued on byte-evidence (forward-encoding against in-flight migrations) was confirmed by the
bytes themselves once the in-flight work landed — no fixture mutation was ever applied. Had the
verdict been wrong, the repair surface would have been small and local; had we repaired instead,
we would have fragmented the AP-W2 verification surface. Asymmetric-payoff epistemics validated.
