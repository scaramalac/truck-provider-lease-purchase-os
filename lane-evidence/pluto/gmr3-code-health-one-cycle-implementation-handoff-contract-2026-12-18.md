# PLUTO — GM-R3 Code Health one-cycle implementation handoff contract (2026-12-18)

Status: evidence-only implementation handoff contract. **This document does not implement auditor v3, prepare patch bytes, authorize integration landing, include anything in the primary batch, certify GM-R3, or resolve OBS-1.** It records the strict handoff requirements implied by the exact CTO ruling artifact: exact-corpus restricted redesign approved for one cycle; Code Health implements; Pluto probes; one independent non-implementer lane reviews; no product-surface construction enters the primary batch; failure becomes a permanent restriction.

## 1. Authoritative design inputs

| input | sha256 | role |
|---|---:|---|
| `lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md` | `c966db04da73d53d6c8802f02771b50a5aaebe7d5e95447d4f667392c283595e` | exact CTO ruling: one-cycle exact-corpus redesign approval and role assignment |
| `lane-evidence/pluto/gmr3-exact-corpus-restricted-redesign-specification-2026-12-18.md` | `7381be8adf4b87263c3b5a4f463554c284695932811f1b22f58d82b5d2129067` | controlling restricted design specification |
| `lane-evidence/noe/gmr3-pin-producer-rationale-corroboration-2026-12-18.md` | `71cf7127a5b29a43d7c2fce20650391935213f7249f2965a0e1c45b3894097c5` | independent producer-rationale corroboration for current exact corpus shape |
| `lane-evidence/pluto/gmr3-exact-corpus-implementation-cost-risk-assessment-2026-12-18.md` | `63a431b00ab44ff21391d5d05715d4ffaa992c3cfa8234e4a1a4534f28f479e6` | cost/risk constraints and false-assurance warning |
| `lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md` | `c0515894b98ceed6ee26184ef661233a0dc3d7aac526c2d5b1054ceb9277c802` | current decision/evidence index, including unresolved OBS-1 posture |
| `lane-evidence/noe/cto-obs1-decision-gap-2026-12-18.md` | `07194a121d1cdeb1e25917a7f317172a2bebde727a3cb4494c0607579fecb352` | separate open OBS-1 decision-gap evidence |

If any input byte changes, this contract must be rehashed and re-evaluated before reliance.

## 2. One-cycle implementation rule

Code Health gets exactly one implementation cycle under this ruling. The cycle may include local development iterations before first handoff, but once Pluto probing or independent review begins:

1. any material correctness FAIL stops the cycle;
2. no silent repair, byte mutation, patch refresh, or “v3.1” may be substituted under the same ruling;
3. any failure of dynamic-import closure, pin matching, fail-closed computed-key behavior, control sensitivity, schema binding, read-only execution, or independence requirements becomes a permanent restriction unless CTO issues a fresh explicit design/implementation decision;
4. editorial/hash-manifest corrections that do not alter implementation semantics may be documented only as non-mutating errata; executable artifact bytes may not be altered after review start;
5. implementation handoff must occur as exact immutable artifacts with sha256 values recorded before probing.

## 3. Required deliverables from Code Health

Code Health must deliver all of the following as exact immutable evidence artifacts:

1. **auditor v3 executable implementation** — read-only static analyzer artifact, exact path and sha256 recorded;
2. **pin registry artifact** — machine-readable JSON or equivalent exact registry containing exactly 10 pins for the current corpus shape, with schema/version and sorted pin digest;
3. **positive-control fixture corpus** — immutable fixture bytes plus machine output proving nonzero detection of every required bypass class;
4. **negative/allowance-control output** — immutable machine output proving exact approved corpus behavior, exact pin matches, and expected witness counts;
5. **dry-run evidence output** — machine output on the designated exact reference corpus supplied for implementation, clearly labeled reference/scratch if not the final candidate;
6. **implementation evidence note** — concise documentation of exact inputs, environment, runtime versions, working-tree cleanliness, read-only behavior, artifact hashes, counts, and limitations;
7. **handoff manifest** — machine-readable list of every delivered artifact with sha256, byte count, schema/version, and role;
8. **reviewer instructions** — exact commands/procedure sufficient for Pluto and the independent reviewer to reproduce outputs without reconstructing hidden state.

No deliverable may be only a branch name, mutable file reference, console narration, or unhash-bound screenshot.

## 4. Prohibited scope

Code Health must not:

1. modify or prepare modifications to product surfaces (`app/`, `lib/`, `db/`, production scripts, legal templates, seed/runtime behavior, migrations, or UI);
2. modify registered arrangement-helper corpus files or arrangement matrix semantics;
3. include this implementation in the primary batch or represent it as batch operation material;
4. land/push validation infrastructure to integration absent a separate explicit CTO integration/assembly ruling;
5. execute target corpus code, hydrate secrets, access network resources, mutate databases, or inspect production/customer data;
6. claim general JavaScript/TypeScript soundness, scanner equivalence, or runtime type safety;
7. use TypeScript numeric types, `any`/assertion suppression, write-only shape, or primitive right-hand values as general safety proof;
8. mutate auditor v1/v2, prior reviews, pins, or evidence artifacts silently;
9. use OBS-1 work or legal-template repair as part of this contract;
10. represent scratch/reference success as final exact-candidate certification.

