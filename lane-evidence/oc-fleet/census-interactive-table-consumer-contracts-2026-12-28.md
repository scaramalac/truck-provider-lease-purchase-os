# Fleet Census: InteractiveTable Consumer Contract (Ordering + Cap-without-totalCount)

Date: 2026-12-28
Scope: `C:\agent-work\lpos-fleet\w3` (read-only inspection). No product code edited.
Task: OC-LP17. Genus: InteractiveTable footer claims "showing first {n} by recency of {total} organizational records" but component cannot enforce producer ordering; census maps contract adherence and cap-without-totalCount.

## Method

- Consumers: `grep -rln "InteractiveTable|<DataTable" --include="*.tsx" app/` (36 files). `components/ui/primitives.tsx:52-69` auto-promotes DataTable to InteractiveTable when `rows.length > 3` (line 67); <=3 renders static table (lines 58-66). All DataTable consumers included.
- Component (current): `components/ui/interactive-table.tsx` accepts `totalCount?` (line 49); bounded when `totalCount > rows.length` (lines 103-104); footer/search/zero-state disclose bounded subset (lines 110-118); client-side search/sort only over in-memory `rows`. Prior census (2026-12-28, `census-interactive-table-and-server-caps-2026-12-28.md`) stated "No prop for total organizational count..." - DRIFT: totalCount prop and bounded copy now exist (repair wave). Contract still producer-dependent for recency ordering and for passing totalCount.
- For each consumer: inspected SQL ORDER BY / LIMIT / count(*) and table `totalCount=` prop. No runtime execution.

## Summary counts

- Distinct consumer files: 36 (4 direct InteractiveTable + 32 DataTable-only; all DataTable can promote at >3 rows).
- Direct InteractiveTable files: 4.
- Files with any server-capped list feeding a table: 23.
- CONTRACT-HELD: 7 table-surfaces across 5 files (disputes, escrow tx, settlements, admin/decisions is NOT held - see violation, contractors apps/tasks/compliance/events, equipment units+available, legal-documents uploaded).
- CONTRACT-VIOLATION (capped + totalCount passed + ordering not recency): 1 (admin/decisions).
- UNVERIFIED-ORDERING (recency shape ambiguous but present): 1 (escrow tx uses transaction_date desc,sequence_number desc - recency-shaped, counted as held; no ambiguous cases required separate).
- UNBOUNDED-CAP (capped query feeding table, NO totalCount passed): 24 files / 38 table-surfaces (money planes included).
- CLEAN (uncapped / no cap / static/detail): 17 files (some files contain both CLEAN and UNBOUNDED-CAP surfaces; counted by surface below).

## Per-consumer table

Verdicts per table-surface (file:line = table render; query line noted). "Recency" = ORDER BY includes a time/recency key DESC (created_at/updated_at/occurred_at/submitted_at/transaction_date/period_end/event_date/assessment_date/due_date/published_at/inspection_date/assigned_at/decided_at/auction_date/completed_at/effective_from).

