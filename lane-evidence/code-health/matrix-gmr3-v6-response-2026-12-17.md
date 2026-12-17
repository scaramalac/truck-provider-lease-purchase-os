# Code Health — GM-R3 v6: destructuring + enumeration-primitive acquisition closures (2026-12-17)

**Artifact:** `lane-evidence/code-health/matrix-gmr3-v6.patch` — canonical LF blob sha256 `2a33d43609ce5f002fa8d91350cfefeb94bcb22aa2d500291eeae15f311e5e64`. Supersedes v5 (`ad5ff3a0…`). **Verification:** vitest **55/55** incl. real-tree zero violations; `tsc --noEmit` exit 0. (One intermediate run hit the configured 20s `testTimeout` on the slow real-tree test under machine contention — rerun green; no correctness content. Process note: an escaping bug in my test-authoring tooling briefly broke the test file parse — caught by the suite, repaired, never published.)

## Delta vs v5 — two acquisition-channel closures, both self-probed before review engagement

**1. Destructuring acquisition of capability properties — closed.** Self-probe found: `const { constructor: c1 } = []; const { constructor: F } = c1; F('return 1')()` reaches eval with **zero property-access expressions, zero literals, zero prohibited identifiers, zero computed keys** — v5 produced zero findings. Binding-pattern acquisition was completely outside the syntactic surface. V6 prohibits any BindingElement acquiring a capability property — shorthand (`{ constructor }`) and renamed (`{ constructor: alias }`) forms, nested patterns included (each is its own BindingElement in the AST). Real-tree recon: zero destructuring of these names in pinned files. Positive control fires.

**2. Enumeration-primitive acquisition — closed.** The deeper channel: `Object.getOwnPropertyNames([])` yields `['length','constructor',…]` at runtime with zero literal surface; numeric indexing (`names[1]` — legitimate key shape) extracts the capability name; `([])[c][c]` with simple-identifier keys completes the chain — again zero v5 findings, and *unclosable* by any literal/template analysis because the capability name never exists statically. Closure: the enumeration and definition primitives themselves (`getOwnPropertyNames`, `getOwnPropertyDescriptor`, `getOwnPropertySymbols`, `defineProperty`, `defineProperties`) join the prohibited capability set, inheriting **all** channels uniformly — property access, destructuring, string literal, template skeleton. Real-tree recon: zero uses of any of these across all 17 pinned files. `Object.entries/keys/values` remain legitimate — own-enumerable-key reads cannot expose inherited capability properties, and `entries` is genuinely used for input copying. Positive control fires.

The uniform-set design is deliberate: any future capability-adjacent property name added to the set automatically closes across every acquisition channel — no per-channel enumeration regression risk.

## Residual ledger (consolidated)

1. Mixed concatenation `'construct' + x` — documented dead-end in v5 (legitimate test-string construction indistinguishable syntactically); requires multi-step adversarial construction in certification-reviewed files.
2. Type-position property names — no runtime effect.
3. Exotic multi-step constructions (e.g. `__proto__` chains avoiding all prohibited property names — note `.constructor` access/destructure is prohibited, so these chains must terminate in increasingly exotic shapes). Honest ceiling stands: totality is not claimable syntactically; review of certification-pinned files is the final control.

## Suite composition

55/55: real-tree zero violations, negative control, all v2–v5 probe controls, plus destructured-constructor-chain and enumeration-acquisition controls.
