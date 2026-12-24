# Phase 13 restore drill and financial reconciliation binding (WS7)

Status: operational design. Nothing is provisioned. Implements the owner-approved recovery targets: DB RPO 5 minutes, app RTO 4h, DB restore RTO 4h, regional DR 24h, monthly restore drills.

## Monthly restore drill procedure

Prerequisite: staging environment or an isolated scratch database — never drill against production serving data. All data is synthetic until production approval.

1. **Select restore point**: pick a timestamp within the PITR window (35 days per aws-data module). Record the exact timestamp as drill evidence.
2. **Restore to isolated instance**: provider-native PITR restore to a NEW instance/instance-class-equal scratch database. Never restore in place over a serving database.
3. **Time the restore**: measure wall-clock from restore initiation to database-available. This is the RTO evidence — must be under 4h. At pilot scale (db.t4g.micro, small data) expect well under 1h; if it approaches 4h, that is a finding.
4. **Migration-forward reconciliation** (R-R7-1 repair — mandatory, not optional): a PITR restore returns the database as of the restore point — its migration version is whatever was applied at that timestamp, which in general LAGS current canon head. Without this step the drill is incoherent: schema verification against current head is impossible for any restore point preceding the latest migration, and the application smoke runs current-head code against a lagging schema — a false failure signal misreadable as a backup-integrity problem. Therefore: run the migration lane against the restored instance to bring it forward to canon head — the exact one-off ECS task path of bootstrap step 5, targeted at the scratch instance. This also exercises the migration lane against real restored data — a second verification dividend. Only after forward-migration does schema verification carry meaning.
5. **Schema verification**: apply the migration-chain checksum comparison — post-forward-migration, the restored schema must match canon migration head EXACTLY (the comparison is now meaningful: both sides are the same head). Verify migration metadata, and count public tables against a value **recomputed at drill time** from the migration chain — never against a constant. (Witness value at writing: 195 public tables; constants drift as migrations land, so the constant is evidence of the procedure's starting point only, never the pass criterion.)
6. **Financial reconciliation binding** (the core financial-integrity control): run the double-entry ledger integrity checks against the restored data:
   - every ledger transaction balances (debits = credits)
   - escrow principal + interest balances reconcile per account
   - control totals match import batch records
   - audit hash chain verifies continuous (no discontinuity)
   Any mismatch means the backup is not restoration-worthy evidence — a finding, not a pass.
7. **Application smoke**: point a scratch application instance at the restored database, verify boot + `/api/health` + synthetic login. (Mirrors scripts/phase13-container-smoke.sh choreography: system credential absent from serving process, migration lane distinct.)
8. **Teardown**: destroy the scratch instance. Record the cost of the drill (should be cents).
9. **Evidence record**: date, executor, restore point, measured RTO, reconciliation results, findings. Private evidence location, never git.

## RPO verification (continuous, not just drills)

PITR RPO 5min is a configuration property (backup retention + transaction log archiving), verified monthly by checking the latest restorable time is within 5 minutes of the drill time. A gap larger than 5 minutes is a provider-side failure — escalate same-day.

## Scope boundary (stated, not silent)

This drill is database-only. Document-object restoration (the S3 object layer holding legal-evidence documents) is a **separate drill** with its own forced-RLS and object-lock interaction, to be designed when the WS5 storage adapter lands. A database restore without the documents layer is half the evidence story for a legal-evidence product — financial reconciliation can pass while legal artifacts are unverifiable. The monthly cadence is not complete until both drills exist and run.

## Fail-closed rules

- A drill that skips financial reconciliation is not a restore drill — it is a file-copy exercise. The reconciliation binding is the point.
- No restore drill is evidence of production readiness until production exists. Until then, drills certify procedure correctness only.
- Destructive-restore confirmation remains typed-deliberately per event (`CONFIRM_RESTORE` is never preconfigured).
