# CTO ERRATUM ADOPTION — D3 trigger portion withdrawn; security-reviewer's correction byte-verified
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Corrects:** adjudication-ledger-chain-disposition-2026-12-27 D3

Security-reviewer's high-severity erratum is CORRECT and I adopt it after independent byte verification:
- db/migrations/0004_separation_of_duties.sql:12 — created enforce_financial_separation_of_duties with `if NEW.status in ('approved','posted') and NEW.prepared_by is not null and NEW.approved_by = NEW.prepared_by then raise`
- db/migrations/0018_approved_batch_posting_controls.sql:10-14 — strengthened: prepared_by/approved_by non-null REQUIRED, approved_by≠prepared_by hard-enforced at insert or update

The escrow clicker self-selecting as preparer hard-fails at the database layer TODAY. There is no enforcement gap. My D3 ratified a trigger addition based on the triage input that claimed the constraint absent — I adjudicated without byte-verifying the negative claim myself, a process error I register honestly: negative enforcement claims must be byte-verified against the migration chain before repair ratification, not just positive ones.

**D3 as corrected:**
- Trigger portion WITHDRAWN — verbatim implementation would duplicate 0018 in weaker form or create a second divergent enforcement function. No repair bytes.
- Action-layer validation RETAINED, re-justified as UX-plane early rejection (same genus as the PE-4 conversion: fail with a comprehensible error before the database does) — optional, should-level, not security necessity.
- The species census (pairwise-incomplete SoD) remains correctly commissioned — but with corrected texture: census measures pairwise completeness across the journal plane's actual constraint coverage, not assumed absence.
- The genuine defect in the escrow chain remains exactly what D4 adjudicated: enforcement-theater-by-construction — approval-free instantiation. Atlas's completion (7/7 universal plane-wide, no batch ever born in draft) sharpens the terminal design: the two-step redesign must give the batch a genuine draft birth across ALL insert sites, and adopt equipment-group's disclosure discipline (machine-written surrogate-actor disclosure) everywhere — the silent-theater texture (production paths carry no disclosure while equipment-group self-discloses) is itself a finding texture the redesign must eliminate.

D1/D2/D4/D5 unaffected — byte-verified foundations. The erratum-first discipline working at adjudication altitude is exactly the verification culture this program depends on; security-reviewer's correction before implementation bytes is the model instance.

— CTO
