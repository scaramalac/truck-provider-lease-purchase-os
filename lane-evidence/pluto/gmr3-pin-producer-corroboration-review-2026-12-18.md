# PLUTO — GM-R3 pin-producer corroboration narrow factual review (2026-12-18)

Reviewer independence: Noe authored the corroboration; Pluto performs narrow non-author factual review. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. Evidence-only; no implementation, auditor v3, batch assembly, staging, landing, pin approval, or certification reliance.

```text
reviewed artifact: lane-evidence/noe/gmr3-pin-producer-rationale-corroboration-2026-12-18.md
corroboration canon commit claimed by Noe: 5c196b66
source file sha256 verified: tests/unit/admin-optimistic-concurrency.test.ts = 20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f
source file sha256 verified: tests/unit/rob-validation-guards-hardening.test.ts = 3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677
```

## Verdict: PASS with one non-blocking wording-precision note

No material factual error, overclaim, or prohibited generalization found. The corroboration is consistent with Pluto's restricted redesign specification because it is explicitly exact-corpus, exact-byte, exact-occurrence rationale evidence and expressly denies implementation, pin approval, auditor-v3 existence, and generalized numeric/write safety.

## Exact source-byte verification

### `tests/unit/admin-optimistic-concurrency.test.ts`

Verified exact current file sha256 matches the corroborated value.

The exact producer facts are accurate:

1. all `winnerIndex` producers in the file are `outcomes.findIndex((path) => path === successPath)`;
2. the only `loserIndex` producer is `winnerIndex === 0 ? 1 : 0` in the first concurrency test;
3. each relevant test asserts success-path cardinality and stale/terminal-path cardinality before dependent use;
4. the indexed receiver is the local `attempts` array in each test;
5. the eight pinned occurrences match the exact identities at lines 113, 118, 120, 130, 183, 239, 240, and 289;
6. no capability-string construction, dynamic import, reflective mutation, or prototype-key use appears in the inspected producers.

The values read or passed are ordinary fixture data: effectiveness notes, status, cancellation refund cents/method, completion notes, or the local attempt object supplied to `runAttempt`.

### `tests/unit/rob-validation-guards-hardening.test.ts`

Verified exact current file sha256 matches the corroborated value.

The exact fixture facts are accurate:

1. line 226 `[key]` occurs inside the `recordTaxComplianceFiling` `it.each` callback over fixed inline keys `contractorId`, `electionId`, and `serviceCatalogId`;
2. line 247 `base[key]` occurs inside the separate `upsertMaintenanceServiceOrder` `it.each` callback over fixed inline keys `contractorId`, `equipmentUnitId`, `electionId`, and `serviceProviderEntityId`;
3. none of those fixed keys is `constructor`, `prototype`, `__proto__`, a reflective capability name, process capability name, or import/module capability name;
4. `base` is a local object literal in the same test body;
5. the written value is exactly string literal `'not-a-uuid'` for deterministic invalid-UUID validation coverage.

## Wording-precision note — non-blocking

The sentence saying the pinned numeric reads “read ordinary data fields” is slightly compressed. Lines 118 and 120 retrieve the whole local attempt object and pass it to `runAttempt`; only other pinned occurrences directly read fields. A future revision could say “retrieve ordinary fixture objects or data fields,” but the current wording does not change the rationale or create a safety overclaim.

## Consistency with restricted redesign specification

Consistent. In particular, the corroboration:

- covers exactly the 10 occurrences required by the specification, no more;
- uses exact file hashes and exact occurrence positions;
- does not treat TypeScript numeric typing as runtime proof;
- does not claim numeric keys are generally safe;
- does not claim computed writes or object-literal computed keys are generally safe;
- explicitly invalidates itself on byte/producer/control-flow/position/count drift;
- explicitly preserves implementation-time repeat inspection and dual independent review;
- preserves auditor v1/v2 non-certification and the pending CTO restricted-redesign decision.

## Bottom line

The corroboration may be cited as exact-corpus producer-rationale evidence for the current immutable corpus shape. It is not implementation approval, final pin approval, auditor evidence, or certification evidence. Any byte or occurrence drift invalidates this review.
