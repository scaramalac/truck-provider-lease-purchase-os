# PLUTO — GM-R3 exact-corpus restricted redesign specification for CTO decision (2026-12-18)

Status: CTO-decision-ready design specification only. **No auditor v3 implementation, no product bytes, no validation implementation bytes, no landing, no batch assembly, and no final-audit reliance are included or authorized.** This document defines what CTO would be ratifying if the exact-corpus restricted compensating-audit path is chosen.

Inputs incorporated: Pluto design adjudication `2dfd60ac`, Pluto Option A inventory `8ee886bb`, Noe design concurrence `0c967c7d`/corroboration, v1/v2 independent FAIL evidence, and pin-restrictions draft v3.

## 1. Decision statement for CTO

CTO is asked to choose exactly one:

1. **Ratify this restricted redesign path:** a future auditor may be built and reviewed solely as an exact-corpus compensating control for the final immutable arrangement-helper corpus, using finite exact pins, dynamic-import cross-file closure, fail-closed computed-key rules, and independent dual review; or
2. **Reject/restrict/reopen the compensating-control design:** GM-R3 reliance remains blocked or the scanner/matrix control design must be reopened.

Ratifying this specification does not authorize implementation by itself. A separate implementation, artifact hash, positive controls, independent reviews, and final exact-candidate execution remain mandatory.

## 2. Scope and non-goals

### In scope

- static audit of the exact immutable registered arrangement-helper corpus for arrangement-order mutation/capability-reacquisition hazards;
- exact-corpus compensating evidence supporting the already-CTO-deferred GM-R3 matrix hardening decision;
- finite, hash-bound legacy exception adjudication for 10 known computed positions;
- detection of static/dynamic cross-file helper boundary violations;
- independent reviewability by exact bytes, exact counts, exact occurrence identity, and machine-readable output.

### Explicit non-goals / prohibited claims

1. No general JavaScript or TypeScript soundness claim.
2. No claim that TypeScript numeric types prove runtime numeric keys.
3. No claim that write-only or primitive writes are generally safe.
4. No certification of auditor v1/v2; both remain FAILed preparation telemetry.
5. No certification of arrangement helpers outside the exact registered corpus.
6. No substitution for exact pack/heavy validation, DB-backed execution, scanner hardening, binding-run evidence, or pin verification.
7. No use as a batch patch, product implementation, scanner implementation, or validation repair.

## 3. Exact immutable corpus binding inputs

A final audit invocation is meaningful only when all following inputs are captured and hash-bound in the output:

1. **candidate commit identity:** exact landed/assembled commit SHA and tree hash;
2. **candidate provenance:** authoritative branch/ref used only as metadata; commit SHA/tree hash are binding, branch name is not;
3. **arrangement matrix identity:** exact arrangement matrix sha256, matrix entry count, registered helper file count, and machine schema version;
4. **registered corpus inventory:** ordered list of every registered arrangement-helper path with git blob SHA, filesystem byte sha256, byte count, and matrix row identity;
5. **batch composition identity:** exact batch commit and artifact inventory hash, or explicit non-applicability if CTO uses another exact candidate mechanism;
6. **auditor identity:** exact auditor artifact sha256, byte count, schema/version string, implementation commit or immutable artifact reference;
7. **pin registry identity:** exact pin registry sha256, schema version, pin count, sorted pin digest, and independent-review commit references;
8. **execution environment:** platform, Node/TypeScript versions, timezone/locale if output ordering could depend on them, working-tree cleanliness, and read-only execution witness;
9. **dependency closure input:** exact list/hashes of registered first-party import targets consulted during cross-file resolution, with all nonregistered resolutions recorded as witnesses or findings as applicable;
10. **validation-context identity:** exact pack/heavy-validation run identifiers when used for certification correlation.

If any input is absent, approximate, branch-mutable, or generated from different bytes, output classification must be `inconclusive/non-evidence`, never PASS.

## 4. Finite pin inventory and schema

### 4.1 Inventory basis

Current independently corroborated inventory compression:

- 8 nonliteral numeric use-site pins, all in `tests/unit/admin-optimistic-concurrency.test.ts`, file sha256 `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f`;
- 2 computed write/definition pins, both in `tests/unit/rob-validation-guards-hardening.test.ts`, file sha256 `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677`;
- 418 numeric literal element reads require no pin because their literal values cannot spell capability keys.

