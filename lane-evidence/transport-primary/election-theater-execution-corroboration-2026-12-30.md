# Election-theater execution corroboration — deduct_future_settlement posts byte-identical journal, two-plane census complete

**Lane**: transport-primary — continuous verification, corroboration arc closing F1 of negative-settlement-election-regime-verification-2026-12-30.md
**Date**: 2026-12-30 — evidence-only, zero product-code changes
**Subject**: execution test of whether the deduct_future_settlement election produces ANY divergent machine behavior vs carrier_receivable
**Probe estate**: contractor C3 (`ae3f4dbb-...`), second negative statement `134a6efb-1097-4778-8986-ae03b8b1475a` (period 2027-03-16..22), identical arithmetic shape to the carrier_receivable probe (net exactly −59102, comp 77000, ded 136102)

## Arrangement honesty

Same estate as the parent measurement: C3 fixture-arranged (mirrored program option + contract snapshot), genuine UI lifecycle, real MFA step-up ceremonies. Identical deduction composition deliberate — the two probes differ ONLY in the election value, making the byte-comparison decisive: any behavioral divergence anywhere would be attributable to the election alone.

## Execution atoms — THEATER EXECUTION-PROVEN

Full genuine lifecycle for the deduct_future_settlement probe: freight Mar 17 ($1,000.00 linehaul, genuine UI) → draft Mar 16-22 with identical deduction composition → controller approval with `deduct_future_settlement` election (MFA step-up ceremony) → accounting posting (MFA step-up ceremony).

1. **Draft arithmetic byte-identical to the carrier_receivable probe**: net exactly −59102, comp 77000, ded 136102 — the two probes differ ONLY in election value, as designed.
2. **Election persisted byte-exact**: `negative_handling='deduct_future_settlement'` on the approved statement.
3. **Posting executed** — journal `537442e3-a157-4dfa-a07e-6dc3cf46f8e8`.
4. **DECISIVE byte-comparison** — the deduct_future journal is byte-identical to the carrier_receivable journal (`764778b3-...`) in every column: same three accounts, same amounts, same memos:
   - `Contractor compensation expense` dr 770.00 — memo "Contractor compensation and credits"
   - `Contractor deductions clearing` cr 1361.02 — memo "Other authorized contractor deductions clearing"
   - **`Contractor receivable` dr 591.02 — memo "Negative settlement contractor receivable"**
   
   The deepest texture: under an election whose stated meaning is *recover from future settlements*, the ledger writes a memo naming **the other election's semantics** — "contractor receivable". The crystallization doesn't merely ignore the election; it actively contradicts it in narration. Journal balanced identically (dr 1361.02 = cr 1361.02).
5. **F2 replication exact**: reconciliation rows replicate byte-for-byte — `settlement_journal_control` src 770.00 vs ledger 1361.02, variance exactly |net|, status hardcoded `matched` — the hardcoded-compliance texture is not incidental to one statement but systematic across the negative regime.
6. **Zero divergence anywhere**: statements table rows identical in every money column; no side-effect rows of any species distinguish the two lifecycles (no future-deduction staging, no receivable-scheduling, nothing).

## Harness/infrastructure notes

Execution cost was dominated by host degradation (dev-compile application-code times reaching 9.8min for `/settlements`); harness lessons canonized: `waitForURL` predicates must require URL *change* not merely param presence (pre-existing search params trivially satisfy naive predicates); dev-overlay click interception needs force-click fallback; the OTP step-up racing-poison species re-observed and the step-reset mitigation remains effective.

## Two-plane static census (complete, byte-verified)

The election-value census spans both enforcement planes:

- **Application plane**: `deduct_future_settlement` appears exactly three times in the codebase — the approval gate (lib/actions/settlements.ts:461), the doctrine comment (lib/settlements.ts:239), the form option (page.tsx:158). Zero downstream consumption.
- **Database plane**: `negative_handling` appears in exactly ONE migration (0040:9) — the column definition itself. Zero triggers, zero validators, zero enforcement functions reference the column across the entire migration chain. Unlike the purchase-credit resolution lattice (which deadlocked at the DB validator plane), the negative-election plane has no DB-layer semantics at all.
- **Posting anatomy** (settlements.ts:1449-1450): payable `Math.max(0, net)` / receivable `Math.max(0, -net)` — mutually exclusive by sign, **unconditional on election value**.

The static proof is total: no plane exists where the election value could alter machine behavior. The execution corroboration tests the one thing static analysis cannot — that the runtime doesn't diverge through some uncensused channel.

## Fleet position

F1 of the parent artifact is now closed at both planes: static census total (application + database), execution corroboration decisive (byte-identical crystallization). The negative-handling election is enforcement-real at the approval gate and theater everywhere downstream — the genus's purest instance yet measured: the ceremony is enforced, the substance does not exist. Combined with compliance's payment-deadline decorativeness registration (same day, adjacent genus), the transport money-plane now carries two execution-proven instances of reliance-creating narration unbacked by machinery. Money-plane inversions remain zero — every cent in both negative statements is exactly accounted; the findings are governance-semantic. Sentinel posture continues on the repair wave.
