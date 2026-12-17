# PLUTO — GM-R3 defer decision-support analysis (2026-12-17)

**Recommendation: DEFER GM-R3 matrix hardening from the primary batch.** The unresolved GM-R3 weakness is material as a future drift-control gap, but it does not block the primary batch's exact-SHA security/financial certification claims if the pin record explicitly restricts matrix-hardening claims and the final assembled candidate receives the compensating exact-tree audit described below. A current-batch v8 iteration is **not** justified. At most one bounded fast-follow redesign is justified after acceptance criteria are fixed; another symptom-shaped patch cycle would violate management bounded-remediation doctrine.

This is decision-support evidence only, not a v7 patch re-review and not landing approval.

## Hash-bound inputs

```text
Noe v7 independent review: 22f630fee82503977dc13e53e635687f4db2ccc2d66635883d86a793967314d3
Code Health v7 response:   fe0ad9d21caa1b66321c93f5620e02cff4e02a41637e00e39ac9275aaba4cbb2
Code Health v7 patch:      2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f
management canon:          6a4295992f68ca2cb083fcc45244b30b3b9da51a1a14dd5d30f1c78528bfaa36
batch manifest candidate:  520da86faf7a33ba979cf5e82af56759794b7106caadf4414e0da4042dc89eba
current matrix scanner:    ab0ad841f27ad162124fc7e2dab269d92e01520528324b4f708a9c714ddcdbb1
current matrix registry:   dbb857fa30c030e9894e2c388290ff6385d24b85b5fbb6d6509e67391389a31f
current matrix tests:      73f5e3fa8ad56e71031a82b22f7a008bb28ccf1a688f1c72a03c0ca43b8ea097
```

Noe's exact v7 failure is reproduced as decision input: computed destructuring `const { [k]: c1 } = []` followed by `const { [k]: F } = c1` can acquire Array constructor then Function constructor with zero violations. I do not duplicate the full patch review.

## 1. Primary-batch necessity / deferability

**Decision-support answer: deferable, with explicit restrictions and compensating exact-tree verification.**

Reasoning:

1. GM-R3 hardening is a validation-control soundness repair, not a production runtime enforcement mechanism. It strengthens detection of hidden capability acquisition or arrangement-parameter corruption in pinned test arrangement-helper files.
2. The weakness is evasion potential, not evidence that the current candidate arrangement helpers are actually corrupted. The existing matrix registry, helper body pins, approved call-site pins, approved literal sets, direct dynamic-code controls, exact-SHA validation, database constraints/RLS/trigger behavior, negative probes, and final independent exact-byte review remain separately binding.
3. Current exact integration baseline still has a green matrix control: `tests/unit/gate-c-parameter-matrix.test.ts` passes 26/26.
4. I performed a parser-backed decision-support audit of all 17 currently registered matrix files. Result: zero computed binding-property uses, zero direct eval calls, zero `new Function` constructions, and zero `.constructor` property accesses. This is not a substitute for a repaired scanner, but it means the exact known v7 bypass shape is not active in the current matrix surface.
5. The primary batch already requires exact assembled-tree review and exact-SHA heavy validation. Those controls can bind the actual candidate bytes; GM-R3's uncertified portion is the generalized future/evasion detection capability, not the existence of the current static matrix registry.

Therefore the unresolved weakness does **not** invalidate every primary-batch security or financial integrity claim. It does invalidate any claim that the GM-R3 matrix scanner itself is adversarially complete or sufficient as a standing drift-control boundary.

## 2. Required restricted/deferred claims if deferred

The pin record must state these restrictions explicitly:

1. **Not certified:** GM-R3 arrangement-parameter matrix scanning is not certified as an adversarially complete dynamic-code, constructor-capability-acquisition, aliasing, or computed-property detection control.
2. **Not certified:** no claim that the matrix scanner alone prevents future arrangement-helper drift through ordinary JavaScript computed/destructuring/reflective forms.
3. **Limited acceptance only:** security/financial validation evidence that consumes registered arrangement helpers is accepted only at the exact final candidate SHA after (a) existing matrix control is green, (b) independent exact-tree audit finds no active forbidden capability-acquisition forms in registered files, and (c) authorized DB-backed validation executes successfully.
4. **Deferred:** generalized arrangement-helper drift prevention against computed property acquisition, constructor reacquisition, dynamic code construction, reflective acquisition, and alias/container escape is deferred to fast-follow.
5. **Unchanged boundary:** matrix green is supporting validation evidence only; it does not replace database constraints, RLS, permission negative probes, financial ledger constraints, exact-SHA validation, or independent review.
6. **No silent expansion:** any final-batch patch touching registered matrix files or matrix registry entries must be explicitly audited on final assembled bytes, especially the synthetic-email sweep and matrix re-pin companion.

