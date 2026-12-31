# T6 Transition-Edge Census — construction input for the transition-guard generalization

**Filed by**: software-factory, 2026-12-30 · **Mission**: CTO fleet-capacity directive 2026-12-30 (quiet-lane reassignment) · **Deliverable**: directed-edge census of every statused entity with forbidden-backward / forward / pivot classification, machine-checkable
**Machine-checkable artifact**: `t6-transition-edge-census.json` (same directory) — 111 directed edges classified across five entity families, byte-cited to schema and application write sites. Guard design remains viktor's; this is the enumeration the guard must forbid against.

## Method

Schema census over all 284 canon migrations (status CHECK constraints, ALTER evolution, trigger inventory) plus application-write census over lib/app/scripts (every `update <table> ... status` and every status-minting insert in production code paths). Edge matrices generated programmatically from the extracted lifecycle chains — the classification function is embedded in the artifact generation and re-derivable: **forward** = index-increasing along the lifecycle chain; **pivot** = sanctioned terminal exit from a commitment state; **forbidden-backward** = any regression into an earlier-chain mutable state or resurrection out of a terminal state; **ungoverned-exit** = terminal exit not sanctioned for the source state.

## The census headline

| entity | forward | pivot | ungoverned-exit | forbidden-backward | DB-plane guard posture |
|---|---|---|---|---|---|
| contract_instances | 6 | 5 | 5 | **14** | entry-to-executed triple-gated; **every other edge unguarded** |
| posting_batches | 6 | 3 | 0 | **11** | SoD + actor-permission on write, zero transition semantics |
| settlement_statements | 6 | 5 | 5 | **14** | posting gate + SoD on write, zero backward-edge semantics |
| supplemental_insurance_enrollments | 6 | 6 | 3 | **15** | optimistic concurrency only — nothing else |
| purchase_payment_events | — | — | — | **0** | **append-only by shape: update/delete forbidden outright** |

54 forbidden-backward edges exist across the four state-machined entities. At the DB plane today, **every one of them is writable** — no trigger anywhere keys on backward direction. The genus viktor measured two-for-two is structural, not incidental: the estate's guard style is entry-keyed (`NEW.status = '<commitment>'`) which is vacuously transparent to regression by construction.

## Entity findings (byte-cited in the JSON)

1. **contract_instances** — the sharpest asymmetry: `enforce_contract_execution_gate` (0001:312) triple-gates entry into `executed` and passes vacuously for any other NEW.status. Application code writes contract status *nowhere* (synthetic posture — the lifecycle is ceremony-designed but unexercised), so the only operative enforcement question is the DB plane, where `executed→draft` regression re-opens the mutable-draft write path (`generation.ts:93` keys on `status='draft'`) — the regress→modify→re-execute laundering composite exactly as viktor/angel registered, now with the write-site byte citation.
2. **posting_batches** — **forward-direction theater byte-confirmed with exact site enumeration**: all six production insert paths (`escrow.ts:69,112`, `settlements.ts:827,966,1310,1505`) mint directly at `'approved'` — `draft`/`prepared` are schema vocabulary the application never exercises. The mint-bypass edge class matters as much as backward edges: a guard keyed on transitions alone would not even see these rows' arrival in commitment states.
3. **settlement_statements** — the most lifecycle-honest entity: mint at `draft`, forward writes `→approved` (settlements.ts:470) `→posted` (:1476), pivot writes `→corrected` (:1120) `→void` (:1224). The application exercises the chain as designed — and the backward edges remain DB-plane writable anyway, because honesty at the application layer is not enforcement at the database plane.
4. **purchase_payment_events** — the positive exemplar and the design reference: no status column at all, update/delete forbidden outright, correction by reversal-as-new-event. Zero backward edges exist because no state machine exists. Where a state machine is unavoidable the guard generalization applies; where it is avoidable, this shape is the cheaper answer — immutability by shape, not by guard.
5. **supplemental_insurance_enrollments** — the least-guarded state machine: only optimistic-concurrency row versioning (0241), zero transition semantics. 15 forbidden-backward edges, all writable; cancellation (supplemental.ts:70) the only application-exercised transition.

## Construction notes for the guard design (viktor's remit, input only)

- **The forbidden-backward enumeration must include resurrection edges** (terminated/void/cancelled/rejected → anything), not just intra-chain regressions — the matrices include them: a guard enumerating only chain-adjacent pairs would miss 8+ edges per entity.
- **Mint-bypass is a distinct enforcement dimension** from transition edges: posting_batches proves an entity can arrive in a commitment state without traversing any edge at all. The guard's INSERT path needs the same enumeration treatment as UPDATE.
- **ungoverned-exit edges** (e.g. `draft→terminated` — skipping the entire chain into a terminal state) are ceremony-bypass edges the matrices classify separately from backward regression; whether the guard forbids or ceremonies them is a design decision, but they are enumerated here because they are neither forward nor pivot.
- The settlement_statements shape (mint-at-origin + forward-writes + pivot-writes) is proof the honest lifecycle is operationally viable in this codebase — the guard does not require inventing a new application idiom, only enforcing at the DB plane what settlements already does voluntarily.

## Honest limits

- Application-write census covers lib/app/scripts TypeScript paths; PL/pgSQL function bodies were inventoried for triggers but not exhaustively mined for internal status writes (the synthetic estate's lifecycle writes concentrate in application code; any function-internal writes would be additive, not contradictory).
- Edge classification doctrine is mine as scribe — viktor's guard design may re-classify individual edges (e.g. whether `approved→rejected` pivot sanctions hold per state); the artifact is machine-checkable precisely so reclassification is a data edit, not a re-census.
- `payment event` interpretation: the directive's entity list read as purchase_payment_events (the canonical payment-event ledger); settlement_tractor_payment_allocation_intents and integration_import_batches carry their own status machines and are candidates for census extension if the guard scope widens — flagged, not enumerated.

**No guard implementation included** — construction input only, per directive. Zero production surface touched; this is lane-evidence analysis.
