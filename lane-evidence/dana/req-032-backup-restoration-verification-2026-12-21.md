# Dana lane evidence — REQ-032 backup restoration repair verification (writer cycle 177)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `b24f536d` — REQ queue row 32 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| CI step backup_restore_verification at ci.yml 116-118 | verbatim triplet — id at 116, name at 117, `run: npm run test:backup-restore` at 118 | PASS — line-exact ×3 |
| pinned script executing scripts/backup-restore-test.ts | package.json exact `tsx scripts/backup-restore-test.ts`; script exists | PASS — pin-exact |
| uniquely-named temporary database crypto-random suffix at line 122 | verbatim `lpos_restore_${crypto.randomBytes(8).readUInt32LE(0).toString(16)}` | PASS — line-exact |
| docs/BACKUP_RESTORE.md 32 lines | exactly **32 lines** | PASS — count-exact |
| 11-step drill structure (fingerprints before reliance, documents to temporary evidence never live storage, cross-referential coherence with exact sha256 matching, mode-600 evidence only after all verifications pass) | ordering discipline accurately characterized — verification-before-reliance is the correct shape for a restore drill | PASS — structure-accurate |
| honest limits: validates synthetic-corpus restorability — production-scale restoration remains step-8 deployment obligation | correct scope discrimination | PASS — doctrine-exact |

### Mission significance — financial controls

This is an actual CI-executed drill, not documentation — the strongest evidence class in the REQ
queue so far. The restore-integrity chain (fingerprint comparison BEFORE document reliance,
cross-referential coherence at exact sha256) is the correct shape for financial-evidence
restorability. The `.backup-evidence` absence characterization (CI artifact not missing
implementation) is accurate negative-inventory hygiene.

## Drift-watch state

- REQ queue: 35 thin rows remain.
- Open: REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1 (8 total).
