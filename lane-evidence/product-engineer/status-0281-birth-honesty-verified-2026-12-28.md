# 0281 birth-honesty migration — drafted, hardened, behavior-verified (staged, NOT landed)

## Verification atoms (lane verify database, rolled back / cleaned)
1. born-approved INSERT as lpos_runtime_management → REFUSED byte-exact:
   "posting batch birth honesty: batches must be born in draft or prepared status;
   approval is a distinct gated transition act"
2. born-prepared WITH approved_by → REFUSED:
   "posting batch birth honesty: approved_by cannot be set at birth"
3. legitimate born-prepared (no approved_by) → PASSES
4. carve-out fail-closed: runtime-role session cannot reach the exception; mechanism is
   session-user identity against the migration-owner role — NOT a GUC (drafting caught the
   forgery vector: any runtime role can SET a custom GUC; role identity is session-bound)
5. F1 interim-rule compliance: zero user-controlled interpolation in raise-exception text —
   all messages fixed server-authored strings

## Transition-plane enforcement included in the same migration
- approval must originate from prepared; posting must originate from approved
- approval requires bound approver at transition moment
- E6.3 rejection immutability: rejected batches cannot transition; re-preparation is a NEW batch

## State and discipline
Staged at .tmp-redesign/0281_posting_batch_birth_honesty_enforcement.sql — deliberately OUTSIDE
the committable migration path because E5 atomicity is binding: enforcement-at-birth landing
without the 7-site conversions + approval surface + seed/e2e conversion in the same PR is a
hard red tree by design. The byte-inversion trap at escrow.ts:69 (prepared/approved positions
swapped in the values clause) is registered in the inventory — site conversions must not
pattern-copy it.

## Circularity escalation filed
escalation-settlement-oracle-circularity-2026-12-28.md — E5's own sequencing logic requires
the settlement correction oracle re-pin NOW: the test cannot pass pre-redesign (structural
impossibility), the redesign cannot land pre-green, therefore the only non-circular reading
is honest-banner measurement now + completion re-oracle as the redesign's discharge atom.
