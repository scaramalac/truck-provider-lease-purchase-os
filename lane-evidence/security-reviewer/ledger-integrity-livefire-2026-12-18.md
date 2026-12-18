# Security-Reviewer — double-entry ledger integrity live-fire (2026-12-18)

**Verdict: PASS — ledger integrity is database-enforced, append-only, period-governed, and unreachable by request-runtime roles; seeded estate is internally coherent.**

Same scratch scope caveats as the RLS files: scratch-composed bytes (trio + hash-only dependency, not the final batch candidate; migration chain identical, 244/244 + full seed on `sec_v3_review` scratch DB).

## Estate coherence (seeded state, 341 journal entries / 1020 lines)

| invariant | result |
|---|---|
| entries with sum(debit) != sum(credit) | 0 |
| negative debit/credit lines | 0 |
| lines with both sides nonzero | 0 |
| lines with both sides zero | 0 |
| orphan lines (no parent entry) | 0 |

## Enforcement architecture verified present

- `enforce_journal_balance_trigger` on journal_lines; `enforce_journal_entry_balance` function exists
- `prevent_posted_journal_entry_mutation_trigger` + `prevent_posted_journal_line_insert/update_delete` — append-only for posted entries
- `enforce_journal_period_open_trigger` — closed-period protection
- `enforce_journal_line_legal_entity` — entity-boundary enforcement
- per-line sign check constraints

## Adversarial live-fire probes

| probe | result | verdict |
|---|---|---|
| management runtime role, org GUC, SELECT posted journal entry | **0 rows — direct table invisible to request-runtime roles** | PASS (defense-in-depth: governed-function access only) |
| management runtime role, UPDATE posted entry | UPDATE 0 (unreachable) | PASS |
| management runtime role, INSERT line into posted entry | blocked — `enforce_journal_line_legal_entity` RAISE | PASS |
| **superuser** UPDATE posted entry | blocked — `prevent_posted_journal_entry_mutation` RAISE | PASS (even migration-owner-class cannot mutate posted entries) |
| superuser INSERT draft entry without governed period context | blocked — `enforce_journal_period_open` RAISE | PASS (positive governance: entries only via governed posting path) |

The strongest evidence shape: enforcement is not merely negative (tamper blocked) but positive — even a superuser cannot create a journal entry outside the governed posting machinery in a casually-formed probe. Combined with the RLS matrix (direct tables invisible to runtime roles), the ledger write path is reachable only through governed functions by construction.

## Non-claims

Balance-trigger firing inside the governed posting path not re-proven here (no draft entries exist in the seeded estate and drafts cannot be casually created — itself evidence); UAT mutation-class evidence covers the governed-path behaviors. Single-database scratch execution; binding evidence remains the pinned run.
