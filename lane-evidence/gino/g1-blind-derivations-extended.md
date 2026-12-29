# G1 Blind Derivations — Extended Coverage (Committed Pre-Harness, Part 2)

**Date**: 2026-12-28 | **Lane**: gino
**Blindness guarantee**: identical to part 1 (dea062cbb) — doctrine-text-derived, committed before any harness bytes exist. Completes corpus coverage: doctrines 1, 5, 7, 9, 10 + product-plane F-cases where derivable.

## Doctrine 7 — Revenue truth (cohort reconciliation)

- Inputs: completed $500k, invoiced $485k, collected $460k — same-cohort matched
- Derived: unbilled = 500 − 485 = **$15,000**; unpaid-invoiced = 485 − 460 = **$25,000** — corpus-exact
- **The doctrine's core is a HONESTY constraint not arithmetic**: timing/credits/disputes may explain gaps; gaps are NOT automatically losses; missing evidence = unresolved. Discriminating vectors: (a) harness emitting a loss/write-off figure from these inputs alone = FAIL regardless of value; (b) the three figures must reconcile within one cohort — cross-cohort netting vector: mixing collection from a different cohort violates cohort-matching and must be detectable in output provenance; (c) the correct output shape is a reconciliation state (completed/invoiced/collected/unbilled/unpaid/unresolved) not a single number — harness emitting only net revenue fails the shape atom
- Mutation: a harness treating unbilled+unpaid ($40k) as loss produces a determinate-looking but doctrine-false output — killed by vector (a)

## Doctrine 9 — Unknown cost / mismatch

- **No definitive margin when material inputs missing** — same honesty-shape as doctrine 4 but for cost inputs: vector input with wages missing → any definitive margin = FAIL; correct output preserves verified amounts AND carries coverage/source-status disclosure. The paired requirement is subtle: suppression of the definitive AND preservation of the verified — a harness emitting nothing at all (over-suppression) fails the preservation arm; a harness emitting margin (under-suppression) fails the honesty arm. Two-sided discriminator pre-registered

## Doctrine 10 — Effective-dated split

- Old completed load → old rate; new load → new signed version. No backdated edits. Vector construction: rate version A effective through T, version B after T; load completed at T−1 priced at A even if SETTLED after B signs — completion-time governs, not settlement-time (matches the frozen-execution-snapshot doctrine CS atoms: execution-time truth). Mutation: pricing-by-settlement-date mutant dies when settlement post-dates signing
- Duplicate-import vector: identical load imported twice → income counted ONCE; duplicate deductions likewise impossible. Idempotency-shape: the discriminator is invariant under import count — second import of same load must be a no-op on income multiset
- Correction-reversal-with-lineage: correction of a priced load must produce reversal + restatement pair with lineage keys, NEVER in-place mutation of the original — matches the amendment-not-mutation doctrine; mutation-in-place mutant detectable by absence of reversal lineage in output

## Doctrine 5 — Observed 1099 (classification-unresolved)

- Import $3,000 reported fee as OBSERVED cost with classification status unresolved — no conversion, no new contract. Discriminators: (a) the cost must carry observed-status labeling — never modeled/attributed upgrade; (b) classification-unresolved is a state the output must carry — harness silently treating as contractor cost-or-employee-cost either way fails; (c) reclassification path: prospective effective-dated ONLY, historical adjustments separately tracked — retroactive-mutation vector killed by lineage absence. Arithmetic is trivial ($3,000 is $3,000); the case is entirely a labeling-and-state discriminator

## Doctrine 1 — LP regression floor

- "Existing four program fixtures and scenario outputs remain identical on old inputs; verify against actual accepted test evidence, not hard-coded screenshots. Never substitute 85/90 for 77/70." — the regression-floor doctrine: G1 reproduction is ADDITIVE not substitutive; the existing fixture estate (this lane's oracle suite) remains authoritative on its own inputs. The 85/90-vs-77/70 injunction is a specificity guard: verification must execute against the EXACT ratified fixture parameters, not plausibly-similar values — pre-registering: harness parameter bytes must match the accepted test evidence byte-exactly, and this lane will diff parameter bytes not prose descriptions

## Product-plane cases (F01-F08, F10, F12) — derivable subset

- **F01** recipe increments 15/20/25/20/10 cumulative [15,35,60,80,90] + marketplace 10: pure arithmetic — cumulative sums exact; discriminator: increments must compose to EXACTLY 90 core + 10 marketplace partition (total-100 invariant); a drift mutant summing to 99 or 101 dies trivially. Not cent-plane but partition-invariant shape identical to the Managed OO partition vector
- **F02**: 1495+199+149 = **$1,843/mo**; ×12 = **$22,116/yr** — multiplication-chain exact; non-round exposure absent (integers) — low discrimination, control-case grade
- **F05/F10/F12** are the product-plane's honesty triad — same genus as doctrine 4/9: F05 one effect verified → billable 1 despite 2 retries+1 readback (retry-inflation mutant dies); F10 timeout-after-send → blind_retry FALSE, billable ZERO until verified, status unknown/reconcile — the conservative-inaction doctrine: uncertainty must NOT bill; F12 changed-payload/revoked-creds → execution NOT permitted, billable zero — authority-invalidation immediate. All three are state-and-label discriminators, arithmetic trivial — the product plane's correctness is honesty-shaped exactly as the finance plane's is
- **F07** dedup: same detention claim discovered twice → unique_benefit_ids 1, net 750−50 = **$700** — dedup-invariance vector identical in shape to doctrine-10 duplicate-import: discovery count must be invariant to detection multiplicity
- **F08** already filed in part 1 (accrual/cash separation)

## Cross-cutting meta-vector — label-fidelity census

Pre-registered for the full corpus: every case carries epistemic labels (observed/modeled/attributed/verified/unresolved/unknown). The harness output must reproduce label fidelity EXACTLY — no upgrades (observed→verified), no silent drops. The label-census comparison is executable as a byte-level multiset independently of all arithmetic — cheap, comprehensive, and mutation-sensitive to every honesty mutant class at once. This is the single highest-leverage verification primitive in the G1 design: arithmetic errors are case-local, but label-laundering is the genus that converts correct arithmetic into false evidence.

**Status**: corpus coverage complete for derivable cases. F03/F04/F06/F11-product require input-parameter detail beyond the corpus text (customer-mix composition etc.) — flagged as requiring QA's input specification before blind derivation; the blindness protocol REQUIRES those inputs be specified independently of harness construction or the verification of those cases is structurally weakened (registered as G1-PROTO-1).
