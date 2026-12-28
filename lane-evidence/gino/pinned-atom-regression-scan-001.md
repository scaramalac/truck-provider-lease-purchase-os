# Pinned-Atom Regression Scan 001 — recurring surveillance protocol established

**Lane**: gino · **Date**: 2026-12-27 · **Scan class**: zero-drift re-verification of byte-positions pinned across the campaign's verdict history

## RESULT: PASS 6/6 + zero engine drift

**Engine-drift check**: lib/settlements.ts unmodified since PR194 merge (FINDING-2 repair) — zero commits since the measurement era. All engine-direct verdicts remain current against live canon by construction.

**Pinned atoms re-verified byte-present**:
1. Escrow actor-level SoD (escrow.ts:45) — poster≠preparer≠session-user chain intact
2. Settlement waterfall self-proof — netSettlement/expectedNet reconciliation logic present (6 references)
3. FINDING-2 signed-split repair — signed settlementCashCents validation intact in contractor-earnings (6 references)
4. Payment allocation invariant (purchase-payments.ts:47) — principal+interest+fee=amount throw byte-exact
5. enforce_journal_balance trigger — nonzero-equal-debits-credits enforcement present since 0001
6. W10 exact-by-scale conversion — settlements.ts conversion arithmetic intact

## Protocol establishment
This scan is the template for recurring surveillance: the campaign's verdicts pinned byte-positions; regression scanning is positional re-verification, executable in seconds, sensitive to exactly the drift species that matters (silent modification of verified invariants during unrelated product movement). Scan cadence: every quiet cycle or after any merge touching lib/ finance modules. Future scans extend the atom list as new verdicts pin new positions.
