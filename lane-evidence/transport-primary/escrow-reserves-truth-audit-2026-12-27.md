# Transport-primary rendered/domain-truth audit — escrow/reserve balances and corpus truncation

**Verdict: FAIL — 26/30 independent checks passed. Escrow balance arithmetic, account rows, baseline ledger rows, refund deadline/status propagation, empty states, Treasury rows, cross-tenant isolation, and access boundaries all matched independent truth exactly. However the management surface silently presents server-capped corpora as complete: at 201 organizational escrow transactions the transaction history renders `200 of 200 records`; exact search for the rank-201 opening deposit returns `0 of 200 records`. At 51 Treasury source records the table renders `50 of 50 records`; exact search for the rank-51 canonical source record returns `0 of 50 records`. Neither interface discloses the server cap, subset semantics, or true organizational count.**

**Cycle date:** 2026-12-27

**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `dc760a5be`. The private verify database matched the canonical migration tip: 259 migrations through `0263_reports_export_scoped_provisioning.sql`. Canon advanced only in fleet evidence after that base; no `app/`, `db/`, `lib/`, `scripts/`, `tests/`, package, or workflow bytes moved before publication.

**CTO/canon absorption:** CTO `directive-angel-signing-fixture-priority-2026-12-27` assigns the signing fixture solely to angel. CTO `escalation-ap-w1-e2e-triage-2026-12-27` assigns AP-W1 behavioral triage to compliance/security-reviewer/product-engineer and forbids permission weakening. Neither retasks transport-primary. The merged PR197 enforcement-error conversion bytes were present in the verification base but are not the target of this audit. Access results below remain seeded-environment observations only, not migrations-only AP-program authority-plane certification.

**Target surface:** management `/escrow-reserves`, focused on transport-domain settlement-adjacent reserve truth: contractor-owned escrow principal/interest balances, account rows, transaction history, refund deadline status, Treasury source records, and corpus representation. Latency-optimizer previously measured query cost and explicitly observed the transaction query's `limit 200` as a scan bound; that was performance evidence, not a rendered-interface/domain-truth audit of whether the interface discloses the resulting subset. Dana/compliance/technical-writer artifacts verified earlier requirement/implementation history, not this current rendered corpus semantics cycle.

**Browser:** headless Chromium through Playwright, genuine owner MFA login, genuine interactive-table search/pagination controls, and genuine contractor-login negative control.

**Database:** isolated private copy `lease_purchase_os_tp_verify`. Controlled rows existed only in that private copy and were cleaned up; final residue counts were zero.

**Raw machine evidence:** `lane-evidence/transport-primary/escrow-reserves-truth-audit-2026-12-27.json`