The pin registry must contain exactly 10 pins for the current corpus shape. Any count drift invalidates the registry and audit.

### 4.2 Required pin fields

Every pin must be machine-readable and contain at least:

```text
schema: gmr3-exact-corpus-pin/v1
pin_id: stable unique string
kind: numeric-element-read | computed-object-definition | computed-write-only-mutation
file: repo-relative path
file_sha256: exact file bytes sha256
blob_sha: exact git blob id when available
line: 1-based line in exact file bytes
column: 1-based column in exact file bytes
occurrence_text: exact key expression/source slice
enclosing_expression: concise exact enclosing use, e.g. attempts[winnerIndex]!.status
producer_identity: local producer declaration or parameterized tuple identity
producer_rationale: why this exact occurrence is noncapability data access
reviewer_rationale_ref: evidence file/commit for independent acceptance
pin_digest: digest over canonical pin fields except provenance/review metadata
```

### 4.3 Required initial pin inventory

For the current corpus shape, the registry must exactly cover these stable occurrence identities from inventory `8ee886bb`:

1. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:113:37:winnerIndex`
2. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:118:38:loserIndex`
3. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:120:38:loserIndex`
4. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:130:37:loserIndex`
5. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:183:24:winnerIndex`
6. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:239:43:winnerIndex`
7. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:240:40:winnerIndex`
8. `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f:tests/unit/admin-optimistic-concurrency.test.ts:289:34:winnerIndex`
9. `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677:tests/unit/rob-validation-guards-hardening.test.ts:226:7:[key]`
10. `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677:tests/unit/rob-validation-guards-hardening.test.ts:247:5:base[key]`

The final registry must also encode the use/producer details documented in inventory `8ee886bb`; the list above is the identity spine, not the full schema content.

### 4.4 Pin matching rules

A pin may suppress a finding only if **all** match exactly:

- file path and exact file sha256;
- line/column/occurrence text;
- pin kind and enclosing expression class;
- producer identity and rationale reference;
- registry digest and sorted pin-set digest.

Unmatched pins, duplicate pins, extra pins, missing pins, stale file hashes, expression drift, count drift, or ordering/digest mismatch are hard FAILs. No fuzzy matching, line regeneration, semantic re-inference, or silent migration is permitted.

## 5. Core audit rules under restricted redesign

### 5.1 Computed element reads

- Numeric literals are witnesses because their literal values cannot spell `constructor`, `prototype`, or `__proto__`.
- Every nonliteral computed element read is a finding unless exactly pin-matched as one of the 8 numeric use-site legacy exceptions.
- TypeScript type information must not be used as proof of runtime numericness. Type assertions, `any`, and checker inference are irrelevant to allowance.
- Capability-key string literals and dynamically constructed capability keys remain findings/fail-closed according to the existing stricter scanner rules.

### 5.2 Computed object definitions and writes

- No general write-only exception exists.
- No general primitive-right-hand-value exception exists.
- Every dynamic computed object-literal key or dynamic-key write is a finding unless exactly pin-matched as one of the 2 current computed fixture exceptions.
- The two pinned fixture exceptions are exact-corpus legacy accommodations only. They do not imply safety of any other receiver/key/value shape.
- Dynamic `__proto__`, constructor/prototype access, object-literal `__proto__` mutation forms, reflective definition, getter/setter definition, and prototype mutation channels remain hard findings regardless of pin registry unless CTO explicitly adds a separately reviewed exact pin; current registry contains none for those classes.

### 5.3 Capability reacquisition and reflective access

The redesigned auditor must retain and strengthen v2's receiver-insensitive fail-closed treatment for total-prohibition capability methods and namespace mutations, including but not limited to:

- direct/aliased/destructured/globalThis access to `process` capability methods;
- direct/aliased/destructured/globalThis access to reflective `Object` capabilities;
- `getBuiltinModule`, `binding`, `_linkedBinding`, `dlopen`, `mainModule`, `chdir`;
- `getPrototypeOf`, `getOwnPropertyDescriptor(s)`, `defineProperty`, `defineProperties`, `__defineGetter__`, `__defineSetter__` where they are total prohibitions under the audit policy;
- capability-string destructuring/acquisition and object mutation channels already covered by v1/v2 rules.

Receiver insensitivity is required only where the method name itself is a total prohibition independent of receiver identity; it must not blanket-prohibit ordinary same-named data properties outside the defined capability set unless policy explicitly says so.

## 6. Dynamic-import cross-file closure algorithm

The redesigned auditor must close the v2 residual mechanically, without implementing runtime execution.

### 6.1 Static resolution requirement

For every import or dynamic-import-like module specifier in a registered arrangement-helper file:

1. classify literal versus nonliteral specifier;
2. for literal relative specifiers, normalize path segments using repository-relative POSIX semantics;
3. resolve using the same extension/index resolution policy already used for static imports, recording every candidate considered;
4. compare the resolved canonical repo-relative target against the registered arrangement-helper corpus inventory;
5. if the target is another registered arrangement-helper file, emit `registered-helper-cross-file-import` / dynamic-boundary finding;
6. if the target is the same file, nonregistered first-party subject, external package, or unresolved, classify according to the strict rules below.

### 6.2 Classification rules

- **registered cross-file target:** hard finding;
- **literal nonregistered first-party target:** witness only if exact target resolution is recorded and target is outside registered corpus;
- **external package:** witness or finding according to existing approved-runtime/import policy, but never a silent success;
- **nonliteral/dynamic expression:** fail closed finding;
- **unresolvable literal:** fail closed finding;
- **specifier using dynamic concatenation/template expression:** fail closed even if all branches appear literal;
- **re-export/indirection into registered helper:** resolution must follow the same bounded first-party static resolution graph; inability to exhaustively resolve is fail closed.

### 6.3 Cross-file graph bounds

The resolver may inspect only immutable exact-candidate bytes. It must not execute code, evaluate arbitrary expressions, hydrate secrets, or follow network/external resources. Any cycle, missing file, ambiguous extension/index resolution, symlink, or nonrepository target must produce deterministic witness/finding output. Recursion must be depth-visited-set bounded; cycles are not crashes.

## 7. Required positive controls

Before independent review, the implementation artifact must ship immutable positive-control fixtures and machine outputs. At minimum, these exact bypass classes must be detected:

1. v1 globalThis process/Object capability bypass probe;
2. v1 aliased `process` capability method probe;
3. v1 aliased/reflective `Object` capability method probe;
4. v1 destructured capability acquisition probe;
5. v1 dynamic `__proto__` object write probe;
6. v1 object-through-type-assertion write probe;
7. v2 numeric type-confusion read: `'__proto__' as unknown as number` flowing into a computed key;
8. v2 cross-file dynamic import: `void import('./escrow-interest-concurrency.test')` from a registered arrangement-helper file;
9. unregistered identifier/loop-index computed read even when TypeScript reports number;
10. dynamic primitive write outside exact registry;
11. nonliteral/external/unresolvable dynamic import;
12. computed template/concatenated key construction;
13. stale pin file hash or wrong line/column/expression must fail closed rather than suppress;
14. duplicate/unmatched/extra/missing pin must fail closed.

Positive controls must prove nonzero findings with stable rule IDs, file/line positions, and artifact hashes. Zero-finding output on the control corpus is automatic FAIL/non-vacuity failure.

## 8. Required negative/allowance controls

The implementation must also prove it does not overblock the exact approved corpus beyond known pins:

1. numeric literal computed reads remain witnesses;
2. exact pin-matched `winnerIndex`/`loserIndex` use occurrences are witnesses only when full pin identity matches;
3. exact pin-matched `[key]` object definition is a witness only when full pin identity matches;
4. exact pin-matched `base[key]` write-only mutation is a witness only when full pin identity matches;
5. literal import of a nonregistered first-party test subject remains a witness with exact resolution recorded;
6. approved static local dynamic-import forms already accepted under policy remain witnesses only when fully resolvable and outside the registered corpus;
7. dry run on exact unchanged corpus produces zero findings and exactly the expected witness/pin counts.

If exact negative controls produce findings, implementation is not ready for review; they must not be explained away as approximation.

## 9. Output schema and non-vacuity requirements

Machine output should use a new schema such as `gmr3-arrangement-helper-compensating-audit/v3` and include at least:

```text
status: pass | fail | inconclusive
candidate_commit_sha / candidate_tree_sha
matrix_sha256 / matrix_entry_count / registered_file_count
auditor_sha256 / pin_registry_sha256 / sorted_pin_digest
corpus_inventory_digest
finding_count / witness_count / pin_match_count / unmatched_pin_count
rule_counts by stable rule id
cross_file_resolution_count / dynamic_import_count / failed_resolution_count
positive_control_summary / negative_control_summary
platform/runtime metadata
artifact hashes for raw output and canonicalized output
```

Non-vacuity requirements:

- registered file count must equal exact inventory count;
- matrix entry count must equal exact matrix count;
- witness count must be nonzero on real corpus;
- pin match count must equal exactly 10 for the current corpus shape;
- unmatched pin count must be zero;
- cross-file resolution count must be nonzero if imports exist;
- positive-control finding count must equal the expected count exactly.

## 10. Drift invalidation rules

Any of the following invalidates the audit and all downstream reliance:

1. candidate commit/tree drift;
2. registered file byte, blob, path, count, or ordering drift;
3. arrangement matrix bytes/count/order/hash drift;
4. any file sha256 mismatch in a pin;
5. line/column/expression/enclosing-shape drift in a pin;
6. pin count drift from exactly 10 unless CTO ratifies a newly inventoried exact corpus as a fresh restricted design;
7. duplicate, missing, unmatched, or stale pin;
8. auditor artifact byte/hash/version drift after review;
9. control fixture byte/hash drift;
10. execution on a different tree than the exact landed/final candidate;
11. inability to prove read-only execution or immutable source bytes;
12. any environmental/inconclusive output presented as PASS.

Drift invalidation is fail-closed: rerun/redesign/re-review is required; no nearest-match interpretation is permitted.

## 11. Independent-review acceptance criteria

At least two independent non-implementer reviewers must PASS exact artifact bytes before certification use. Each must independently verify:

1. exact auditor/pin/control artifact hashes;
2. pin inventory exactly matches the corroborated occurrence identities and producer rationales;
3. 418 numeric literals truly cannot spell capability keys and no nonliteral numeric occurrence is omitted;
4. the 8 numeric use-site pins are justified by local producer review;
5. the 2 computed fixture pins are justified by exact parameterized-control-flow review;
6. no capability-name value can flow through pinned keys under the exact immutable corpus, by inspection of local producer bytes;
7. dynamic-import closure resolves registered cross-file imports and fails closed on dynamic/unresolvable forms;
8. positive controls are non-vacuous and produce exact expected findings;
9. exact corpus dry run is zero-finding with exact pin/witness counts;
10. output schema binds candidate commit/tree, matrix, corpus inventory, auditor, and pin registry hashes;
11. no general JavaScript/TypeScript soundness or scanner-equivalence claim is made;
12. no artifact mutation occurred between review and reliance.

Patch-level or design-level PASS does not substitute for final exact-candidate execution review. If the implementation changes even one byte, prior implementation reviews are invalidated.

## 12. Relationship to batch/final certification

Even if implemented and dual-PASSed, the redesigned auditor can only support GM-R3 defer reliance when:

1. the final batch lands exactly as controlled by runbook v2 or stricter successor;
2. exact pack/heavy validation is green at the consumed exact commit;
3. the auditor executes against that exact final candidate tree;
4. machine output is hash-bound and independently interpreted;
5. all other pin restrictions in draft v3 or stricter successor are satisfied;
6. CTO explicitly accepts the exact-corpus restriction in the pin record.

If any condition is absent, GM-R3-dependent reliance remains blocked. This specification is a decision aid, not a certification shortcut.

## 13. Pluto recommendation

Pluto recommends CTO treat this as the maximum defensible mechanical scope for a v3 redesign. It is feasible because the finite legacy inventory compresses to 10 exact exception occurrences, but it is acceptable only as a transparent exact-corpus compensating control with explicit restricted claims. If CTO is unwilling to record that restriction in the pin evidence, the correct decision is not implementation; it is rejection/reopening of the GM-R3 compensating-control design.