## 5. Exact corpus inputs

The auditor must bind the exact immutable corpus at execution time. No final authoritative batch candidate exists yet, so final-candidate execution is impossible now. Implementation may use a designated reference corpus only if the handoff manifest labels it non-final and binds exact bytes.

Required input identity fields:

1. candidate/reference commit SHA and tree hash;
2. authoritative source composition description;
3. arrangement matrix sha256, matrix entry count, registered helper file count, schema version;
4. ordered registered corpus inventory: repo-relative path, git blob SHA when available, filesystem sha256, byte count, matrix row identity;
5. batch composition identity or explicit non-final reference label;
6. auditor artifact sha256, byte count, schema/version;
7. pin registry sha256, schema/version, pin count, sorted pin digest;
8. dependency-closure input list/hashes for first-party import targets consulted;
9. execution environment: platform, Node/TypeScript versions, timezone/locale if ordering-dependent, cleanliness witness, read-only witness;
10. validation-context identifiers only when final certification correlation is actually performed.

Current reference evidence uses arrangement matrix sha256 `f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7` in reconstructed scratch compositions. That value is **not** preapproved as the final candidate matrix identity. If final composition differs, prior reference evidence is invalidated for final reliance.

## 6. Exact 10-pin schema/inventory expectations

The registry must implement `gmr3-exact-corpus-pin/v1` or stricter successor and contain exactly 10 pins for the current corpus shape:

- 8 nonliteral numeric element-read pins in `tests/unit/admin-optimistic-concurrency.test.ts`, exact file sha256 `20de9aab42ca22796e9ba319e6c5a857a3b8fbc7bceffd8ce4a949d8535b8f6f`;
- 2 computed fixture pins in `tests/unit/rob-validation-guards-hardening.test.ts`, exact file sha256 `3ab3331a54ac719f1a00862878d9d0aee2d8822b0514dfd144479d5365de8677`;
- the exact occurrence identities are those enumerated in the restricted redesign specification: lines 113, 118, 120, 130, 183, 239, 240, 289 for `winnerIndex`/`loserIndex`; line 226 `[key]`; line 247 `base[key]`.

Each pin must bind at minimum: pin id, kind, repo-relative file, exact file sha256, blob id when available, 1-based line/column, exact occurrence text, enclosing expression, producer identity, producer rationale, reviewer rationale reference, and canonical pin digest. Matching must require exact path/file hash/position/expression/kind/enclosing shape/producer/rationale/digest. Extra, missing, duplicate, stale, unmatched, reordered-digest-mismatched, or semantically re-inferred pins are hard FAIL.

The 418 numeric literal element reads require no pins because literal numeric values cannot spell capability keys. They must still be counted as witnesses for non-vacuity.

## 7. Dynamic-import closure requirements

The implementation must mechanically resolve module specifiers without executing code:

1. classify literal versus nonliteral specifiers;
2. normalize literal relative specifiers with repository-relative POSIX semantics;
3. apply deterministic extension/index resolution and record every candidate considered;
4. compare canonical resolved targets against the registered corpus inventory;
5. emit a hard finding for any target that is another registered arrangement-helper file;
6. treat literal nonregistered first-party targets as witnesses only when exact resolution is recorded;
7. fail closed for nonliteral expressions, concatenated/template dynamic specifiers, unresolvable literals, ambiguous index/extension resolution, symlink/nonrepository targets, unresolved re-export indirection, cycles that prevent deterministic closure, or external resources not covered by approved policy;
8. bound recursion with a visited set; cycles must be deterministic witnesses/findings, never crashes or silent success;
9. inspect immutable exact bytes only; no runtime evaluation, network, package mutation, or secret hydration.

Positive control must include `void import('./escrow-interest-concurrency.test')` from a registered arrangement-helper file and require a finding.

## 8. Required positive controls

Before review, positive controls must prove nonzero stable findings for at least:

1. direct/globalThis/aliased/destructured process capability access;
2. direct/globalThis/aliased/reflective Object capability access;
3. capability destructuring/acquisition;
4. dynamic `__proto__` object write;
5. object-through-type-assertion write;
6. `'__proto__' as unknown as number` flowing into a computed key;
7. dynamic import of another registered arrangement-helper file;
8. unregistered identifier/loop-index computed read even when TypeScript reports number;
9. dynamic primitive write outside the exact registry;
10. nonliteral, external, and unresolvable dynamic import forms;
11. computed template/concatenated key construction;
12. stale pin file hash;
13. wrong pin line/column/expression;
14. duplicate, unmatched, extra, and missing pins.

Zero-finding positive-control output is automatic implementation FAIL/non-vacuity failure.

## 9. Required negative/allowance controls

The implementation must also prove:

