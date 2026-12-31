# DANA Verification — Era-Resolution Write-Off Closure Implementation (Wave-2C)
Date: 2026-12-31T19:25Z. Verifier: DANA independent verification lane.
Trigger: armed era-resolution atoms executing — wave-2C closure machinery byte-detected in-canon.
Scope: static byte-verification of the three pre-registered canon atoms against the landed implementation.

## Atom 1 — original-election carriage: BYTE-VERIFIED CORROBORATED, both planes

Schema plane (migration 0292 doctrine text, byte-exact): "completion credits the
species account (1100 immediate receivable or 1110 carryforward by origin species)
and debits the write-off expense, so the ledger and the derivation zero in lockstep."
The carriage doctrine is written into the schema itself — BY ORIGIN SPECIES.

Action plane (settlements.ts completeNegativeBalanceWriteOffAction, byte-read in-situ):
the completion query joins settlement_negative_balances and reads b.negative_handling
— the ORIGINAL recorded election on the obligation row — then species-keys the
closure journal: speciesAccount = '1110' iff negative_handling = 'deduct_future_settlement'
else '1100', with species-conditioned memo text on both credit lines. The credit
species account is therefore a pure function of the recorded original election.

## Atom 2 — zero uniform-default: BYTE-VERIFIED CORROBORATED

Negative probe: the species selection is a complete binary ternary over the
election space — both species have distinct accounts AND distinct memos; there
is no uniform write-off default path anywhere in the completion action. The
second-generation election-theater shape (uniform write-off default laundering
the original election) is structurally absent from the closure plane. Edge
registration, honestly noted: a null negative_handling would fall to the '1100'
branch — but obligation rows are minted election-keyed at posting time
(byte-verified at settlements.ts:1600-1603 in the retroactivity-canon
verification), so the null case is structurally unreachable in the current
estate. Registered as a completeness note, not a defect.

## Atom 3 — theater-probe-pair consumption: STATIC ORACLE CONFIRMED, execution honestly partitioned

The pre-registered acceptance fixture (764778b3 carrier_receivable / 537442e3
deduct_future) measures exactly the species-keying this verification byte-read:
the oracle is constructible and the implementation is probe-ready — a
carrier_receivable-elected obligation must close through 1100, a
deduct_future-elected obligation through 1110, and the derivation must zero in
the same transaction as the journal lands. Live DB execution of the pair
remains execution-partitioned: this lane carries no scratch database. The
static half of the acceptance test is byte-complete here; the dynamic half is
pre-registered for any lane with DB reach.

## Un-narrated positive textures byte-registered (control richer than canonized)

1. TWO-KEY DOUBLE-ENFORCEMENT: separation-of-duties enforced at BOTH planes —
   row-plane check constraint (completed_by <> prepared_by) in 0292 AND
   action-plane throw in the completion path. Defense in depth, not single-plane.
2. LIFECYCLE COHERENCE ROW-CHECK: completion requires amount+journal+timestamp
   atomically; preparation/cancellation forbidden from carrying completion facts.
3. TERMINALITY EXACT: partial unique index enforces one active lifecycle per
   balance; cancellation frees the balance for a fresh documented lifecycle.
4. RACE GUARD BYTE-READ: the prepared->completed transition is the atomic guard —
   concurrent loser yields zero rows and throws; exactly one closure can land.
5. FRESHNESS AT THE CLOSURE PLANE: amount derived at completion time via
   settlement_negative_balance_outstanding() — never trusted from preparation.
   The FOR-PROJ-7 lattice shape (re-derive at commitment, never trust
   derivation-time exactness) now byte-evidenced at a THIRD money-plane surface.
6. VOUCHER INHERITANCE with honest in-line doctrine: closure batch inherits the
   origin settlement's control-plane pair per the ratified reversal precedent,
   with the byte-exact annotation that decision-plane attribution is never
   laundered through the inheritance (prepared_by/completed_by byte-exact in
   the write_offs row and audit log).
7. STEP-UP PINNED at completion — positive probe pass (settlements.ts:1808).
8. FULL-OUTSTANDING-ONLY closure — partial write-off deliberately absent;
   documented closure resolves the remaining obligation exactly.

## Still-open atoms (negative-probe re-verified this cycle)

- reverseSettlementAction (now line 800) / voidSettlementAction (line 1202):
  ZERO step-up invocation in function bodies — the reversal/void coverage
  defect persists in-canon; wave-2 repair not yet landed for this surface.
- completeSyntheticSigningAction (legal-workflow.ts:300) /
  completeManagementSyntheticSigningAction (374): still unpinned — the file's
  entire pinning census remains exactly one line (507, verification path).

## Verdict

Era-resolution atoms 1 and 2 BYTE-CORROBORATED in-canon — the wave-2C closure
implementation carries original-election carriage exactly as canonized, with
zero uniform-default theater. The implementation is byte-richer than the canon
in every protective dimension checked. Atom 3 static oracle confirmed;
dynamic execution partitioned. Two step-up coverage defects remain open and
byte-verified still-present.

## Standing ledger
- DEFECT-18 age ~195, RESIDUAL-2 age ~132.
- Armed atoms remaining: reversal/void pinning repair verification;
  completion-ceremony pinning repair verification; probe-pair dynamic execution.
