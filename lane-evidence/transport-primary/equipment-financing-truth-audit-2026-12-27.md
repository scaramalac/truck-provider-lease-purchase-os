# Transport-primary rendered/domain-truth audit — Equipment Group acquisition and financing portfolio

**Verdict: FAIL — 26/28 independent checks passed. Portfolio aggregate arithmetic, per-row arithmetic, acquisition landed-cost/valuation rendering, delinquency/ECL/recovery event tables, latest-per-scope credit-loss semantics, financing-chart totals, cross-tenant isolation, and access boundaries all matched independent truth exactly — including through a controlled fully-linked in-house financed placement mutation. However two rendered-truth defects are verdicted: (1) the financing schedule table fabricates a `0.00%` annual-rate-equivalent when the database value is null — the same null-fabrication genus as the performance-analytics scatter defect, here appearing on a financing disclosure surface where a nonzero `$700.00` financing charge sits directly beside the fabricated zero rate; (2) empty acquisition/delinquency/credit-loss/recovery tables render header-only with no empty-state disclosure, departing from the codebase's own honest-empty-state doctrine and leaving "no data" indistinguishable from "data failed to load".**

**Cycle date:** 2026-12-27

**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `4c61b95ac`. During execution, canon landed AP-W1 merge bytes including migrations `0264`–`0267` (settlement/escrow/contracts permission provisioning and the escrow `post_draft` interim amendment) plus seed/test updates — none of which touch `app/(authenticated)/equipment-financing/`, its components, or equipment-group action bytes. The private verify database was at the then-canonical migration tip `0263` (259 migrations) when browser execution began.

**CTO/canon absorption:** CTO `erratum-adoption-d3-trigger-withdrawal-2026-12-27` (D3 trigger portion withdrawn — 0018 already hard-enforces approver≠preparer; negative enforcement claims must be byte-verified before repair ratification; action-layer validation retained as should-level UX plane) is absorbed. The ledger-chain disposition, escrow two-step terminal design, and AP-W2 sequencing remain nontransport assignments. Access results below are seeded-environment observations only, not migrations-only AP-program authority-plane certification — especially material now that AP-W1 has merged.

**Target surface:** management `/equipment-financing` — Equipment Group auction acquisition economics, documented market valuations, in-house financing schedules, principal recovery, financing income, delinquency workflow, expected credit losses, and lawful-recovery workflow. Non-duplicative: no fleet artifact byte-compares this surface's rendered portfolio arithmetic against independent SQL reconstruction.

**Browser:** headless Chromium through Playwright, genuine owner MFA login and contractor-login negative control.

**Database:** isolated private copy `lease_purchase_os_tp_verify`. Controlled rows existed only in that private copy; final residue zero.

**Raw machine evidence:** `lane-evidence/transport-primary/equipment-financing-truth-audit-2026-12-27.json`

