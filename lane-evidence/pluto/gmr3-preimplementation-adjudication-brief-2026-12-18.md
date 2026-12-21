# PLUTO — GM-R3 pre-implementation adjudication brief for CTO (2026-12-18)

Status: evidence-only CTO decision support. **No auditor implementation, no product/test/script patch bytes, no batch content, no landing/pin/certification authorization.** Prepared after CI Doctor design gaps `99cc4bff` and `fbb93a95` so Code Health does not spend the single approved implementation/review cycle on an under-specified contract.

## Decision requested

Before Code Health publishes immutable auditor-v3 bytes, CTO should amend the ratified exact-corpus specification/handoff in exactly the narrow way below, or explicitly narrow the GM-R3 acceptance claim. Pluto recommends amendment; do not start or continue implementation reliance until this is ruled.

## Verified inputs

- CTO one-cycle ruling: `lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md` — exact-corpus redesign approved; one implementation+review cycle; failure becomes permanent restriction.
- Existing restricted specification: sha256 `7381be8adf4b87263c3b5a4f463554c284695932811f1b22f58d82b5d2129067`.
- Existing handoff contract: sha256 `70acd800525f24922b8d69da824d77f1d2d7da20b4c620ea8db10e79f8e8024e`.
- CI Doctor import-proxy gap `99cc4bff`: literal/static or dynamic import of a nonregistered first-party proxy can currently be a witness even when the proxy performs arrangement mutation outside the audited corpus.
- CI Doctor capability-inventory gap `fbb93a95`: auditor-v2 live probes show zero findings for direct `Object.setPrototypeOf`, direct `process.env` mutation, and Proxy interposition; the specification's “including but not limited to” capability language is not finite enough for a one-cycle implementation.
- Current post-batch arrangement matrix: `scripts/gate-c-parameter-matrix.ts` sha256 `f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7`; 17 registered files. Pluto's current-tree lexical inventory corroborates CI Doctor's shape: 16 direct `Object.entries` uses, zero `process`, zero `Proxy`, zero `Reflect`, zero `globalThis`, and zero other matched Object static capability uses in those 17 files. This is decision-support inventory, not a substitute for auditor-v3 AST output.

## Recommended narrowest sufficient amendment

### A. Finite approved dependency registry — required

The narrowest closure that actually satisfies “zero constructible fixture-integrity bypass” is a finite machine-readable approved dependency registry for every first-party import/re-export/dynamic-import edge originating in a registered arrangement-helper file.

A dynamic-only prohibition is narrower in text but **not sufficient**, because the static form

```ts
import { mutateArrangement } from './gmr3-nonregistered-proxy';
```

is the same proxy channel. Recursive auditing of first-party dependencies is broader and risks importing irrelevant product/test semantics into the arrangement audit. Therefore the finite registry is the narrowest complete option.

Required registry fields per edge:

```text
schema: gmr3-approved-dependency/v1
importer_file
importer_file_sha256
import_kind: static-import | dynamic-import | re-export-resolution
specifier_text exact
resolved_target_repo_path exact
resolved_target_sha256 exact
target_role: approved-test-subject | approved-test-utility | approved-runtime-support
producer_rationale_ref
reviewer_rationale_ref
canonical_dependency_pin_digest
```

Required classification:

1. exact full-match approved first-party import: witness;
2. registered arrangement-helper target: hard finding;
3. nonregistered first-party target not exactly approved: hard finding;
4. changed importer bytes, target bytes, specifier, resolution, count, ordering/digest: hard finding;
5. nonliteral, concatenated, template, ambiguous, unresolvable, symlinked, nonrepository, or otherwise indeterminate import: hard finding;
6. re-export/indirection into a registered or unapproved target: hard finding;
7. external package imports remain outside recursive first-party closure but must be exact witnesses under existing approved-runtime/import policy, never silent success.

The registry should be generated/enumerated mechanically for the exact immutable corpus and independently reviewed like the 10 computed-access pins. It is not a general dependency-security certification.

### B. Finite capability policy — required

Replace open-ended “including but not limited to” implementation ambiguity with a finite exact-corpus capability rule:

**Allowed:** direct `Object.entries(...)` data-copy calls in registered arrangement-helper files.

**Prohibited unless separately exact-pinned by CTO:** every other use or acquisition of `Object` static/prototype/reflection capability, every `process` identifier/capability/namespace mutation including `process.env` writes, every `Reflect` use, every `Proxy` use/reference/construction, every `globalThis` use, constructor/prototype access channels, dynamic code construction primitives, module builtins/process-state mutation surfaces, and aliased/destructured/computed/globalThis/reflective acquisition of any of those capabilities.

This is deliberately exact-corpus narrow. It does not claim that `Object.entries` is universally safe or that all other uses are unsafe in arbitrary application code. It is safe here because the finite registered corpus currently uses only direct `Object.entries` data copies and has no need for process/Proxy/Reflect/globalThis/Object capability surfaces.

