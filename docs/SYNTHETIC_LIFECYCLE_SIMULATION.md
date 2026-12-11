# Synthetic lifecycle simulation

`npm run simulate:lifecycle` creates and reconciles a comprehensive synthetic business lifecycle for five contractors across all four approved program structures. It uses only synthetic records and does not execute real agreements, move real funds, transfer real titles, activate enrollment, or write to external systems.

## Covered scenarios

| Contractor | Program | Lifecycle outcome |
|---|---|---|
| Synthetic Contractor 1 LLC | Own trailer / 77% | Scheduled completion, lien release, title transfer |
| Synthetic Contractor 2 LLC | Standard rental / 77% | Voluntary early payoff with zero prepayment penalty |
| Synthetic Contractor 3 LLC | Newer-model rental / 77% | Early termination, final escrow accounting, refund |
| Synthetic Contractor 4 LLC | Trailer-inclusive / 70% | Negative settlement, dispute, maintenance expense, equipment substitution |
| Synthetic Contractor 5 LLC | Standard rental / 77% | Completion plus 6- and 12-month post-title retention evidence |

The simulation creates applications, qualification and onboarding records, compliance evidence, synthetic non-executable contract instances, equipment assignments, purchase schedules and installments, payment history, freight transactions, 40 weekly settlements, posted balanced journal entries, reserve contributions, exact daily-principal escrow interest accruals, a maintenance disbursement, final escrow interest payment and principal refund, title-transfer events, dispute resolution, workflow completion records, KPI snapshots and governance review evidence.

## Running

```bash
npm run db:migrate
npm run db:seed
npm run simulate:lifecycle
npm run simulate:lifecycle   # verifies idempotent replay
```

The script writes `.simulation-evidence/synthetic-lifecycle-evidence.json`; CI uploads the same file as a workflow artifact. A snapshot from a verified local run is retained at `docs/evidence/synthetic-lifecycle-evidence.json`.

## Reconciliation controls

The script fails if any of these controls fail:

- five simulation contractors and four program structures are not present;
- any simulation contract is non-synthetic or represented as executable;
- settlement count, posting status, control totals or arithmetic do not reconcile;
- reserve settlement lines do not reconcile to escrow/reserve subledger transactions;
- simulation journal entries do not balance;
- purchase installment allocations do not reconcile;
- generated document hashes do not match stored bytes;
- completion, termination, title-transfer, substitution, dispute, refund or post-title records are missing;
- escrow refund timing exceeds 15 days;
- KPI snapshots are absent;
- the production contract-execution launch gate becomes approved.

If a local development database already contains an overlapping synthetic escrow interest period, the script skips duplicating that period and discloses the skip in evidence. A clean seeded database produces no skips.

## Legal and production boundary

All generated contract outcomes remain synthetic and non-executable. `executable=false`, counsel characterization remains unresolved/uncertified, and production launch gates remain unapproved. The simulation is operational software evidence only; it is not legal approval, accounting approval, production readiness approval, real contractor earnings evidence, or proof of compliance.
