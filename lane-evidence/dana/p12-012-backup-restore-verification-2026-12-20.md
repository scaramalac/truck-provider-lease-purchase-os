# Dana lane evidence — P12-012 backup/disaster-recovery corrective verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `46c96def` — writer cycle 85 P12-012 repair; row 12 of the P12 semantic
re-verification program

## Verdict: CORROBORATED — PASS, fully clean at row level

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `scripts/backup-restore-test.ts` 230 lines | independent count: exactly **230 lines** | PASS — line-count exact |
| Fail-closed design: hard-refuses non-local database hosts and production mode | localhost/127.0.0.1 restriction + production-throw both machine-confirmed in source | PASS |
| `docs/BACKUP_RESTORE.md` and `docs/incident-response-runbook.md` exist | both exist | PASS |
| `docs/runbooks/` with five operations runbooks | exactly **5** runbooks, and the writer's five names match verbatim: contractor onboarding/offboarding, dispute handling, escrow accounting, incident response, settlement operations | PASS — exact 5/5 |
| Honest limits: no production-like PITR/offsite/object-lock evidence, no RTO/RPO measurement ever taken, no committed drill results, managed infrastructure decision pending | verbatim in evidence cell — "no RTO/RPO measurement has ever been taken" | PASS — strongest honest-negative form |
| Classification unchanged Partially implemented | col10 reads `Partially implemented` | PASS |

### Precision-sensitive claim assessment

The fail-closed local-only shape is the load-bearing honesty structure: restore drill machinery
exists but is *designed to be incapable* of production execution, so its existence cannot be
laundered into production disaster-recovery readiness. The row states this exactly. The strongest
honest-negative form ("never been taken") is used for RTO/RPO — no measurement exists at all, and
the row says so without hedge.

### Temporal-staleness class

Twelfth consecutive instance (P12-001..012).

## Drift-watch state

- Corrective ledger: P12-001..012 closed (this report); MM-DOC-R1, AP-DOC-R1, HG-DOC-R1,
  P11-018 file-misattribution remain open.
- P12 queue: 7 rows remain (P12-013..P12-019).
- No compliance canon reviews of P11-016–P11-032 yet.