## 3. Bounded v8 / remediation-doctrine decision

**A current-batch v8 is not justified.** GM-R3 has already iterated v1 through v7 with repeated zero-finding acquisition channels. Management canon requires structural, class-wide solutions, stable acceptance criteria before implementation, and bounded remediation cycles with escalation/decoupling rather than repetitive symptom patches. Continuing same-batch iteration would freeze or endanger the primary batch for a non-runtime validation hardening item.

**One bounded fast-follow v8/redesign is justified only if it is a design reset, not a patch for the exact computed-destructuring probe.** It must close computed/capability acquisition by class across the full pinned arrangement-helper grammar. If v8 merely adds a `BindingElement` computed-name check and waits for the next probe, that violates the doctrine and should not proceed.

If a class-wide v8 cannot be produced under the fixed acceptance criteria, the correct fallback is a narrower structural invariant: prohibit all non-literal computed property acquisition/destructuring and all dynamic-code/capability constructors in registered arrangement-helper files, refactor legitimate uses into explicitly approved static/numeric forms, and fail closed on everything else.

## 4. Fast-follow acceptance criteria before implementation resumes

Implementation must not resume until these acceptance criteria are fixed in writing:

1. **Defined language subset:** enumerate the exact TypeScript/JavaScript arrangement-helper forms permitted in registered files; all unclassified forms fail closed.
2. **Class-wide computed-key closure:** cover computed property names in element access, binding destructuring, assignment destructuring, object literals, class/object definitions, default values, rest/spread positions, and nested combinations. Acquisition positions and write positions must be distinguished by semantics, not by token shape alone.
3. **Capability-constructor containment:** eval, indirect eval, Function constructor, constructor/prototype chains, reflective property acquisition, import/runtime module construction, and object-identity escape/copy/pass/return/embed channels must fail closed or be prohibited in the pinned surface.
4. **Legitimate indexing exception:** any permitted array indexing/write form must be justified by runtime semantics. The `.at()` rationale must be corrected: non-numeric strings do not become `undefined` merely because NaN; Array `.at()` normalizes NaN toward index zero. Numeric-index safety must be stated accurately.
5. **No unbounded dataflow:** do not attempt general JavaScript string/value inference. Use prohibition/fail-closed grammar for pinned files.
6. **Positive controls:** include exact zero-finding probes from v1 through v7, including computed destructuring constructor acquisition, assignment/binding destructuring, computed element keys, alias/object/container mutation, shadowing, dynamic eval forms, and constructor reacquisition.
7. **Negative/precision controls:** real registered files produce zero violations; controls assert exact violation kinds/cardinality and avoid unrelated line-noise where feasible.
8. **Cost bound:** evaluation cost remains within a stated budget relative to pre-hardening baseline; memoization must be input-keyed and non-stale.
9. **Composition control:** final matrix entries, line pins, helper body hashes, and synthetic-email re-pin bytes are validated only on assembled exact bytes.
10. **Independent closure:** exact artifact receives adversarial independent review and a second PASS before batching. Reviewer must attempt fresh zero-finding acquisition probes, not merely replay implementer controls.
11. ** truthful claim boundary:** the artifact may not claim GM-R closure unless all acceptance criteria pass; otherwise it must be labeled partial hardening.

## Final decision input

GM-R3 should be registered as deferred, owned, and tracked fast-follow work. It should not block primary batch assembly provided the exact pin record carries the restrictions above and final assembled-tree review verifies no active forbidden capability-acquisition forms in registered arrangement-helper files. This recommendation does not authorize landing, production activation, or representation of the matrix scanner as fully certified.