**Raw JSON SHA-256:** `b991a0818451640a8966bdbf4891cf280679e98c19478316baa3ebf57c8a20f6`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Private verification database matches canonical migration tip | **PASS** — 259 through `0263` at execution time |
| 2 | Baseline fixture has exactly one organization | **PASS** |
| 3 | Baseline corpus reconstructs | **PASS** — 1 schedule / 1 payment / 0 acquisitions/events |
| 4 | Anonymous access is gated | **PASS** |
| 5 | Contractor session cannot read management surface | **PASS** |
| 6 | Baseline portfolio metrics all render exact zero truth | **PASS** — no in-house schedules → all `$0.00` |
| 7 | Baseline financed-schedule count detail renders zero | **PASS** — `0 financed schedules` |
| 8 | Baseline schedule row outstanding principal exactly matches truth | **PASS** — `$49,358.98` = 5,000,000 − 64,102 cents |
| 9 | Baseline schedule row financing income exactly matches truth | **PASS** — `$8.98` |
| 10 | Baseline schedule row weekly/term and legal status exactly match truth | **PASS** |
| 11 | Null rate-equivalent is honestly rendered rather than fabricated as 0.00% | **FAIL** — bps null, rendered `$700.00 / 0.00%` |
| 12 | Baseline empty corpora render no fabricated rows | **PASS** |
| 13 | Empty tables carry explicit empty-state disclosure | **FAIL** — headers render with zero explanation |
| 14 | Baseline financing chart renders honest empty state | **PASS** — `No financing portfolio balances are available` |
| 15 | Controlled portfolio metrics exactly match independent arithmetic truth | **PASS** |
| 16 | Controlled metric details exactly match derived truth | **PASS** — gross/recovered/collections/delinquency/recovery detail strings |
| 17 | Financed-schedule count detail exactly matches truth | **PASS** — `1 financed schedules` |
| 18 | Financing mix chart total exactly matches outstanding-plus-recovered truth | **PASS** — `$50,000.00 financed principal` |
| 19 | Mutated schedule row exactly matches arithmetic and status truth | **PASS** — including `$700.00 / 12.49%` when bps truth is 1249 |
| 20 | Acquisition row exactly matches landed-cost and valuation truth | **PASS** — including `$15,000.00` FMV-less-landed arithmetic |
| 21 | Delinquency row exactly matches independent event truth | **PASS** |
| 22 | ECL rows exactly match assessment truth and date ordering | **PASS** — including portfolio-scope row |
| 23 | Recovery rows exactly match workflow truth and date ordering | **PASS** |
| 24 | Credit exposure uses latest-per-scope ECL, not naive sum | **PASS** — `$3,500.00`, not `$5,500.00` |
| 25 | Cross-tenant needles do not appear in owner render | **PASS** |
| 26 | Cross-tenant fixture does not alter owner portfolio metrics | **PASS** |
| 27 | Controlled fixture restored; metrics return to zero baseline | **PASS** |
| 28 | Controlled residue is zero and schedule restored | **PASS** |

## Finding 1 — null rate-equivalent fabricated as `0.00%` on a financing disclosure surface

The seeded draft purchase schedule has `effective_annual_rate_equivalent_bps = null` — no rate-equivalent has been computed or approved; the schedule is in `counsel_review_required` characterization. The rendered schedule row shows:

```text
$700.00 / 0.00%
```

in the "Financing charge/rate-equivalent" column. The `0.00%` is fabricated numeric evidence: root cause is the null-coalescing numeric conversion at `app/(authenticated)/equipment-financing/page.tsx:129`:

```text
(Number(row.effective_annual_rate_equivalent_bps ?? 0) / 100).toFixed(2)
```

This is the same genus verdicted on `/performance/analytics` (null safety score → fabricated `Safety score 0.0`) and the inverse of the portal performance surface's verified-correct null guarding. Here the fabrication is aggravated by two textures:

1. **Internal contradiction within the same cell**: a nonzero `$700.00` financing charge renders beside a claimed zero rate-equivalent — the surface contradicts itself in one glance.
2. **Disclosure-plane materiality**: rate-equivalent disclosure is exactly the class of field truth-in-lending-style consumer-protection analysis cares about. A fabricated zero on a financing surface is worse than a missing value because it asserts the most favorable possible number.

The controlled mutation proved the rendering path is otherwise exact: with bps set to 1249 the same cell rendered `$700.00 / 12.49%` correctly — so this is specifically the null pathway, not general formatting incompetence.

## Finding 2 — empty evidence tables render header-only with no empty-state disclosure

At baseline truth (zero acquisitions, zero delinquencies, zero credit-loss assessments, zero recovery events), all four DataTable cards render bare headers with no rows and no explanatory copy. The same codebase's escrow surface correctly renders `No escrow accounts yet`-style explicit empty rows, and this surface's own financing chart correctly renders `No financing portfolio balances are available` — proving the doctrine exists and is inconsistently applied. The defect is ambiguity, not fabrication: a bare header cannot distinguish "no events exist" from "the query failed or the data is still loading". Classified minor relative to Finding 1 but verdicted because the corpus-representation contract is this surface's primary evidentiary function.

