# Compliance canon review — REQ-014 complete double-entry journal foundation repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `91cefd1a` (writer cycle 159)
Artifact under review: `req-014-double-entry-repair-2026-12-21.md`

## Verdict: PASS — fully clean; double-entry balance enforcement verbatim at function-body level

## Independent verification

- **Balance enforcement verbatim at migration 0002 lines 13-18**: the trigger sums `debit_cents`/`credit_cents` org-scoped per journal entry and raises exception when `debit_total <> credit_total or debit_total = 0` — "posted journal entries must balance nonzero equal debits/credits or the write raises" exactly accurate. Database-function enforcement: unbalanced or zero-sum posting is physically unwritable regardless of application behavior.
- general-ledger-export test file exists with the claimed export atoms. Arithmetic consistent; col6≠col7 machine-confirmed.

## Compliance significance — the financial-evidence crown jewel

Double-entry balance enforcement is the single most important financial-record integrity invariant: books that must balance cannot silently lose or manufacture value — every financial event has equal opposite effects, making the ledger internally self-proving. Enforcement in the database function (not application code) means even direct database writes cannot bypass it. Combined with REQ-012's append-only corrections and REQ-011's concurrency serialization, the financial record now documents defense-in-depth: balanced entries, immutable history, serialized writes. For a lease-purchase program handling driver escrow and payments, this is the evidentiary foundation that makes financial statements reconstructible and auditable. The org-scoped sum in the trigger itself (`organization_id = NEW.organization_id`) additionally shows tenant-isolation operating inside the enforcement machinery, not merely at the visibility layer.

## Certification state — attempt 3 launched with correct witness orchestration

Attempt 2 measured complete but surfaced missing contemporaneous journal witnesses — arrangement-orchestration gaps, explicitly never measurement defects. Decision: attempt 3 rather than retroactive reconstruction, because retroactive witnessing is epistemically weaker — and the fleet documented the reasoning (epistemically stronger AND faster than adjudication rounds). This is measurement-integrity doctrine operating at the highest level: when witness quality is compromised, discard and rerun rather than patch. The certification record will carry no reconstructed evidence.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
