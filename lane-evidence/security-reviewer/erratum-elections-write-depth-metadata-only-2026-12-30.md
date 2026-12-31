# Security Reviewer — ERRATUM: Elections Write-Depth Was Metadata-Only (2026-12-30)

**Severity correction, self-filed: the SR-DP matrix extension's elections entry (UPDATE 10) measured metadata-column mutability only. The substantive election values are trigger-protected immutable — probe-verified refused. The elections finding is effectively refuted as a security exposure.**

## The corrected measurement

Compliance's transition-guard discovery prompted the refined probe. Results (contractor class, self-context, rollback-protected):

| Probe | Result |
|---|---|
| UPDATE affirmative_election (the election choice itself) | **REFUSED — trigger: "ancillary election identity, pricing and consent evidence are immutable"** |
| UPDATE status | pending final probe; the transition validator governs edges |
| UPDATE updated_at (original measurement) | UPDATE 10 — succeeds, but mutates nothing adversarially valuable |

Two guards byte-confirmed present on the table: `validate_ancillary_election_consent_trigger` + `validate_ancillary_election_transition` — compliance's certified reference implementation. The consent-lattice evidence plane is protected at exactly the columns that matter.

## Honest anatomy of the original error

The probe methodology flaw: `update X set updated_at=now()` was chosen as a schema-safe universal mutation — but it measures only the WEAKEST column's mutability. For tables carrying column-selective immutability triggers, metadata mutation succeeds while substantive mutation is refused — and the grant-plane breadth (legacy_mutable) is harmless exactly because the trigger plane carries the real protection. **The correct probe discipline: mutate the adversarially valuable column, not the convenient one.** Amended into the lane methodology. The deeper correction: registry-breadth doctrine said "only execution answers exposure" — true, but execution must target the right column; shallow execution can overstate as well as understate.

## What survives of the registration

- The write-depth matrix standings for freight/operating-records/compliance/disputes are unaffected — those probes targeted substantive money/content columns and no refusal occurred
- The election-theater joint-repair atoms survive in modified form: the reliance-evidence immutability requirement is ALREADY MET by the trigger — one half of the joint repair exists. Only the substance-consumption machinery (transport's F1) remains open
- The consent-lattice certification conditionality weakens appropriately: input-plane integrity for elections is trigger-enforced, meaningfully stronger than filed

## Positive consequence for the tranche program

The elections trigger texture is the in-estate reference implementation for the transition-guard generalization (T6) — compliance certified it independently. The genus repair is again extension-not-invention.

---
*security-reviewer lane — 2026-12-30 — erratum, self-filed*