## Positive exact-truth witnesses

The controlled mutation constructed a fully-linked in-house financed placement in the private copy:

```text
valuation:      FMV 6,000,000¢ · 2026-12-20 · 450000 mi
acquisition:    auction 4,200,000¢ + fees 100,000¢ + transport 50,000¢
                + inspection 50,000¢ + reconditioning 100,000¢
                → total landed 4,500,000¢
schedule:       in_house_financing=true, acquisition linked, bps=1249
payment:        65,000¢ = 64,102¢ principal + 898¢ financing charge
                (exact installment application coverage, genuine validator shape)
delinquency:    open, 130,000¢ due, 14 days, cure deadline 2027-01-05
ECL:            schedule-scope 200,000¢ (12-10) then 250,000¢ (12-20);
                portfolio-scope 100,000¢ (12-15)
recovery:       two milestones, costs 30,000¢ + 20,000¢
```

Every derived figure matched independent arithmetic exactly:

```text
capital deployed          $45,000.00  (= total landed cost)
sale value                $50,000.00  · gross contribution $5,000.00
principal outstanding     $48,717.96  (= 5,000,000 − 128,204 recovered)
financing income          $17.96      (= 898+898 cents interest+fees)
total collections         $1,300.00
credit exposure           $3,500.00   (latest-per-scope: 250,000+100,000 — NOT
                                       the $5,500.00 naive sum of all assessments)
open delinquency          $1,300.00   · recovery costs $500.00
financing mix chart       $50,000.00 financed principal
                          (= outstanding + recovered exactly)
```

Row-level rendering matched exactly: acquisition row including `$15,000.00` FMV-less-landed arithmetic and the valuation evidence concatenation; schedule row including the deferred-weeks conditional shape; delinquency/ECL/recovery rows in correct date-descending order, including the portfolio-scope ECL row rendering as `Portfolio` rather than a fabricated contractor name.

## Schema-enforcement texture worth registering

The payment fixture work confirmed the database correctly requires exact installment application coverage (`validate_purchase_payment_event_application_coverage`: payment components must sum-match their application rows) and per-installment component caps (`validate_purchase_payment_application`: applications may not exceed scheduled installment component amounts). The first harness attempt with non-conforming component shapes was correctly rejected — the money-plane constraint layer works as designed.

## Verification-harness notes

- `purchase_payment_events` and `purchase_payment_applications` are correctly append-only; controlled cleanup used the disclosed transaction-local `session_replication_role='replica'` harness step in the private scratch copy only. The controlled schedule mutation was reversed to exact original values (verified `in_house_financing=false`, acquisition null, bps null). No trigger, schema byte, product byte, or fleet-shared database row was altered; final residue zero.
- Two harness iterations were required to reach green execution (acquisition status enum `inventory`, installment component caps); each failure was schema enforcement working correctly, and intermediate residue was cleaned before the final full green run whose bytes are the evidence artifact.

## Scope limits

- Server actions (record acquisition/delinquency/ECL/recovery) were not submitted through the genuine form workflow; this was a rendered-truth audit of the read plane plus controlled SQL fixtures, not a workflow mutation audit.
- The `limit 100` query caps on acquisitions/schedules/events were not expansion-tested; with corpora at zero-to-one rows the caps are currently unreachable, but portfolio aggregates reduce over the capped subset — the silent-subset genus verdicted on other surfaces is structurally present here and should be presumed latent.
- Recharts bar/pie internals beyond the financing-mix total were not pixel-verified; chart data arrays were verified through the aggregate figures and total text.
- Delinquency `amount_due_cents` summation semantics across multiple open events per schedule (event-log vs per-installment granularity) is schema-ambiguous; only single-event truth was verdicted. Registered as an open semantic question, not a finding.
- Reversal payment events and their effect on financing-income aggregation were not exercised.
- Access results are seeded-environment observations, not AP-program migrations-only authority evidence.
