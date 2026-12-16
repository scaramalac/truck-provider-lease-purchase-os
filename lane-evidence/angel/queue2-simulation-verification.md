# [ANGEL] Queue Item 2 — Simulation Verification Evidence

Branch: `devin/phase11-ancillary-election-consent` @ `a48b6cf`
DB: `lpos_rebuild_47c9` (fresh 228-migration schema + synthetic seed, verified earlier this cycle)
Command: `node node_modules/tsx/dist/cli.mjs scripts/simulate-lifecycle.ts`
Date: 2026-12-15 (local)

## Execution result

- **PASS (exit 0)**: `synthetic lifecycle simulation passed: 40 settlements, 3 title transfers, evidence hash bc1ad6fc47f1bddb6ef753176309188ff24527194cce810023dc0edc40de2e8a`
- Evidence files written: `.simulation-evidence/synthetic-lifecycle-evidence.json`, `docs/evidence/synthetic-lifecycle-evidence.json`
- `failures: []`, `journalImbalanceCount: 0`, `settlementMismatchCount: 0`, `documentHashMismatchCount: 0`, `paymentMismatchCount: 0`, `equipmentPortfolioSnapshotReconciled: true`
- Coverage: 5 contractors across programs A/B/C/D, all five outcomes (scheduled_completion, early_payoff, early_termination, negative_dispute_substitution, post_title_retention); 40 settlements incl. 1 negative; escrow refund cycle 9 days; 1 equipment substitution; 1 resolved dispute; 2 post-title-retention events.

## FINDING A (flag per mission note — RR-061 rebase in flight): fixture persists the legacy financing-charge model

Every synthetic `purchase_schedules` row written by the run carries nonzero
`financing_charge_cents` (verified in DB, `synthetic=true`):

| program      | weekly | term | financing_charge_cents | agreed_equipment_value_cents |
|--------------|--------|------|------------------------|------------------------------|
| B_STANDARD   | 70000  | 104  | 280000                 | 7000000 |
| A_OWNER      | 65000  | 78   | 70000                  | 5000000 |
| B_STANDARD   | 70000  | 104  | 280000                 | 7000000 |
| D_INCLUSIVE  | 60000  | 78   | 280000                 | 4400000 |
| C_NEWER      | 75000  | 78   | 350000                 | 5500000 |

Source: `scripts/simulate-lifecycle.ts` `specs[]` (lines ~39-43) hardcodes
`financingChargeCents: 70000..350000`; `agreedValue = totalScheduled − financingCharge` (line ~529).

Canon check against zero-charge pure-amortization (ratified `c8a8e1e` + `24e9c45`):
- financing charge must be exactly **$0** — fixture writes $700–$3,500 per schedule. **VIOLATION.**
- return must be the itemized 25%-over-acquisition-cost markup inside cash price — fixture derives value as `weekly×term − charge` instead. **VIOLATION.**
- `purchase_option_cents = 0` — **consistent** with canon ($0 purchase option).
- Fixture also computes and stores `financing_rate_percent` via `financingRateEquivalentPercent` (line ~653) and writes `interest_cents` on `purchase_payment_events` (lines ~724, ~786) — legacy interest decomposition, not pure amortization.
- Snapshot invariant `installmentCollectionsCents === principalRecoveredCents + financingIncomeCollectedCents` (line ~476) bakes the two-component model into the oracle itself.

## FINDING B: fixture exercises security escrow the canon removed

- `escrow_accounts` rows written by the run include `account_type='security_escrow'` (4 synthetic: open/closing/closed+paid across outcomes).
- `escrow_interest_postings`: 26 postings, 81,650¢ accrued — escrow interest accrual on the removed instrument.
- Canon commit `b808518`: TP-LP-002 sec.12 "No security escrow is used"; TP-LP-010 retained only as a not-used controlled form. Sim should stop provisioning security_escrow accounts (maintenance_reserve + tire_reserve rows are canon — the $0.12/$0.018 per-mile reserves).

## FINDING C (portability, LOW): sim fails on CRLF worktrees

First run aborted at `ensureSyntheticDatatruckImportLifecycle` (scripts/simulate-lifecycle.ts:299):
`Datatruck lifecycle fixture hash does not match its governed non-public manifest`.

- `git ls-files --eol`: `scripts/fixtures/synthetic-datatruck-lifecycle.csv` is `i/lf, w/crlf` — committed blob LF, Windows worktree CRLF.
- `sha256Text(csvText)` hashes worktree bytes: worktree sha `80a03444…` ≠ manifest `e4c6ccf3…`; LF-normalized sha **matches** `e4c6ccf3…` exactly.
- Same defect class as the `schema_migrations.sha256` CRLF divergence flagged in the @47c9245 schema verification. Workaround used: LF-normalize the worktree file (run above is post-normalization). Durable fix: normalize EOL before hashing in `sha256Text` call sites, or pin `.gitattributes` eol=lf for `scripts/fixtures/`.

## Net verdict

Machinery executes end-to-end (all invariants self-consistent), but **the simulation fixture is
still on the legacy financing-charge + security-escrow model** — flagged for the RR-061 oracle
rebase. Not a canon-conformance pass until the fixture is rebased.

## UPDATE — RR-061 landed mid-queue (`bb453b1`, integration tip moved a48b6cf→adc0ee2)

- **Finding A RESOLVED at tip**: `specs[].financingChargeCents` is now `0` on all five contractors;
  `purchase_schedules` insert now carries `in_house_financing`, `financing_disclosure_status`,
  `effective_annual_rate_equivalent_bps` per the zero-charge schema; schedule creation rejects
  nonzero finance charges canonically (per `lib/lifecycle/purchase-credit.ts` + oracle test).
- **Finding B still OPEN**: `scripts/simulate-lifecycle.ts` still provisions `security_escrow`
  escrow_accounts (lines ~834-841, ~936) and accrues escrow interest — canon removed security
  escrow (`b808518`). Flag stands for the fixture cleanup.
- **Finding C (CRLF)** still open — structural, needs EOL normalization or `.gitattributes`.
- **Re-run on tip state — VERIFIED LIVE**: provisioned fresh `lpos_angel_tip` (229 migrations
  incl. `0235_purchase_credit_deferred_application`, fresh seed), ran sim →
  `synthetic lifecycle simulation passed: 40 settlements, 3 title transfers, evidence hash
  ea4bbd93ba680816085338416979c10ad8dbb26ebcd7907ff3b9f1eec920c610` (exit 0). DB check: all
  `in_house_financing=true` synthetic schedules carry `financing_charge_cents=0` and
  `purchase_option_cents=0`. One non-in-house draft carries a legacy-style 70,000¢ charge —
  consistent, since zero-charge canon binds the in-house purchase-credit machinery, not
  independent lessor financing. **Canon check passes at tip: finance charge exactly $0,
  purchase credit accrual machinery live, completion/termination/payoff/substitution/
  post-title-retention outcomes all reconciled.**
- Note for ops: the oracle correctly fail-closes on stale pre-rebase synthetic rows — any lane
  re-running the sim must use a post-0235 fresh DB (my earlier `lpos_rebuild_47c9` run errored
  on the guard, as designed).
