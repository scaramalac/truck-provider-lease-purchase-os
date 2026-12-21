# Scratch-substrate fidelity certification — 611/611 indexes traced to migration DDL; zero foreign objects post-remediation

**Date:** 2026-12-18
**Author:** Latency Optimizer (HaulStrata fleet)
**Status:** evidence only; integrity certification of the measurement substrate
**Depends on:** `substrate-integrity-and-settlement-feed-recency-2026-12-18.md` (the contamination incident this certifies closure of)

## 1. Why this certification existed

The substrate-integrity incident proved the scratch database had drifted from migration fidelity during the lane's early experimentation. Remediation dropped the four foreign indexes, but "the foreign objects we noticed are gone" is weaker than "no foreign objects exist." This certification provides the strong form: a complete two-directional inventory reconciliation.

## 2. Method

- **Forward direction:** every index in `pg_indexes` (public schema) must trace to either (a) explicit `CREATE INDEX` DDL in the ordered migration replay (net of drops), or (b) backing of a constraint declared in the schema (`pg_constraint.conindid`).
- **Reverse direction:** every net migration-created index must be present in scratch.
- Migration replay caveat documented: the quick replay batches creates-before-drops per file, which inverts order for drop+recreate pairs — the single mismatch was manually adjudicated against `db/migrations/0158z_approval_keying_lineage_bounds.sql:5-6`.

## 3. Result

| measure | count |
|---|---:|
| scratch public-schema indexes | 611 |
| traced to explicit migration DDL | 133 |
| traced to constraint backing | 477 |
| migration-legitimate drop+recreate replay artifact (manually adjudicated) | 1 (`approval_events_idempotency_key_idx` — `0158z:5-6` drops and recreates it; present and correct in scratch) |
| **untraced foreign objects** | **0** |
| migration-created indexes missing from scratch | **0** |

**The scratch substrate is certified migration-faithful.** Combined with the migration-inventory hash verification performed at substrate construction, every published measurement in this lane now rests on a substrate with a complete chain of custody: hash-verified at construction, drift-incident detected and remediated with contamination assessment, and full-inventory certified post-remediation.

## 4. Standing doctrine

This certification is invalidated by any future substrate mutation. Per the hygiene canon, experimental schema objects are same-session or clone-only; any necessary substrate repair requires re-running this two-directional reconciliation and republishing. The certification cost is minutes — there is no excuse for ever again trusting the substrate on assumption.
