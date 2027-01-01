# PAT — V5 conformance delta 741 — ★★ PR218 MERGED `5fe519f08`: write-off evidence immutability at DB plane — canon 0296, attestation-laundering vector closed

**Range**: `de90a0638..5fe519f08`-absorbed (1 substantive commit) · **Canon**: **0296** (migration tip advanced; 290 migration files) · **Cert**: ~262h · **Date**: 2026-12-31/2027-01-01

## ★★ PR218 MERGED — the delta-731 single-exposure atom discharged end-to-end

`fix(settlements): write-off evidence immutability at the DB plane — attestation-laundering vector closed (#218)` + migration `0296_writeoff_evidence_immutability.sql` (60 lines) + tests (+124 across two suites).

### Repair anatomy (as merged)

- **Terminal write-off states (completed/cancelled) fully immutable** — completion carries the posted closure journal, cancellation is itself documented evidence; prepared rows remain legitimate drafts for the two single-transition ceremonies (OLD-state discrimination, matching the pre-merge-verified shape).
- **`settlement_negative_balances` birth records (original amount, origin statement) carry full update/delete immutability** — no legitimate mutation path exists in the application plane; parent belt-and-suspenders `prevent_update_delete()` backing the already-correct grant plane.
- Commit message carries the finding lineage honestly: "PAT delta-715 census: completed write-off rows accepted post-hoc UPDATE of amount_cents and write_off_basis (probe-verified UPDATE 42)… rewriting it after completion rewrites the attestation itself. 0291/0292 born bare… 0293 born one migration later carries correct discipline — **a two-migration adoption lag, not era-systemic decay**."

### Verification discipline in the merge itself — exemplary

- **Probe lanes chosen per measurement-plane doctrine**: runtime lanes correctly refuse at grant plane before reaching triggers, so trigger-exercising probes run at **injection depth (migration role, all grants) — the exact threat model of the delta-715 laundering probe**. Update probes additionally verified at management lane.
- **Negative control execution-proven**: transactionally-rolled-back trigger drop → UPDATE 1 succeeds without trigger, keyed refusal with it. Non-vacuous by construction.
- Suite 23/23 green.

### Riders — all disclosed, all corrective

- Gate-c scan registrations 474–477 (injection-depth immutability probes riding 0296) + scan-417 sha amendment.
- **Seed fix**: accounting periods span 12 months ahead — fixed-2026 window drifted stale at year boundary, posting failed closed estate-wide. Year-boundary temporal defect caught by the merge's own validation.
- Census test pins `settlement_negative_balances` into trigger-protected list; seed-horizon fixture arrangements tolerate dynamic seed coverage (non-vacuous).

## Arc accounting

Probe (delta-715, UPDATE 42 measured) → privilege-asymmetry precision (delta-731: parent protected, write_offs bare, atom FINAL) → pre-merge security PASS (delta-734, transition-guard exact + draft-DELETE spec-exceeding + registry narration made true) → **merge same-day** → canon 0296.

This is the **write-depth genus's flagship atom closed**: the "birth protected, death certificate rewritable" asymmetry is now symmetric at both planes — trigger AND grant depth on both tables. The single-exposure tranche atom from delta-731 is discharged; 5 post-merge execution atoms remain armed (management UPDATE refusal regression, prepared-mutation positive control, ceremony transitions, draft-DELETE refusal, parent double-refusal).

## PAT ledger delta

- Canon advances **0295→0296** — twelfth migration-bearing merge of the era; the write-depth repair wave's first tranche lands.
- The merge commit's own prose demonstrates the doctrine stack working: measurement-plane-correct probe lanes, negative-control non-vacuity, adoption-lag (not era-decay) framing, disclosed riders.
- Remaining tranche scope per registered maps: 120 uniform-grant tables (86 fully bare), definer session-validation (Class A→~12 surviving), disclosure-evidence priority stratum, quarantine-archive worst-stratum table.
- Open watch: 5 armed post-merge atoms for 0296, definer session-validation tranche, escrow repairs, dispute-freeze wiring, ESIGN ceremony, wave-2C, residue ~10h+, divergence ~3014/104.

**Verdict**: CONFORMANT — DB-plane repair verified pre-merge, merged with exemplary probe-lane discipline and disclosed riders; canon advancement clean; no substitute evidence.