Pluto does **not** recommend occurrence-pinning all 16 current `Object.entries` uses as mandatory separate legacy exceptions. Class-allowing only direct `Object.entries` is narrower and sufficient: it is read-only enumeration, while the corpus itself is byte-pinned and any file/matrix drift already invalidates final reliance. If CTO wants maximal tamper evidence, v3 may report the exact 16 allowance occurrences as witnesses with positions, but they need not become rationale-bearing legacy pins like the 10 computed-access exceptions.

### C. Required positive controls — exact minimum addition

Add positive controls proving nonzero stable findings for at least:

1. static import of an existing resolvable nonregistered first-party proxy from a registered arrangement-helper file;
2. dynamic `void import('./gmr3-nonregistered-proxy')` equivalent;
3. re-export indirection into such a proxy;
4. exact approved dependency remaining a witness only when importer/specifier/target/hash/digest all match;
5. direct `Object.setPrototypeOf(target, ...)`;
6. aliased, destructured, computed, reflective, or `globalThis`-acquired prototype mutation/access;
7. direct `process.env.GM_R3_ORDER = 'mutated'`;
8. aliased/destructured/globalThis process capability or process-state mutation;
9. `new Proxy(target, handler)` and bare Proxy reference interposition;
10. direct `Object.entries(...)` allowance remaining a witness;
11. aliased/destructured/reflective acquisition of `Object.entries` being a finding, not silently inheriting the direct-use allowance;
12. approved dependency registry stale hash, missing edge, extra edge, duplicate edge, wrong target hash, wrong specifier, and wrong importer hash each failing closed.

Zero-finding positive-control output remains automatic implementation FAIL/non-vacuity failure.

### D. Output/schema additions — required

Extend `gmr3-arrangement-helper-compensating-audit/v3` with:

```text
dependency_registry_sha256
dependency_registry_schema_version
approved_dependency_edge_count
dependency_witness_count / dependency_finding_count / unresolved_dependency_count
capability_policy_schema_version
capability_allowance_witness_count
capability_finding_count
object_entries_allowance_occurrence_count
process_proxy_reflect_globalthis_use_count
canonical_dependency_digest / canonical_capability_policy_digest
```

The existing exact 10 computed-access pin requirement remains unchanged. Capability allowances and dependency edges are separate typed inventories; do not silently merge them into the 10-pin count.

### E. Review-count clarification — requested

The specification says “at least two independent non-implementer reviewers,” while the CTO ruling/handoff say Pluto probes plus one independent lane reviews. CTO should state explicitly that Pluto's independent probe verdict counts as one non-implementer implementation review and the separate lane supplies the second. Otherwise even a technically perfect implementation can fail procedurally.

## Options considered

| option | closure | cost/risk | recommendation |
|---|---|---|---|
| Finite approved dependency registry for all first-party edges + finite capability allowlist | Closes static and dynamic proxy channels; matches exact-corpus whitelist architecture | Moderate implementation cost; registry generation/review burden; drift invalidates stale outputs | **Recommended** |
| Prohibit only unpinned dynamic imports | Closes the easiest dynamic channel only | Static proxy import remains constructible; acceptance criterion unmet | Reject as insufficient |
| Recursive audit of all first-party dependency closure | Potentially closes proxies by inspection | Broadens semantics into product/test subject code; likely false positives and unbounded scope | Reject unless registry proves impossible |
| Declare proxy/capability interposition outside threat model | Lowest implementation cost | Materially narrows “zero constructible fixture-integrity bypass”; leaves known zero-finding channels | Only acceptable with explicit permanent claim restriction, not recommended |
| Occurrence-pin all 16 `Object.entries` uses | Maximum exactness | More review burden without meaningful added safety for a read-only allowance | Optional witness reporting, not required |

## Cost, risk, and stopping conditions

The amendment increases pre-implementation design cost but reduces much larger one-cycle failure risk. The corpus is small enough for the whitelist approach: 17 registered files, 16 current direct `Object.entries` uses, no current process/Proxy/Reflect/globalThis use in the lexical inventory. Implementation must stop before handoff if it cannot produce a finite dependency registry, cannot implement deterministic resolution, cannot produce nonzero positive controls, or must broaden into general JavaScript dataflow/soundness.

All existing stopping conditions remain. New explicit stop conditions:

1. any unapproved nonregistered first-party import is treated as a witness;
2. any process/Proxy/Reflect/globalThis or non-allowlisted Object capability use is absent from findings in the positive-control corpus;
3. dependency or capability inventories cannot bind exact hashes/counts/digests;
4. output claims general dependency security, general JavaScript safety, or final certification rather than exact-corpus compensating evidence.

## Recommended CTO disposition

Adopt the amendment before Code Health spends its one cycle. If implementation bytes have already been published, do not mutate or substitute them silently; CTO should decide whether the cycle is voided pre-review because the specification was incomplete, or whether review proceeds with these gaps treated as mandatory failure conditions.

OBS-1 remains separately unresolved and is not affected by this brief.