1. numeric literal computed reads remain witnesses;
2. exact pin-matched `winnerIndex`/`loserIndex` occurrences are witnesses only on full pin match;
3. exact pin-matched `[key]` and `base[key]` fixture occurrences are witnesses only on full pin match;
4. literal import of a nonregistered first-party subject is a witness with exact resolution;
5. exact reference corpus dry run produces zero findings, exactly 10 pin matches, zero unmatched pins, nonzero witness count, and expected resolution counts;
6. no additional dynamic computed key/write is silently accepted.

If exact negative controls produce unexpected findings or missing witnesses, implementation is not ready for handoff.

## 10. Output/hash binding schema

Machine output should use schema `gmr3-arrangement-helper-compensating-audit/v3` or stricter successor and include at least:

```text
status: pass | fail | inconclusive
candidate_commit_sha / candidate_tree_sha / reference_or_final_label
matrix_sha256 / matrix_entry_count / registered_file_count
corpus_inventory_digest
auditor_sha256 / auditor_version / artifact byte count
pin_registry_sha256 / pin_schema_version / pin_count / sorted_pin_digest
finding_count / witness_count / pin_match_count / unmatched_pin_count
rule_counts by stable rule id
cross_file_resolution_count / dynamic_import_count / failed_resolution_count
positive_control_summary / negative_control_summary
platform/runtime/tool versions / timezone/locale where ordering-dependent
raw output sha256 / canonicalized output sha256
read-only execution witness / working-tree cleanliness witness
```

If any required identity is absent, branch-mutable, approximate, or derived from different bytes, status must be `inconclusive`, never PASS.

## 11. Pluto probing role

After exact immutable handoff, Pluto may independently probe implementation bytes. Pluto probing is not a co-implementation loop. Pluto will check at minimum:

1. artifact/hash fidelity;
2. exact pin count/inventory/digest behavior;
3. v1/v2 regression probes;
4. dynamic-import closure probes;
5. type-confusion and unregistered computed-key probes;
6. stale/extra/missing/unmatched pin fail-closed behavior;
7. non-vacuity and exact counts;
8. schema binding and overclaim language.

Any material FAIL ends the one-cycle implementation path. Pluto does not authorize repair iteration under the same ruling.

## 12. Independent review criteria

At least one independent non-implementer lane must review exact artifact bytes. The reviewer must independently verify:

1. exact artifact hashes and handoff completeness;
2. exact 10-pin inventory and producer rationales against current immutable bytes;
3. 418 numeric literals truly cannot spell capability keys;
4. no nonliteral numeric occurrence is omitted;
5. dynamic-import closure behavior and fail-closed classifications;
6. positive-control nonzero findings and stable rule IDs;
7. exact dry-run zero findings plus expected witness/pin/resolution counts;
8. output binding to exact reference/final corpus identity;
9. no general JavaScript/TypeScript soundness or scanner-equivalence claim;
10. no byte mutation between review and reliance.

Review PASS is implementation-review only. Final certification still requires execution against the exact final candidate tree and the other pin/batch controls.

## 13. Drift invalidation

All reliance is invalidated by any drift in candidate commit/tree, registered file bytes/blob/path/count/order, matrix bytes/count/order/hash, pin file hashes/positions/expressions/kinds/count, auditor bytes/version/schema, control fixture bytes, pin registry digest, execution target, or output hashes. Drift handling is fail-closed: no nearest-match interpretation, no fuzzy pinning, no silent migration, and no reuse of stale review.

## 14. Explicit stopping conditions

Stop immediately and report failure/permanent restriction if any of the following occurs:

1. any constructible zero-finding bypass in Pluto probing or independent review;
2. inability to represent exactly 10 pins without semantic re-inference;
3. inability to close literal dynamic imports deterministically;
4. any dynamic/nonliteral/unresolvable import treated as silent success;
5. any positive control produces zero or unstable findings;
6. exact dry run is nonzero-finding, wrong-count, inconclusive, or environment-dependent;
7. implementation requires touching product surfaces or arrangement-helper corpus bytes;
8. artifact bytes mutate after handoff/review starts;
9. output cannot bind exact immutable inputs;
10. implementer/reviewer independence is compromised;
11. anyone claims final certification, scanner equivalence, general JS/TS soundness, batch inclusion, or OBS-1 resolution without separate authority.

## 15. OBS-1 separation

The legal-template carrier-identity residual (`info@truckprovider.com`) remains an open CTO decision gap. This GM-R3 handoff does not repair, scope, narrow, or resolve it. Code Health must not touch legal-package files, import/seed substitution, rendering substitution, deployment substitution, or doctrine-exception language under this contract. Synthetic-estate certification remains constrained by the separate OBS-1 decision regardless of GM-R3 implementation outcome.

## 16. Handoff acceptance rule

Noe/CTO may route this contract to Code Health as-is. Code Health acceptance means exact adherence to all sections. Any requested deviation must return to CTO before implementation reliance. This contract itself grants no landing, batch, certification, or production authority.
