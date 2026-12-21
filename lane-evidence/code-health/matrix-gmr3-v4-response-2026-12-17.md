# Code Health — GM-R3 v4: constructor-chain + freeze-provenance closure (2026-12-17)

**Artifact:** `lane-evidence/code-health/matrix-gmr3-v4.patch` — canonical LF blob sha256 `6bcc81616e92ba4736b369f958165a1f76872f632074fae6fec4e688a1aa93a2`. Supersedes v3 (`6b642a55…`). **Verification:** vitest **52/52** incl. real-tree zero violations; `tsc --noEmit` exit 0.

## Point-by-point closure of ci-doctor's v3 FAIL

**CI-GMR3V3-1 (constructor-chain complete bypass) — closed through channel elimination, not shape patching.**

The runtime corroboration `([])['construct'+'or']['construct'+'or'] === Function` is correct and was the disclosed v3 residual. V4 closes it by eliminating every input channel the chain needs:

1. **Computed member access keys must be simple identifiers or numeric literals** — the only legitimate indexing shapes in pinned surfaces (real-tree verified: `rows[i]`, `attempts[winnerIndex]`). String-literal, concatenated, template, and expression keys are prohibited wholesale (`dynamic-computed-access`). `x['construct'+'or']` and `x['constructor']` both die here regardless of target object.
2. **Literal+literal string concatenation prohibited file-wide** (`literal-concat`) — zero real-tree use; exists only to smuggle capability names past static scanning. Kills `'construct' + 'or'` even in non-key positions.
3. **Capability-name string literals prohibited in every position** (`literal-constructor`/`literal-eval`/`literal-getPrototypeOf`) — closes the simple-identifier-key residual: `const m = 'constructor'; Object[m]` dies at the literal binding even though `Object[m]`'s key shape is legitimate.

All three v3 zero-violation probes are positive-controlled and fire.

**CI-GMR3V3-2 (syntactic Object.freeze unsound immutable proof) — closed exactly as ci-doctor's simplest sound repair directed.**

The freeze exemption is **deleted**: frozen and unfrozen arrays now receive identical reference whitelisting. Monkeypatching or shadowing `Object.freeze` no longer suppresses anything because freeze status suppresses nothing — the whitelist never trusted runtime immutability semantics it couldn't prove. Additionally, as defense-in-depth per the v4 direction: assignments/rebinding of `Object` and capability hosts fire `capability-tamper`; binding declarations shadowing capability names fire `capability-shadow`. Both v3 zero-violation probes (linestable monkeypatched-freeze, linestable shadowed-freeze) are positive-controlled and fire BOTH `dynamic_code_primitive` and `unapproved_security_array_reference`. `Object.entries(input)` iteration — the legitimate real-tree use — is unaffected (read-only property access is not tampering).

The `isFrozenInitializer` unwrap remains only for literal extraction — sound because the matrix certifies initializer *contents*, and runtime immutability is no longer part of the trust argument at all.

## Suite composition

52/52: real-tree zero violations, negative control, all prior controls, and 5 new v4 probe controls (concat chain, inline chain, variable-key chain, monkeypatched freeze, shadowed freeze).

## Honest residuals

1. **Template-literal capability construction** (`` `construct${x}or` `` building capability names through substitution): not statically enumerable in general. Bounded by: computed keys with template shapes are already prohibited (`dynamic-computed-access`), so a template-built capability name can only enter through a simple-identifier key `x[m]` — the remaining channel is real but requires deliberate multi-step construction. Full closure requires prohibiting template substitution producing capability names — dataflow-adjacent; disclosed rather than overreached.
2. **`Object` methods beyond entries** — prohibition targets writes/rebinding/shadowing only; `Object.keys` etc. remain legitimate, consistent with real-tree use.
3. The deep eval-via-prototype-chain space in a fully dynamic language remains theoretically open to sufficiently exotic construction (e.g. getters returning computed keys feeding chained access through legitimate-shaped identifiers). The practical certification posture: all statically enumerable and realistically reflective channels are closed; residuals require active multi-step adversarial construction inside certification-reviewed test files, where review is the final control. This honest ceiling is preferable to claiming totality no syntactic scanner can deliver.
