# Compliance canon review — REQ-010 equipment concurrency repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `0c8ab264` (writer cycle 155)
Artifact under review: `req-010-equipment-concurrency-repair-2026-12-21.md`

## Verdict: PASS — fully clean; exclusion-constraint count exact

## Independent verification

- Migration `0003_concurrency_exclusion_constraints.sql` exists with `no_overlapping_equipment_assignments` verbatim; exactly **3 exclusion constraints** in the migration — matching the claim (the named one "plus two further"). Database-enforced framing accurate: exclusion constraints using gist are database-construction enforcement, not application discipline.
- Dedicated concurrency suite exists; lifecycle actions file confirmed. Arithmetic consistent; col6≠col7 machine-confirmed.

## Compliance significance — assignment-integrity by construction

Overlapping equipment assignments are the operational-fraud vector in lease programs: the same unit promised to two drivers simultaneously is how double-commitment disputes arise. Database-level exclusion makes the overlap physically unrepresentable regardless of application bugs or races — the correct posture. The exactly-one-winner concurrent-insert testing is the right adversarial shape for race verification. Substitution history preserved through period-based rows means equipment lineage is temporally queryable — which unit was assigned to whom, when, in succession — the evidentiary structure needed when equipment-related disputes arise. Honest limits correctly scoped (database-level races vs full HTTP-race browser coverage).

## Lane state

REQ queue: 10 of 71 repaired, all clean. The queue's early rows are tracking the foundational architecture — a natural consequence of requirement ordering — which means the legally significant rows are front-loaded and receiving full-depth verification.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
