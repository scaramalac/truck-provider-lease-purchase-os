# NOE — GM-R3 exact-pin producer rationale corroboration (2026-12-18)

Evidence-only design corroboration. This does not implement auditor v3, authorize implementation, certify GM-R3, assemble/stage/land, or approve pins for a final candidate. It supplements Noe's specification review by independently inspecting the local producers for the 10 exact occurrence identities in Pluto's restricted-redesign specification.

## Verdict: producer rationales corroborated for the current corpus shape

### Numeric element-read pins in `tests/unit/admin-optimistic-concurrency.test.ts`

File sha256 named by Pluto inventory/specification: `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f`.

Independent source inspection confirms:

1. every `winnerIndex` producer is `outcomes.findIndex((path) => path === successPath)`;
2. `findIndex` is the built-in array numeric index producer, not attacker-controlled object construction;
3. immediately before use, the tests assert exactly one success path and/or terminal-path cardinality, so winner index is a normal array index in the exact test control flow;
4. where present, `loserIndex` is exactly `winnerIndex === 0 ? 1 : 0`, therefore also a numeric array index;
5. the pinned reads index only the local `attempts` tuple/array and read ordinary data fields such as status, notes, refund cents/method, or completion notes;
6. no capability-string construction, object injection, dynamic import, reflective mutation, or prototype-key use appears in these producers.

This corroborates the 8 exact pinned occurrences at lines 113, 118, 120, 130, 183, 239, 240, and 289 as numeric data indexing in the immutable current corpus. It does not generalize to any other numeric-looking TypeScript expression.

### Computed fixture pins in `tests/unit/rob-validation-guards-hardening.test.ts`

File sha256 named by Pluto inventory/specification: `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677`.

Independent source inspection confirms:

1. the `[key]` object-literal occurrence at line 226 is inside `it.each` over a fixed inline array whose keys are `contractorId`, `electionId`, and `serviceCatalogId`;
2. the `base[key]` write at line 247 is inside a separate `it.each` over a fixed inline array whose keys are `contractorId`, `equipmentUnitId`, `electionId`, and `serviceProviderEntityId`;
3. both key sets are finite ordinary form-field names, none spell or construct `constructor`, `prototype`, `__proto__`, reflective capability names, process capability names, or import/module capability names;
4. `base` is a local plain object literal initialized with ordinary string fields in the same test body;
5. the write value is the string literal `'not-a-uuid'` and the purpose is deterministic invalid-UUID validation coverage.

This corroborates the 2 exact computed fixture pins as finite legacy data-fixture conveniences in the immutable current corpus. It does not imply write-only or primitive writes are safe generally.

## Binding restrictions

1. This is producer-rationale corroboration only for exact current file bytes and exact occurrence identities.
2. Any byte, producer, array literal, control-flow, position, path, or count drift invalidates this corroboration.
3. Implementation-time reviewers must repeat this inspection against final candidate bytes; this artifact does not replace dual independent implementation review.
4. Auditor v1/v2 remain non-certifying; no auditor v3 exists.
5. CTO must still choose the restricted exact-corpus redesign path or reject/reopen the compensating-control design.