| File | Table (line) | totalCount prop | Cap (query line:limit) | Ordering evidence (line) | Verdict |
|---|---:|---|---|---|---|
| app/(authenticated)/disputes/page.tsx | InteractiveTable 26 | yes 13,26 | 10: `limit 200` | 10: `order by d.created_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/escrow-reserves/page.tsx | InteractiveTable tx 170 | yes 50,51,170 | 32: `limit 200` | 32: `order by et.transaction_date desc,et.sequence_number desc` (recency-shaped) | CONTRACT-HELD |
| app/(authenticated)/escrow-reserves/page.tsx | DataTable accounts 145 | no | none (grouped) | 27: `order by c.legal_name,ea.account_type` (not recency; uncapped) | CLEAN |
| app/(authenticated)/escrow-reserves/page.tsx | DataTable periods 164 | no | 40: `limit 100` | 40: `order by p.period_end desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/escrow-reserves/page.tsx | DataTable rates 165 | no | 39: `limit 50` | 39: `order by auction_date desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/escrow-reserves/page.tsx | DataTable reconciliations 168 | no | 41: `limit 50` | 41: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/settlements/page.tsx | InteractiveTable 151 | yes 59,151 | 18: `limit 100` | 18: `order by ss.period_end desc,ss.period_start desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/settlements/page.tsx | DataTable lines 155 | no | 23: `limit 100` | 23: `order by l.created_at desc` | UNBOUNDED-CAP |
| app/(authenticated)/settlements/page.tsx | DataTable adjustments 172 | no | 25: `limit 100` | 25: `order by a.created_at desc` | UNBOUNDED-CAP |
| app/(authenticated)/settlements/page.tsx | DataTable disputes 189 | no | 29: `limit 100` | 29: `order by d.created_at desc` | UNBOUNDED-CAP |
| app/(authenticated)/settlements/page.tsx | DataTable linked 190 | no | 31: `limit 150` | 31: `order by lt.tx_date desc,lt.created_at desc` | UNBOUNDED-CAP |
| app/(authenticated)/settlements/page.tsx | DataTable exceptions 209 | no | 43: `limit 50` | 43: `order by e.created_at desc` | UNBOUNDED-CAP |
| app/(authenticated)/administration/decisions/page.tsx | InteractiveTable 61 | yes 34,61 | 21: `limit 200` | 21: `order by execution_blocking desc,responsible_approver,decision_identifier` (NOT recency) | CONTRACT-VIOLATION |
| app/(authenticated)/administration/page.tsx | DataTable 56,59 | no | none | 32: `order by u.created_at desc`; 46/47: `order by legal_name` | CLEAN |
| app/(authenticated)/ancillary-revenue/page.tsx | DataTable 93,98,101,102,105,106,109,110,112 | no | 23/24/25/27/29/31/32/33/34/36/37/39: `limit 100` (several) | 22-39: mixed `order by ... desc` recency (created_at/occurred_at/effective_from) and name | UNBOUNDED-CAP |
| app/(authenticated)/compliance/page.tsx | DataTable 98,107-112,149,153-163,190,195-212 | no | 25-38,70-73: limits 10-100 | 24-38,70-73: recency desc (inspection_date/occurred_at/created_at) | UNBOUNDED-CAP |
| app/(authenticated)/contractors/[id]/page.tsx | DataTable 112-149 (detail) | no | none | 41-59: recency/name ordering, no caps | CLEAN |
| app/(authenticated)/contractors/page.tsx | DataTable applications 92 | yes 37,92 | 22: `limit 50` | 22: `order by ca.submitted_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/contractors/page.tsx | DataTable contractors 98 | no | none | 21: `order by c.created_at desc` (recency, uncapped) | CLEAN |
| app/(authenticated)/contractors/page.tsx | DataTable tasks 107 | yes 39,107 | 24: `limit 100` | 24: `order by t.created_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/contractors/page.tsx | DataTable compliance 123 | yes 41,123 | 26: `limit 100` | 26: `order by r.created_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/contractors/page.tsx | DataTable events 141 | yes 43,141 | 28: `limit 50` | 28: `order by e.occurred_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/dashboard/page.tsx | DataTable 150,166,177,189 | no | 53: `limit 12`; 61/63/41/42: `limit 1` (singleton/top-N/aggregate) | 41-63: mixed; 53 `order by 1 desc limit 12` (monthly) | CLEAN (top-N/aggregate, not unbounded silent-cap list) |
| app/(authenticated)/equipment/page.tsx | DataTable units 70 | yes 23,70 | 15: `limit 50` | 15: `order by updated_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/equipment/page.tsx | DataTable assignments 78 | no | 18: `limit 100` | 18: `order by ea.assigned_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/equipment/page.tsx | DataTable available 98 | yes 25,98 | 19: `limit 50` | 19: `order by updated_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/equipment-financing/page.tsx | DataTable acquisitions 121 | no | 21: `limit 100` | 21: `order by a.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/equipment-financing/page.tsx | DataTable schedules 125 | no | 22: `limit 100` | 22: `order by ps.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/equipment-financing/page.tsx | DataTable delinquencies 177 | no | 24: `limit 100` | 24: `order by d.event_date desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/equipment-financing/page.tsx | DataTable credit losses 178 | no | 25: `limit 100` | 25: `order by e.assessment_date desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/equipment-financing/page.tsx | DataTable recoveries 179 | no | 26: `limit 100` | 26: `order by r.event_date desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/integrations/page.tsx | DataTable connections 19 | no | none | 10: `order by provider` | CLEAN |
| app/(authenticated)/integrations/page.tsx | DataTable batches 22 | no | 11: `limit 50` | 11: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/integrations/page.tsx | DataTable rows 26 | no | 12: `limit 100` | 12: `order by r.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/integrations/page.tsx | DataTable mappings 32 | no | 13: `limit 100` | 13: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/intelligence/compliance/page.tsx | DataTable 43,46 | no | none | no SQL/order (in-memory synthetic) | CLEAN |
| app/(authenticated)/intelligence/dispatch/page.tsx | DataTable 29,43 | no | none | no SQL/order (in-memory synthetic) | CLEAN |
| app/(authenticated)/intelligence/fuel/page.tsx | DataTable 25,31,44,50 | no | none | no SQL/order (in-memory synthetic) | CLEAN |
| app/(authenticated)/intelligence/maintenance/page.tsx | DataTable 26,38 | no | none | no SQL/order (in-memory synthetic) | CLEAN |
| app/(authenticated)/intelligence/profitability/page.tsx | DataTable 66 | no | none | no SQL/order (in-memory synthetic) | CLEAN |
| app/(authenticated)/intelligence/reconciliation/page.tsx | DataTable 35,47 | no | none | no SQL/order (in-memory synthetic) | CLEAN |
| app/(authenticated)/intelligence/safety/page.tsx | DataTable 27,43 | no | none | no SQL/order (in-memory synthetic) | CLEAN |
| app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx | DataTable dictionary 100 | no | none | static dictionary | CLEAN |
| app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx | DataTable unresolved 103 | no | 64: `limit 100` (slice 100 in render) | 64: `order by document_identifier` (NOT recency) | UNBOUNDED-CAP |
| app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx | DataTable ancillary 209 | no | none | 59: `order by ascat.service_key` | CLEAN |
| app/(authenticated)/lease-agreements/page.tsx | DataTable options 49 | no | 11 subselect `limit 1` (config) | 11: `order by po.code` | CLEAN |
| app/(authenticated)/lease-agreements/page.tsx | DataTable contracts 58 | no | none | 17: `order by ci.created_at desc` (recency, uncapped) | CLEAN |
| app/(authenticated)/lease-agreements/page.tsx | DataTable assemblies 67 | no | 24: `limit 25` | 24: `order by cpa.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/legal-documents/[templateId]/page.tsx | DataTable deps 107 | no | none | 33: `order by d.dependency_type,dt.document_identifier` | CLEAN |
| app/(authenticated)/legal-documents/[templateId]/page.tsx | DataTable versions 118 | no | none | 28: `order by created_at desc` (recency) | CLEAN |
| app/(authenticated)/legal-documents/[templateId]/page.tsx | DataTable approvals 127 | no | none | 41: `order by a.created_at desc` (recency) | CLEAN |
| app/(authenticated)/legal-documents/[templateId]/page.tsx | DataTable decisions 138 | no | 60: `limit 100` | 60: `order by decision_identifier` (NOT recency) | UNBOUNDED-CAP |
| app/(authenticated)/legal-documents/page.tsx | DataTable uploaded 53 | yes 32,53 | 26: `limit 25` | 26: `order by created_at desc` (recency) | CONTRACT-HELD |
| app/(authenticated)/legal-workflows/[workflowId]/page.tsx | DataTable stages 195 | no | none | 56: `order by stage_code` | CLEAN |
| app/(authenticated)/legal-workflows/[workflowId]/page.tsx | DataTable events 198 | no | 77: `limit 30` | 77: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/legal-workflows/[workflowId]/page.tsx | DataTable documents 203 | no | none | 65: `order by me.document_identifier` | CLEAN |
| app/(authenticated)/legal-workflows/[workflowId]/page.tsx | DataTable deps 221 | no | 73: `limit 200` | 73: `order by me.document_identifier,...` (NOT recency) | UNBOUNDED-CAP |
| app/(authenticated)/legal-workflows/page.tsx | DataTable 122 | no | none | 61: `order by c.legal_name` | CLEAN |
| app/(authenticated)/operating-kpis/page.tsx | DataTable scorecard 69 | no | 34: no limit (period scoped) | 34: `order by d.category,d.metric_key` | CLEAN |
| app/(authenticated)/operating-kpis/page.tsx | DataTable methodology 75 | no | none | 33: `order by category,metric_key` | CLEAN |
| app/(authenticated)/operating-kpis/page.tsx | DataTable alerts 77 | no | 36: `limit 50` | 36: `order by a.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/operating-kpis/page.tsx | DataTable settlements 80 | no | 37: `limit 12` | 37: `order by s.period_end desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/operating-kpis/page.tsx | DataTable disputes 81 | no | 38: `limit 12` | 38: `order by d.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/operating-kpis/page.tsx | DataTable escrow 82 | no | 39: `limit 12` | 39: `order by a.legal_refund_due_date nulls last` (not recency) | UNBOUNDED-CAP |
| app/(authenticated)/operations/page.tsx | DataTable 34 | no | none (file has no limit/order markers) | no list SQL cap observed | CLEAN |
| app/(authenticated)/ownership-progress/page.tsx | DataTable schedules 77 | no | none | 15: `order by ps.created_at desc` (recency, uncapped) | CLEAN |
| app/(authenticated)/ownership-progress/page.tsx | DataTable installments 114 | no | 18: `limit 100` | 18: `order by purchase_schedule_id,installment_number` (NOT recency) | UNBOUNDED-CAP |
| app/(authenticated)/ownership-progress/page.tsx | DataTable payments 117 | no | 16: `limit 100` | 16: `order by payment_date desc,created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/ownership-progress/page.tsx | DataTable title events 122 | no | 21: `limit 100` | 21: `order by t.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/analytics/page.tsx | DataTable events 173 | no | 31: `limit 24` | 31: `order by case e.severity ... e.last_detected_at desc` (recency-ish) | UNBOUNDED-CAP |
| app/(authenticated)/performance/operations/page.tsx | DataTable violations 179 | no | 35: `limit 80` | 35: `order by i.inspection_date desc,v.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/operations/page.tsx | DataTable telematics 184 | no | 41: `limit 80` | 41: `order by t.occurred_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/operations/page.tsx | DataTable availability 194 | no | none (grouped) | 49: `order by status` | CLEAN |
| app/(authenticated)/performance/operations/page.tsx | DataTable loads 199 | no | 46: `limit 100` | 46: `order by l.offered_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/operations/page.tsx | DataTable equipment 203 | no | 54: `limit 80` | 54: `order by ei.incident_date desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/operations/page.tsx | DataTable complaints 208 | no | 59: `limit 80` | 59: `order by pc.complaint_date desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/operations/page.tsx | DataTable compliance 211 | no | 64: `limit 100` | 64: `order by cr.due_at desc nulls last` (not recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/operations/page.tsx | DataTable financial 216 | no | 69: `limit 100` | 69: `order by fo.due_date desc` (recency-shaped) | UNBOUNDED-CAP |
| app/(authenticated)/performance/page.tsx | DataTable scorecards 355 | no | none (period-scoped, no SQL limit) | 109: `order by ss.final_score asc nulls last,c.legal_name` (NOT recency) | CLEAN (uncapped) |
| app/(authenticated)/performance/page.tsx | DataTable driver snapshots 439 | no | 436: `limit 60` | 436: `order by ss.final_score asc nulls last` (NOT recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/policy/page.tsx | DataTable versions 116 | no | none | 34: `order by version_number desc` | CLEAN |
| app/(authenticated)/performance/policy/page.tsx | DataTable compare 147 | no | none | in-memory | CLEAN |
| app/(authenticated)/performance/policy/page.tsx | DataTable backtest 164 | no | none | in-memory | CLEAN |
| app/(authenticated)/performance/policy/page.tsx | DataTable metrics 204 | no | none | 36: `order by display_order,metric_code` | CLEAN |
| app/(authenticated)/performance/screening/page.tsx | DataTable statuses 63 | no | 23: `limit 120` | 23: `order by qs.effective_from desc,qs.created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/screening/page.tsx | DataTable access 74 | no | 27: `limit 20` | 27: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx | DataTable gates 107 | no | 45: no limit | 45: `order by activated_at desc` | CLEAN |
| app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx | DataTable metrics 111 | no | none | 35: `order by category_code,metric_code` | CLEAN |
| app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx | DataTable events 124 | no | 41: `limit 20` | 41: `order by occurred_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx | DataTable data quality 134 | no | 57: `limit 8` | 57: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/reports/page.tsx | DataTable audit 86 | no | 28: `limit 100` | 28: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/(authenticated)/reports/page.tsx | DataTable summaries 89-96 | no | none (grouped aggregates) | grouped order by status/type | CLEAN |
| app/portal/agreements/page.tsx | DataTable checklist 173 | no | none | 44: `order by me.document_identifier` | CLEAN |
| app/portal/page.tsx | DataTable assignments 133 | no | none | 27: `order by ea.assigned_at desc` (recency) | CLEAN |
| app/portal/page.tsx | DataTable contracts 138 | no | none | 28: `order by ci.created_at desc` (recency) | CLEAN |
| app/portal/page.tsx | DataTable compliance 141 | no | none | 36: `order by created_at desc` (recency) | CLEAN |
| app/portal/page.tsx | DataTable IFTA 144 | no | 40: `limit 10` | 40: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable insurance 144 | no | 41: `limit 20` | 41: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable IFTA events 148 | no | 42: `limit 50` | 42: `order by due_date nulls last,created_at desc` (not pure recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable service catalog 154 | no | none | 43: `order by s.category,s.name` | CLEAN |
| app/portal/page.tsx | DataTable elections 162 | no | 44: `limit 100` | 44: `order by e.created_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable charges 163 | no | 49: `limit 100` | 49: `order by ce.published_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable rentals 164 | no | 50: `limit 100` | 50: `order by a.published_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable maintenance 165 | no | 51: `limit 100` | 51: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable weekly financials 171 | no | 30: `limit 12` | 30: `order by week_start desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable settlements 187 | no | 29: `limit 52` | 29: `order by period_end desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable escrow 190 | no | none | accounts/balances grouped (no list cap) | CLEAN |
| app/portal/page.tsx | DataTable ownership 195 | no | none | 33: `order by ps.created_at desc` (recency, uncapped) | CLEAN |
| app/portal/page.tsx | DataTable documents 201 | no | 37: `limit 100` | 37: `order by created_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable notices 205 | no | 39: `limit 20` | 39: `order by occurred_at desc` (recency) | UNBOUNDED-CAP |
| app/portal/page.tsx | DataTable disputes 219 | no | none | 38: `order by created_at desc` (recency, uncapped) | CLEAN |
| app/portal/performance/page.tsx | DataTable drivers 85 | no | 29: no explicit limit (period max) | 29: `order by d.display_name` (NOT recency) | CLEAN |
| app/portal/performance/page.tsx | DataTable disputes 100 | no | 34: `limit 8` | 34: `order by created_at desc` (recency) | UNBOUNDED-CAP |

## UNBOUNDED-CAP repair list (capped, no totalCount) - money planes first

Severity key: MONEY-HIGH = money/settlement/escrow/ownership/financing/ancillary charge planes; MONEY-MED = compliance/contractor-financial adjacent; OPS = operational/perf/legal workflow/admin evidence; PORTAL = contractor self-service (protected-scope). Each needs count(*) for same WHERE + totalCount prop + recency ORDER BY confirmation.

| Severity | File | Table/surface | Query:line cap | Ordering | Repair note |
|---|---|---|---|---|---|
| MONEY-HIGH | app/(authenticated)/settlements/page.tsx | lines 155 | 23:100 | created_at desc ok | add count for settlement_statement_lines join statements same org; pass totalCount |
| MONEY-HIGH | app/(authenticated)/settlements/page.tsx | adjustments 172 | 25:100 | created_at desc ok | count settlement_adjustments same scope |
| MONEY-HIGH | app/(authenticated)/settlements/page.tsx | disputes 189 | 29:100 | created_at desc ok | count settlement_disputes join settlements |
| MONEY-HIGH | app/(authenticated)/settlements/page.tsx | linked tx 190 | 31:150 | tx_date desc,created_at desc ok | count ledger_transactions filtered settlement link |
| MONEY-HIGH | app/(authenticated)/settlements/page.tsx | exceptions 209 | 43:50 | created_at desc ok | count reconciliation_exceptions settlement/escrow |
| MONEY-HIGH | app/(authenticated)/escrow-reserves/page.tsx | interest periods 164 | 40:100 | period_end desc ok | count escrow_interest_periods join accounts |
| MONEY-HIGH | app/(authenticated)/escrow-reserves/page.tsx | treasury rates 165 | 39:50 | auction_date desc ok | count treasury_rate_records org |
| MONEY-HIGH | app/(authenticated)/escrow-reserves/page.tsx | reconciliations 168 | 41:50 | created_at desc ok | count reconciliation_records escrow ilike |
| MONEY-HIGH | app/(authenticated)/ownership-progress/page.tsx | installments 114 | 18:100 | purchase_schedule_id,installment_number NOT recency | add count; consider recency secondary sort or declare non-recency (footer claim would be false if totalCount added without recency) |
| MONEY-HIGH | app/(authenticated)/ownership-progress/page.tsx | payments 117 | 16:100 | payment_date desc,created_at desc ok | count purchase_payment_events org |
| MONEY-HIGH | app/(authenticated)/ownership-progress/page.tsx | title events 122 | 21:100 | created_at desc ok | count title_transfer_events org |
| MONEY-HIGH | app/(authenticated)/equipment-financing/page.tsx | acquisitions 121 | 21:100 | created_at desc ok | count equipment_acquisition_records org |
| MONEY-HIGH | app/(authenticated)/equipment-financing/page.tsx | schedules 125 | 22:100 | created_at desc ok | count purchase_schedules org |
| MONEY-HIGH | app/(authenticated)/equipment-financing/page.tsx | delinquencies 177 | 24:100 | event_date desc ok | count delinquency_events org |
| MONEY-HIGH | app/(authenticated)/equipment-financing/page.tsx | credit losses 178 | 25:100 | assessment_date desc ok | count equipment_credit_loss_assessments org |
| MONEY-HIGH | app/(authenticated)/equipment-financing/page.tsx | recoveries 179 | 26:100 | event_date desc ok | count repossession_recovery_events org |
| MONEY-HIGH | app/(authenticated)/ancillary-revenue/page.tsx | 9 tables 93-112 | 23,24,25,27,29,31-34,36,37,39:100 | mostly created_at/occurred_at desc; 22 category/name not capped | add counts per capped query (charge events, rentals, maintenance, enrollments, ifta, etc.); pass totalCount per DataTable |
| MONEY-MED | app/(authenticated)/equipment/page.tsx | assignments 78 | 18:100 | assigned_at desc ok | count equipment_assignments org |
| MONEY-MED | app/(authenticated)/compliance/page.tsx | many tables 98-212 | 25-38,70-73:10-100 | recency desc ok | add counts per list; several small caps (10/20/25/30) still silent when exceeded |
| MONEY-MED | app/(authenticated)/contractors/[id]/page.tsx | detail tables 112-149 | none | recency | CLEAN (no cap) |
| OPS | app/(authenticated)/reports/page.tsx | audit 86 | 28:100 | created_at desc ok | count audit_events with same filters |
| OPS | app/(authenticated)/integrations/page.tsx | batches 22 | 11:50 | created_at desc ok | count integration_import_batches |
| OPS | app/(authenticated)/integrations/page.tsx | rows 26 | 12:100 | created_at desc ok | count integration_import_rows |
| OPS | app/(authenticated)/integrations/page.tsx | mappings 32 | 13:100 | created_at desc ok | count integration_entity_mappings |
| OPS | app/(authenticated)/operating-kpis/page.tsx | alerts 77 | 36:50 | created_at desc ok | count kpi_alert_events |
| OPS | app/(authenticated)/operating-kpis/page.tsx | settlements 80 | 37:12 | period_end desc ok | count/top-N disclosure |
| OPS | app/(authenticated)/operating-kpis/page.tsx | disputes 81 | 38:12 | created_at desc ok | count/top-N disclosure |
| OPS | app/(authenticated)/operating-kpis/page.tsx | escrow 82 | 39:12 | legal_refund_due_date asc nulls last NOT recency | count + ordering not recency |
| OPS | app/(authenticated)/performance/operations/page.tsx | violations 179 | 35:80 | inspection_date desc ok | count |
| OPS | app/(authenticated)/performance/operations/page.tsx | telematics 184 | 41:80 | occurred_at desc ok | count |
| OPS | app/(authenticated)/performance/operations/page.tsx | loads 199 | 46:100 | offered_at desc ok | count |
| OPS | app/(authenticated)/performance/operations/page.tsx | equipment 203 | 54:80 | incident_date desc ok | count |
| OPS | app/(authenticated)/performance/operations/page.tsx | complaints 208 | 59:80 | complaint_date desc ok | count |
| OPS | app/(authenticated)/performance/operations/page.tsx | compliance 211 | 64:100 | due_at desc nulls last NOT recency | count + ordering not recency |
| OPS | app/(authenticated)/performance/operations/page.tsx | financial 216 | 69:100 | due_date desc ok | count |
| OPS | app/(authenticated)/performance/analytics/page.tsx | events 173 | 31:24 | severity then last_detected_at desc (mixed) | count/top-N disclosure |
| OPS | app/(authenticated)/performance/page.tsx | driver snapshots 439 | 436:60 | final_score asc NOT recency | count + ordering not recency |
| OPS | app/(authenticated)/performance/screening/page.tsx | statuses 63 | 23:120 | effective_from desc,created_at desc ok | count |
| OPS | app/(authenticated)/performance/screening/page.tsx | access 74 | 27:20 | created_at desc ok | count |
| OPS | app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx | events 124 | 41:20 | occurred_at desc ok | count |
| OPS | app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx | data quality 134 | 57:8 | created_at desc ok | count/top-N disclosure |
| OPS | app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx | unresolved 103 | 64:100 | document_identifier NOT recency | count + ordering not recency |
| OPS | app/(authenticated)/lease-agreements/page.tsx | assemblies 67 | 24:25 | created_at desc ok | count |
| OPS | app/(authenticated)/legal-documents/[templateId]/page.tsx | decisions 138 | 60:100 | decision_identifier NOT recency | count + ordering not recency |
| OPS | app/(authenticated)/legal-workflows/[workflowId]/page.tsx | events 198 | 77:30 | created_at desc ok | count |
| OPS | app/(authenticated)/legal-workflows/[workflowId]/page.tsx | dependencies 221 | 73:200 | document_identifier NOT recency | count + ordering not recency |
| PORTAL | app/portal/page.tsx | ifta 144 | 40:10 | created_at desc ok | count/top-N |
| PORTAL | app/portal/page.tsx | insurance 144 | 41:20 | created_at desc ok | count/top-N |
| PORTAL | app/portal/page.tsx | ifta events 148 | 42:50 | due_date nulls last,created_at desc mixed | count + ordering mixed |
| PORTAL | app/portal/page.tsx | elections 162 | 44:100 | created_at desc ok | count |
| PORTAL | app/portal/page.tsx | charges 163 | 49:100 | published_at desc ok | count |
| PORTAL | app/portal/page.tsx | rentals 164 | 50:100 | published_at desc ok | count |
| PORTAL | app/portal/page.tsx | maintenance 165 | 51:100 | created_at desc ok | count |
| PORTAL | app/portal/page.tsx | weekly financials 171 | 30:12 | week_start desc ok (period recency) | count/top-N |
| PORTAL | app/portal/page.tsx | settlements 187 | 29:52 | period_end desc ok | count |
| PORTAL | app/portal/page.tsx | documents 201 | 37:100 | created_at desc ok | count |
| PORTAL | app/portal/page.tsx | notices 205 | 39:20 | occurred_at desc ok | count |
| PORTAL | app/portal/performance/page.tsx | disputes 100 | 34:8 | created_at desc ok | count/top-N |

## Drift notes vs prior census (2026-12-28)

- Prior census (`census-interactive-table-and-server-caps-2026-12-28.md`) reported: "No prop for total organizational count... footer uses subset length..." and "Count propagated to table: no (no prop) / not found" universally. CURRENT: `InteractiveTable` supports `totalCount` and bounded footer/search/zero-state (component lines 43-118); `DataTable` passes `totalCount` (primitives line 52,69). This confirms repair-wave propagation for some surfaces.
- Repaired to CONTRACT-HELD (now have count+totalCount+recency): disputes, escrow transactions, settlements statements, contractors (applications/tasks/compliance/events), equipment (units, available), legal-documents (uploaded). These match the card's stated repaired batch (escrow, settlements, decisions, contractors, legal-documents, equipment) EXCEPT admin/decisions: decisions has totalCount+cap but ordering is `execution_blocking desc,responsible_approver,decision_identifier` (NOT recency) => CONTRACT-VIOLATION (footer claim false).
- Prior census worst-surface #4 (admin/decisions) called out count not propagated; now propagated but ordering contract fails - drift in defect class.
- New/remaining UNBOUNDED-CAP surfaces not in prior "direct InteractiveTable worst 4" but present as DataTable caps: settlements sub-tables, escrow rates/periods/reconciliations, equipment assignments, ownership-progress 3 tables, equipment-financing 5 tables, ancillary-revenue 9, compliance many, integrations 3, reports audit, operating-kpis 4, performance ops 7, performance page driver snapshots, screening 2, portal many. These were noted generically before; this census makes them line-precise.
- Component no longer has the "no total-count prop" genus; residual genus is producer-contract: (1) capped list without totalCount => silent subset, (2) totalCount passed but ORDER BY not recency => footer lies.

## Conservative notes

- DataTable promotes to InteractiveTable only when rows.length > 3; capped lists with <=3 rows currently render static (no footer) but defect reappears when rows grow. Verdicts above are based on the cap+contract, not current row count.
- "Recency-shaped" accepted where primary sort is a business time column DESC; ambiguous mixed sorts flagged as NOT recency.
- No product code changed. Evidence only.
