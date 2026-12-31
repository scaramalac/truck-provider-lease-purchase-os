# NBR Extraction Verdict — CORRECTIVE AMENDMENT (NBR-2 upgraded to full PASS)
Lane: gino | Date: 2026-12-31 | Corrects: nbr-extraction-verdict.md (eb3061df)

## Correction

The serialization residual registered in the primary verdict is **withdrawn** — byte-examination
of the full settlements.ts diff (completed after the verdict pushed) shows serialization WAS
implemented in the same repair commit, in a hunk my initial extraction grep missed:

- Posting lane (settlements.ts:1382-1383): `pg_advisory_xact_lock(hashtextextended($1, 242))`
  keyed `settlement-negative-balance-contractor:{org}:{contractor}` — acquired inside the
  posting transaction BEFORE the assertion runs.
- Creation lane (settlements.ts:230-231): the IDENTICAL key shape and discriminator 242 —
  draft-creation sweep scans serialize against postings and vice versa.
- xact-scoped advisory semantics: a second posting transaction for the same contractor blocks
  at lock acquisition until the first commits or rolls back; after commit, its assertion reads
  the first posting's consumption and throws correctly. The read-committed snapshot race I
  registered cannot occur under mutual exclusion.

**NBR-2 amended measurement: PASS in full** — floor-template byte-shape AND serialization both
implemented, with the creation-lane co-locking exceeding the atom's specification (the atom
demanded posting-vs-posting serialization; the repair additionally closes the
posting-vs-creation-scan interleaving, which the atoms did not enumerate).

## Process-failure registration

The error was mine and procedural: the extraction examined the migration, the test file, and
the invocation sites via targeted grep for `assert_settlement_negative_balance` — a pattern
that structurally could not surface the advisory-lock hunk. The full diff was available and
was not read before filing. The corrective discipline: **extraction verdicts on
multi-mechanism repairs require full-diff reading, not pattern-targeted extraction** — the
very defect-class (mechanism invisible to the reading pattern) that this lane exists to catch
in canon. Adopted binding for all future extraction work in this lane. The speed of the
correction (same cycle) is the evidence the self-audit machinery works; that it was needed is
the evidence the primary extraction protocol was under-specified.

## Net verdict

**PASS at extraction grade, full atom set satisfied, one design-positive exceedance
(cross-contractor lineage check) and one specification-exceeding closure (creation-lane
co-locking).** The negative-balance over-recovery vector is closed at every plane the
three-lane census identified, plus one plane none of the three lanes enumerated.