**Raw JSON SHA-256:** `9eaadcf92897853e1a54d786b076b3c82371d672c001c31e7c998eabcaf3c9f4`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Private verification database matches canonical migration tip | **PASS** — 259 migrations through `0263` |
| 2 | Baseline fixture has exactly one organization | **PASS** |
| 3 | Baseline escrow corpus reconstructs small complete fixture | **PASS** — 1 account / 3 transactions / 1 rate / 0 periods / 0 reconciliations |
| 4 | Anonymous access is gated | **PASS** — ended at `/login` |
| 5 | Real-funds-disabled and contractor-liability disclosures render | **PASS** |
| 6 | Escrow principal metric exactly matches independent transaction-sum truth | **PASS** — `$10,000.00` |
| 7 | Interest payable metric exactly matches independent transaction-sum truth | **PASS** — `$0.00` |
| 8 | Interest paid metric exactly matches independent payment-history truth | **PASS** — `$100.00` |
| 9 | Funding/pending/overdue summary metrics exactly match independent account truth | **PASS** — funded / 0 / 0 |
| 10 | Individual escrow account row exactly matches independent balance truth | **PASS** |
| 11 | Baseline transaction history footer represents complete organizational corpus | **PASS** — `3 of 3 records` |
| 12 | Baseline transaction rows exactly match independent ledger truth and ordering | **PASS** |
| 13 | Baseline Treasury source row exactly matches independent source-record truth | **PASS** |
| 14 | Zero interest periods/reconciliations render honest empty states | **PASS** |
| 15 | Controlled pending past-due refund mutation propagates exactly to summary counts | **PASS** — 1 pending / 1 overdue |
| 16 | Controlled refund workflow row exactly matches independent deadline/status truth | **PASS** |
| 17 | Controlled escrow expansion produces deterministic over-cap corpus | **PASS** — 3 → 201 transactions |
| 18 | Controlled escrow expansion changes independent principal truth exactly | **PASS** — `+19800` cents |
| 19 | Expanded transaction history represents complete corpus or discloses server cap | **FAIL** — `200 of 200 records`; truth 201; no disclosure |
| 20 | Expanded transaction rows reaching browser exactly match deterministic SQL ordering | **PASS** |
| 21 | Controlled principal expansion exactly propagates to aggregate/account metrics | **PASS** — `$10,198.00` |
| 22 | Interactive transaction search can reach rank-201 truth or discloses bounded universe | **FAIL** — opening-deposit needle returned `0 of 200 records` |
| 23 | Controlled transaction fixture restored after truncation probe | **PASS** |
| 24 | Controlled Treasury expansion produces deterministic over-cap corpus | **PASS** — 1 → 51 records |
| 25 | Expanded Treasury table represents complete corpus or discloses server cap | **FAIL** — `50 of 50 records`; truth 51; no disclosure |
| 26 | Expanded Treasury rows reaching browser exactly match deterministic SQL ordering | **PASS** |
| 27 | Interactive Treasury search can reach rank-51 truth or discloses bounded universe | **FAIL** — canonical source needle returned `0 of 50 records` |
| 28 | Controlled Treasury fixture restored after truncation probe | **PASS** |
| 29 | Cross-tenant escrow transaction does not alter or appear in owner truth | **PASS** |
| 30 | Contractor session cannot read management escrow-reserves surface | **PASS** — ended at `/portal` |

## Finding 1 — transaction history silently truncates the append-only escrow ledger

Baseline organizational truth was exactly three escrow transactions. The rendered baseline history was complete and exact:

```text
3 of 3 records · page 1 of 1
```

with rows ordered exactly:

```text
2026-04-05 interest_payment  $100.00 amount / $-100.00 interest effect
2026-03-31 interest_accrual  $100.00 amount / $100.00 interest effect
2026-01-01 deposit           $10,000.00 amount / $10,000.00 principal effect
```

A controlled private-copy expansion inserted 198 schema-valid synthetic deposit rows dated after the baseline rows. Organizational truth became:

```text
escrow_transactions in owner organization: 201
server-supplied transaction rows:            200
rendered footer:                             200 of 200 records · page 1 of 4
rows missing from interface universe:        1
```

The `page 1 of 4` text is client pagination of the already-capped 200-row subset; it is not evidence that the full 201-row organizational corpus reached the browser. No inspected page text disclosed “latest 200”, “first 200”, “subset”, “server cap”, “truncated”, or the true count 201.

Rows that did reach the browser were truthful: the visible controlled rows exactly matched deterministic SQL ordering, and the controlled principal increase propagated exactly to `$10,198.00`. The defect is corpus representation/search semantics, not row arithmetic.

The decisive witness was the rank-201 row, which was the canonical opening deposit:

```text
description: Canonical synthetic opening reserve principal
date:        2026-01-01
amount:      $10,000.00
```

A genuine interactive-table search for that exact description produced:

```text
No escrow transactions match the current view. Source records are never fabricated.
0 of 200 records · page 1 of 1
```

That empty result is true only inside the server-capped subset. The interface does not tell the operator that the row exists in the organizational ledger but outside the first 200 rows supplied by the server.

## Finding 2 — Treasury source records silently truncate at 50

Baseline truth was one Treasury source record:

```text
2026-12-01 · 13-week Treasury bill · 5.000000%
SYNTHETIC-TREASURY-13W-2026-12-01
```

A controlled private-copy expansion inserted 50 later-dated synthetic source records. Organizational truth became 51. The rendered table supplied only 50 rows and rendered:

```text
50 of 50 records · page 1 of 1
```

Again, rows reaching the browser exactly matched deterministic SQL ordering. But the canonical rank-51 source record was outside the server-supplied universe. A genuine interactive search for `SYNTHETIC-TREASURY-13W-2026-12-01` returned:

```text
0 of 50 records · page 1 of 1
```

with no bounded-universe disclosure. This is especially material because the table presents authoritative source evidence for interest methodology; a missing source row can be mistaken for absent evidence rather than an interface truncation artifact.

## Root-cause bytes

- `app/(authenticated)/escrow-reserves/page.tsx:29-33` queries transaction history with `order by transaction_date desc, sequence_number desc limit 200` and no organizational count/cap metadata.
- `app/(authenticated)/escrow-reserves/page.tsx:34` queries Treasury source records with `order by auction_date desc limit 50` and no organizational count/cap metadata.
- `app/(authenticated)/escrow-reserves/page.tsx:164` labels the transaction card “Search, filter, sort, paginate and review correction controls without hiding financial detail” while passing only the capped rows.
- `components/ui/interactive-table.tsx:77-96` searches/filters only the supplied client-side array.
- `components/ui/interactive-table.tsx:137-139` renders `{filteredRows.length} of {rows.length} records`; `rows.length` is the server-capped subset length, not the organizational corpus count.

This is the same silent-subset genus previously verified on `/settlements`, `/performance/operations`, and `/operating-kpis`, now confirmed on escrow ledger history and escrow interest source evidence.

## Positive exact-truth witnesses

Baseline independent aggregate truth rendered exactly:

```text
escrow principal:  $10,000.00
interest payable:  $0.00
interest paid:     $100.00
funding status:    funded
pending refunds:   0
overdue refunds:   0
```

The single account row exactly matched independent truth:

```text
Synthetic Contractor 1 LLC · maintenance_reserve · open synthetic
principal $10,000.00 · interest payable $0.00 · interest paid $100.00
internal — / legal — / not_applicable
```

A controlled mutation then moved the account into a synthetic closing/refund workflow with:

```text
termination date:       2026-12-01
internal refund deadline: 2026-12-10
legal refund deadline:    2026-12-20
refund status:            pending
```

Because the verification date was after the legal deadline, the summary exactly rendered `1` pending refund and `1` overdue refund, and the account row exactly rendered `closing synthetic` plus both deadline dates and `pending`. The mutation was restored afterward.

Zero-row states were honest:

```text
No interest periods yet
No escrow reconciliation records yet
```

A controlled cross-tenant organization/contractor/account/transaction with a high-value deposit did not alter the owner-visible principal metric and did not appear anywhere in the owner interface.

## Verification-harness cleanup note

`escrow_transactions` is correctly append-only/immutable in the product schema. The controlled transaction-expansion rows were inserted through ordinary SQL for verification and could not be deleted under the normal trigger regime. Cleanup of exactly those controlled rows in the private scratch copy required a transaction-local PostgreSQL `session_replication_role='replica'` superuser harness step. No trigger, schema byte, product byte, or fleet-shared database row was altered, and final controlled-residue counts were zero. This harness detail is disclosed because it is not a product-path mutation capability.

## Access-plane scope caveat

Anonymous access ended at `/login`; contractor access ended at `/portal`. These are seeded-private-environment observations only. Under the active CTO AP doctrine, they are not migrations-only authority-plane certification and do not disposition the AP-W1 e2e triage.

## Cleanup and mutation boundary

Final controlled-residue counts:

```text
controlled escrow transactions: 0
controlled Treasury rates:      0
controlled contractors:         0
controlled organizations:       0
controlled escrow accounts:     0
```

No fleet-shared database, product byte, migration byte, or canon file outside lane evidence was mutated.

## Scope limits

- Escrow server actions (interest calculation/payment, refund, maintenance disbursement, closure, reversal, reconciliation) were not submitted in this cycle; this was a rendered-truth/corpus audit, not a workflow mutation audit.
- Interest-period and reconciliation server caps (`limit 100` and `limit 50`) were not expansion-tested because their baseline corpora were zero; only the transaction and Treasury caps were behaviorally verdicted.
- The schema's `overdue` refund-status enum value was not adjudicated. The controlled positive witness used the implementation's documented active `pending` plus past-legal-deadline semantics.
- Treasury source URLs were synthetic controlled rows in the private database; no external network or Treasury validation was exercised.
