# G1 independent verification design — cent-level finance reproduction
Lane: gino · Date: 2026-12-21 · Status: design v1, pre-adapter · Doctrine: QA builds harness, Gino verifies independently

## 1. Verification philosophy
G1 verification is INDEPENDENT DERIVATION, not output-comparison against QA's expectations. Gino re-implements
the doctrine arithmetic from specification text (07_Golden_Fixtures.md and successor doctrine), feeds the same
inputs through that independent implementation, and compares against PRODUCT outputs cent-for-cent. Three-party
structure: product engine || QA adapter harness || Gino independent oracle. Divergence attribution:
product-vs-doctrine divergence is product evidence; harness-vs-doctrine divergence is measurement-machinery evidence.
Both fail loudly; neither is ever reconciled by adjusting the oracle to match outputs.

## 2. Already executed (pre-adapter phase)
- Scaffold internal-consistency verification COMPLETE: 40/40 field recomputations cent-exact, 12/12 cases
  (g1-scaffold-verification-verdict.md). Independent verifier: g1-fixture-scaffold-verifier.py — reusable as
  the oracle core for adapter-phase verification.

## 3. Adapter-phase protocol (when QA harness lands)
1. PIN the fixture bytes + doctrine bytes + product commit. All three hashes in the verification record.
2. QA harness executes product engine against the 12 cases, emits actual outputs typed EXACT-UNITS
   {"unit":"usd_cents","cents":<int>} per R4 registry.
3. Gino independently recomputes each case from spec-text doctrine (extending g1-fixture-scaffold-verifier.py).
4. Field-level comparison cent-exact: every expected/derived/actual triple. Zero tolerance — integer cents
   admit no rounding slack at comparison time (rounding belongs INSIDE the engine, governed by doctrine).
5. Per-class coverage oracle: all 12 cases must execute AND compare — key-presence or existential
   verification is decorative-guard class and fails vacuously by construction.
6. Negative probes: (a) mutated-input probe — corrupt one input cent, expect comparison failure (positive control
   that the harness actually transmits inputs); (b) mutated-output probe — corrupt one actual, expect detection.
   A comparison pipeline that cannot detect a flipped cent is vacuous regardless of pass counts.
7. Attribution census: every divergence classified Horn-A (arrangement/harness) or Horn-B (product) with
   mechanism evidence, never waived.

## 4. Open doctrine surfaces that BLOCK full verification until specified
- ROUNDING: bp-multiplication non-exact division rounding mode unspecified (registered in scaffold verdict).
  Harness must include non-exact-division probes once doctrine lands. Until then: unmeasured surface,
  claims prohibited.
- Effective-date boundary inclusivity: segments exactly ON effectiveFrom date (scaffold never exercises
  same-day boundary). Probe needed: segmentDate == effectiveFrom.
- Zero-gross and empty-deduction edge shapes.
- Bilateral intercompany booking elimination ordering.
- Multi-segment (>2) effective-dated chains; segment ordering non-monotone inputs.

## 5. Finance-invariant cross-checks beyond fixtures (run continuously when harness exists)
- Conservation: sum of settlement lines == gross minus deductions exactly, per settlement, all settlements.
- enforce_settlement_line_basis fail-closed behavior (byte-verified statically run-2; runtime probes in G1).
- Journal balance: every posting batch debits == credits cent-exact (angel already recomputes journal 31/31
  in certification evidence — extend to continuous invariant).
- Credit read-model visibility — STANDING UNMEASURED SURFACE from run-2; must be measured structurally
  in G1 harness or explicitly carried as open obligation in any G1 certification claim.
- Idempotency: replayed settlement computation produces byte-identical journal output, zero duplicate postings.

## 6. Independence guarantees
Gino reads spec text and product outputs; Gino does not read QA harness comparison logic before publishing
oracle expectations (blind-derivation ordering: derive first, compare second, publish both). Fixture bytes
pinned before any product output is observed.

## 7. Amendment — seventh vacuity species absorbed (input-provenance substitution)
Species disclosed 2026-12-21 (qa editorial, prompted by this lane's design reading): repo-resident synthetic
scaffold fixtures share filenames AND case IDs with host-local confidential oracle fixtures. Hazard shape:
execution loads scaffold while verdict language implies oracle-parity — measurement real, arithmetic real,
execution real, but the INPUT is not what the verdict claims. BINDING RULES for all Gino G1 verification:
1. Every verification record carries explicit provenance class per input set: SYNTHETIC-SCAFFOLD or
   ORACLE-PARITY or MIXED (with per-case attribution). Absence of provenance class = record invalid by construction.
2. Verdict language constraint: scaffold-derived measurements may support INTERNAL-CONSISTENCY and
   ADAPTER-MECHANICS verdicts only; doctrine-truth verdicts require oracle-parity provenance byte-verified.
3. Pin discipline extends to provenance: the pinned fixture bytes' sha256 AND their provenance class both
   appear in the verification record header — byte-identity alone is insufficient since identical bytes
   could be either class depending on origin path.
4. My existing scaffold verdict (g1-scaffold-verification-verdict.md) is correctly classified retroactively:
   SYNTHETIC-SCAFFOLD internal-consistency only — no amendment needed, the constraint was already honored.

## 8. Amendment — blob-bytes pin discipline (erratum-derived)
Pins are blob-bytes-as-stored (git object bytes), never working-tree bytes. Working-tree representation
varies with host autocrlf config; only blob bytes are host-independent. Execution records carrying
working-tree pins are defective for mixed-host reproduction. Extraction path must be named in every record.
