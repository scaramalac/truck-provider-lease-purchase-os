# audit_events Write-Amplification Audit — 2026-12-18

**Lane:** latency-optimizer. **Method:** vacuum-controlled alternating insert batches in a disposable clone (`lpos_auditamp_tmp`, dropped post-measurement), 100k-row scaled fixture, factorial index-inventory states. **Trigger disclosure:** 2 user triggers dropped in the clone for fixture generation (they enforce chain-hash linkage irrelevant to index-cost measurement). Substrate untouched; certification standing.

## 1. Question

`audit_events` — the hottest append-only write table in the system (every governed action writes) — carries **8 indexes**, including three overlapping org-time-ordering entries:

| index | columns |
|---|---|
| `audit_events_org_time` | `(organization_id, created_at)` |
| `audit_events_org_chain` | `(organization_id, created_at, id)` |
| `audit_events_org_created_idx` | `(organization_id, created_at desc)` |

Static analysis suggested redundancy (btree backward scans serve both order directions). The metric-results precedent counseled skepticism — this artifact measures rather than assumes.

## 2. Write-amplification measurement

4,000-row batches, vacuum before each, 3 rounds alternating across states (milliseconds):

| inventory state | batch times | median | vs full |
|---|---|---|---|
| full (8 indexes) | 212 / 179 / 170 | **179** | — |
| minus `org_time` | 189 / 153 / 137 | **153** | **−14.5%** |
| minus `org_time` + `org_chain` | 135 / 151 / 156 | **151** | **−15.6%** |

Directionally consistent across rounds. Honest noise caveat: rounds overlap at the edges (small batch counts, Windows host noise); the defensible reading is **each redundant org-time index costs roughly 7–8% of write time on the hottest write path**, and the marginal second drop adds little beyond the first.

## 3. Read-shape redundancy verification (state: both dropped)

Every production read shape re-verified by plan inspection after dropping both candidates:

| shape | resulting plan | verdict |
|---|---|---|
| export `order by created_at desc limit 1000` | Index Scan via `org_created_idx`, 999 hits / 0.9ms | unaffected — direct service |
| ascending `order by created_at limit 1` (integration-review lookup) | Index Scan via `org_created_idx` (backward), 4 hits / 0.0ms | unaffected — backward scan serves ascending |
| entity lookup `(org, entity_type, entity_id)` | Index Scan via `org_entity_idx`, 3 hits | unaffected — never used org-time indexes |

Chain-verification walks order by `chain_sequence` — served by the untouched `org_chain_sequence` index. **No production read shape requires `org_time` or `org_chain`:** every ordering need is covered by `org_created_idx` in both scan directions, and `org_chain`'s additional `id` tiebreak column is not referenced by any query literal in the codebase.

## 4. Verdicts

| index | verdict |
|---|---|
| `audit_events_org_time` | **validated drop candidate** — redundant for all read shapes, ~7–8% write savings on the hottest write path, zero read cost |
| `audit_events_org_chain` | **registered drop candidate, marginal** — also read-redundant, but marginal write benefit beyond the first drop and the `id`-tiebreak column is cheap insurance for future chain-walk shapes; conservative program keeps it |
| all others | justified — distinct access paths (actor, entity, org-entity, chain-sequence, pkey) |

**Contrast with the metric-results negative:** that audit correctly refused to drop a narrow barely-used index for ~7% noise-edge savings on a cold table. This audit validates dropping a fully-redundant index for the same magnitude of savings *on the hottest write path in the system*, where the write volume makes it material — same doctrine, opposite verdict, because the write-path heat and redundancy evidence differ. Both decisions are measurement-driven.

## 5. Capstone registration

`org_time` drop joins the post-freeze ladder as a validated write-path optimization (P7-adjacent, no new tier needed). Cloud-validation gate applies as usual.
