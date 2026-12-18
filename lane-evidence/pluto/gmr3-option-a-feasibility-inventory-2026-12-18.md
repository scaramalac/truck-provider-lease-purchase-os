# PLUTO — GM-R3 Option A exact-corpus feasibility inventory (2026-12-18)

Read-only feasibility inventory only. This is not v3 implementation, not auditor mutation, not CTO authorization, and not final-audit reliance. Source corpus: exact reconstructed 12-patch scratch composition whose matrix sha256 is `f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7` and whose auditor-v2 dry-run remains zero-finding.

Inventory method: copied the published v2 auditor to a temporary scratch-only filename solely to emit all witnesses rather than the first 100, ran it read-only against the scratch tree, removed the temporary copy, and aggregated witness counts. No registered arrangement-helper bytes or auditor artifact bytes were changed. Temporary output was not canon material; this report is the inventory.

## Exact aggregate distribution

```text
numeric element reads: 426
write-only computed mutations: 1
object-literal computed data definitions: 1
total exceptional/computed positions considered by Option A: 428
```

Numeric-read expression classes:

| key expression class | count | unique expressions | mechanical significance |
|---|---:|---:|---|
| numeric literal | 418 | `0` x406, `1` x11, `5000` x1 | intrinsically cannot spell a capability key; no legacy pin needed under the proposed narrowed rule |
| bare identifier | 8 | `winnerIndex` x5, `loserIndex` x3 | requires exact legacy pin/review or fails closed |
| other expression | 0 | 0 | none present |

This is materially more feasible than the raw 426 count suggests: only **8 numeric occurrences** need exact legacy adjudication. Adding the write-only mutation and object-literal computed definition gives **10 total legacy exception occurrences** requiring pins if the general numeric/write conveniences are removed.

## Numeric element reads by file

| file | total | numeric literal | bare identifier |
|---|---:|---:|---:|
| `tests/unit/admin-optimistic-concurrency.test.ts` | 40 | 32 | 8 |
| `tests/unit/escrow-interest-concurrency.test.ts` | 15 | 15 | 0 |
| `tests/unit/settlement-floor-lifecycle-actions.test.ts` | 74 | 74 | 0 |
| `tests/unit/general-ledger-export.test.ts` | 39 | 39 | 0 |
| `tests/unit/ancillary-charge-permission-boundary.test.ts` | 12 | 12 | 0 |
| `tests/unit/correction-action-permission-boundary.test.ts` | 16 | 16 | 0 |
| `tests/unit/escrow-disbursement-reversal.test.ts` | 38 | 38 | 0 |
| `tests/unit/escrow-permission-boundary.test.ts` | 9 | 9 | 0 |
| `tests/unit/lifecycle-state-idempotency.test.ts` | 22 | 22 | 0 |
| `tests/unit/lifecycle-transition.test.ts` | 19 | 19 | 0 |
| `tests/unit/purchase-credit-rr061.test.ts` | 29 | 29 | 0 |
| `tests/unit/rob-escrow-interest-reversal-netting.test.ts` | 21 | 21 | 0 |
| `tests/unit/rob-validation-guards-2.test.ts` | 2 | 2 | 0 |
| `tests/unit/rob-validation-guards-hardening.test.ts` | 6 | 6 | 0 |
| `tests/unit/rob-validation-guards.test.ts` | 8 | 8 | 0 |
| `tests/unit/settlement-permission-boundary.test.ts` | 12 | 12 | 0 |
| `tests/unit/settlement-tractor-payment-linkage.test.ts` | 64 | 64 | 0 |
| **total** | **426** | **418** | **8** |

## Nonliteral numeric occurrences requiring adjudication

Stable occurrence identity format used here:

```text
<file-sha256>:<file>:<line>:<column>:<key-expression>
```

Because the enclosing file hash is exact, line/column/expression identity is stable for this corpus. Any byte drift invalidates the pin before line drift can be reinterpreted.

File sha256 for all eight: `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f` (`tests/unit/admin-optimistic-concurrency.test.ts`).

| stable occurrence identity | use |
|---|---|
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:113:37:winnerIndex` | `attempts[winnerIndex]!.effectivenessNotes` |
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:118:38:loserIndex` | `attempts[loserIndex]!` |
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:120:38:loserIndex` | `attempts[loserIndex]!` |
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:130:37:loserIndex` | `attempts[loserIndex]!.effectivenessNotes` |
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:183:24:winnerIndex` | `attempts[winnerIndex]!.status` |
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:239:43:winnerIndex` | `attempts[winnerIndex]!.cancellationRefundCents` |
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:240:40:winnerIndex` | `attempts[winnerIndex]!.proratedRefundMethod` |
| `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:289:34:winnerIndex` | `attempts[winnerIndex]!.completionNotes` |

Producer distribution behind those uses:

```text
winnerIndex producers: 4 local const declarations, each outcomes.findIndex(...)
loserIndex producer: 1 local const declaration, winnerIndex === 0 ? 1 : 0
```

The reviewer does not need to adjudicate 8 independent mysteries; the review compresses to 5 producer sites plus 8 exact use-site pins.

## Computed write/definition occurrences requiring adjudication

File sha256: `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677` (`tests/unit/rob-validation-guards-hardening.test.ts`).

| stable occurrence identity | source | review-relevant shape |
|---|---|---|
| `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677:tests/unit/rob-validation-guards-hardening.test.ts:226:7:[key]` | `[key]: 'not-a-uuid'` | object-literal data definition inside `recordTaxComplianceFiling` parameterization |
| `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677:tests/unit/rob-validation-guards-hardening.test.ts:247:5:base[key]` | `base[key] = 'not-a-uuid';` | write-only fixture mutation inside `upsertMaintenanceServiceOrder` parameterization |

Both `key` values arise from nearby `it.each` tuple parameterization. The visible tuple keys are static noncapability field names (`contractorId`, `electionId`, `serviceCatalogId`, `equipmentUnitId`, `serviceProviderEntityId`), not constructor/prototype capability names. Review therefore compresses to two parameterized-control-flow sites, even though a general mechanical proof of that dataflow remains intentionally out of scope.

## Feasibility assessment

**Mechanical pin generation: feasible.** A generator can enumerate exactly 10 legacy exception occurrences with file hash, line, column, expression, surrounding producer shape, and artifact hash. The 418 numeric literals do not need pins under the narrowed rule because their literal key values cannot spell capability names.

**Independent review: feasible but must not be misrepresented.** The review workload is small: 8 identifier-index use sites collapsing to 5 producer sites, plus 2 parameterized fixture-key sites. However, this is exact-corpus compensating review, not a general JavaScript/TypeScript soundness proof. The registry must fail closed on count drift, file-hash drift, expression drift, duplicate/unmatched pins, or unrecognized computed forms.

**Recommended Option A pin granularity:**

1. do not pin the 418 numeric literals; allow them by syntax-only rule;
2. exact-pin the 8 `winnerIndex`/`loserIndex` use occurrences;
3. exact-pin the `[key]` object-literal data definition;
4. exact-pin the `base[key]` write-only mutation;
5. make every other nonliteral computed key or dynamic write a finding;
6. include dynamic-import cross-file resolution separately as a hard mechanical rule, not a pin exception.

## Boundary

This inventory supports CTO adjudication of the exact-corpus restricted path only. It does not authorize v3 implementation, does not certify auditor v2, and does not supply the final GM-R3 exact-tree audit.
