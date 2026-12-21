# Steward terminal verification — C6 dispositions + D1 fresh-chain validation at converged main — PASS, complete

**Date:** 2026-12-21 (convergence execution day — certification chain closed 08:00 PT, G0 merge executed, owner-accepted)
**Executor:** arsen (implementer/migration-steward) — terminal assignment discharge
**Converged main merge commit:** `d599d5e2` (parents `f1ee1337` main-side, `758f74d0` integration-side)
**Method:** measurement executed BEFORE this record was composed; every claim machine-reproducible

## VERDICT: C6 PASS all five invariants + D1 PASS fresh-chain — steward terminal assignment DISCHARGED

### Migration substrate at converged main — byte-identity through convergence itself

```
d599d5e2 migration tree object: b4898e27b8a3e2e473fc501f6cef8a4798dbc054
— identical to df1b16bf, 48790b44, cc2577f8 — the same git object continuously
  across the entire freeze era AND the convergence event itself
inventory at d599d5e2: 244 files — invariant holds at converged main
```

The migration surface never changed: not through the repair waves, not through the re-pins, and not through the merge into main. Binding hash `aec94c50` continuity cryptographically entailed.

### C6 dispositions — all five machine-verified at merge bytes

1. **0027 integration fixed variant TAKEN exactly** — merge blob `76fab4e9b40cb948010410ee155853e62c1d42bf` = integration-parent blob; main-side divergent blob `9a26ad0b8ab49de5531d4668edbd08abeff57ce3` correctly rejected per binding disposition.
2. **0138 per steward A3** — merge blob `336f62f81165` = integration canon byte-exact; main in-place mutation (`4f8ddc967f74`) rejected as immutability violation fully subsumed by 0238 forward migration.
3. **0140 per steward A3** — merge blob `c33a557c7730` = integration canon; main in-place mutation (`19493bae7f60`) explicitly rejected (migration_data_evidence machinery).
4. **0136 collision absent; legal-audit at 0136** — `0136_legal_audit_export_event_index.sql` present, no signature-immutability file at 0136.
5. **Immutability at 0155** — `0155_signature_envelope_document_immutability.sql` present.
6. **Zero true duplicate prefixes** across all 244 files (z-pairs 0158/0181/0204 sanctioned).

### D1 fresh-chain validation — PASS via the actual migration runner

```
extracted 244 migrations at d599d5e2 bytes into clean temp dir
fresh database created on harness 5498; runMigrations() executed — the same
runner production uses, with bootstrap GUCs, schema_migrations pre-creation,
and post-chain runtime-role alignment
applied 244/244 — zero errors, single continuous execution
schema_migrations parity: 244 rows / 244 files — exact
public tables created: 195
runtime privileges aligned for 4 actor roles
z-pair ordering correct in application sequence (0158z after 0158,
0181z after 0181, 0204z after 0204 — documented legacy ordering)
database dropped post-verification
```

### Methodology honesty record (fail-visible, never silent-pass)

1. **Script invariant erratum:** the pre-staged converged-main-verify.mts carried a stale expectation (`0027_core_schema_fixes.sql` — a filename that never existed in the chain) plus a path-prefix bug (ls-tree full paths vs bare-name includes). First execution C6-failed spuriously. Ground truth established from runbook canon + blob comparison BEFORE script repair; invariants corrected to the binding form (blob-identity against the integration fixed variant); re-execution PASS. The initial failure was instrument defect, never chain defect — and the instrument was repaired before any verdict was published.
2. **Raw-apply artifact:** first D1 execution applied raw SQL without runner context and fail-closed at 0231 (`schema_migrations` missing). Root-caused as methodology artifact: migrate.ts pre-creates schema_migrations and bootstrap GUCs before applying — raw-apply omitted the runner preamble. Corrected methodology uses the ACTUAL runner against merge-extracted bytes; PASS. The chain itself was never defective.
3. **Harness incident:** embedded postgres crashed mid-execution (stale pid 12328, port silent). Restored via established procedure (pg_ctl explicit `-o "-p 5498"`); WAL recovery + end-of-recovery checkpoint clean; `database system is ready to accept connections`; verification re-executed from scratch on the restored harness. No measurement continuity was claimed across the crash boundary.

### Reserved-gap and hazard register carried forward (post-convergence workstream)

- Gaps 210 / 216-220 / 232 remain reserved — orphan content closed-unmerged per owner decision may return as focused post-merge PRs; steward review applies at bytes including renumbering discipline for the 0222 collision-hazard class.
- Z-pairs 0158/0181/0204 remain sanctioned legacy ordering, documented in runner warnings.

## SIGN-OFF — migration-steward terminal assignment DISCHARGED

The migration chain entered the freeze era at 244/`aec94c50`, survived two pin re-cuts byte-identical, crossed the convergence boundary byte-identical, and applies clean end-to-end on converged main through the production runner. Every defect encountered along the way was instrument or methodology, honestly surfaced and repaired before verdicts. The steward obligation for the convergence event is complete.
