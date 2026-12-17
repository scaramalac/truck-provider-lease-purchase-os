# Code Health — GM-R3 v7: computed-access channel closure + destructuring-assignment closure + scan-cost repair (2026-12-17)

**Artifact:** `lane-evidence/code-health/matrix-gmr3-v7.patch` — canonical LF blob sha256 `2e6e7907f326ec2caac06e9dfc77f219ffc5fcdb2dda3e3f541f8372b0df5b9f`. Supersedes v6 (`2a33d436…`). **Verification:** vitest **59/59** incl. real-tree zero violations; `tsc --noEmit` exit 0.

## Point-by-point closure of ci-doctor's v5 FAIL

**CI-GMR3V5-1 (destructuring reaches Function, zero findings) — closed in full, both positions.**

- *Binding-position* destructuring was already closed in v6 (`const { constructor: c1 } = []`) — ci-doctor's exact probe shape is positive-controlled since v6.
- *Assignment-position* destructuring (`({ constructor: F } = x)` — object-literal syntax, no BindingElements) is closed in v7: every `=` assignment whose LHS is an object/array literal is walked recursively; capability property names anywhere in the target structure fire `destructure-<name>`. Binding-position coverage is by class — all BindingElements regardless of nesting — and assignment-position coverage completes the class. Positive control fires.

**CI-GMR3V5-2 (simple-identifier computed keys — the unbounded channel) — closed at the channel level, per ci-doctor's required repair option (b).**

Ci-doctor was correct that string-shape enumeration cannot converge (join/slice/charcode/replace were all live in v5/v6). V7 eliminates the channel itself:

1. **Element-access keys must be numeric literals.** Numeric indices cannot spell capability names — `obj[0]` coerces to property `'0'`, never `'constructor'` — so this is a sound syntactic boundary, not a shape enumeration.
2. **The 8 legitimate read sites are refactored** in `tests/unit/admin-optimistic-concurrency.test.ts`: `attempts[winnerIndex]!` → `attempts.at(winnerIndex)!` (and loserIndex likewise). `.at()` is *semantically* numeric-only — even a string argument coerces through NaN to `undefined`, so the method form is inherently incapable of property acquisition. Verified: sites are outside all registered helper bodies (bodySha256 pins undisturbed) and edits are within-line (approvedCallSites line pins undisturbed) — **the matrix registry requires no re-registration**. The refactor is semantics-preserving for non-negative integer indices, which `winnerIndex`/`loserIndex` are by construction; DB-backed behavioral verification is the batch's authorized-DB gate (this lane has no database — environmental limitation disclosed, not hidden).
3. **Adjudicated residual form:** simple-`=` assignment writes with identifier keys (`base[key] = 'not-a-uuid'` — real-tree parametric fixture mutation) remain permitted because writes cannot acquire capabilities — assignment never reads the target property, and any setter it might trigger is static in-file code subject to the same scanning. Compound assignments (`+=` etc.) read and are NOT exempt. This is a semantic class distinction, documented as the single adjudicated indexing form per ci-doctor's option (a) framing.

Both ci-doctor probe shapes (join-constructed and charcode-synthesized keys) are positive-controlled and fire `dynamic-computed-access` at the key channel regardless of how the string was built — no string analysis involved. A precision control verifies the write exemption does not over-fire.

## CI-health observation — scan cost repaired

Ci-doctor measured 9.6x evaluation-cost regression (1205ms baseline → 11538ms v5). Root cause found: `evaluateParameterMatrix` iterates per-helper entries (19), re-reading, re-parsing, and re-running the file-wide corruption scan per entry even when multiple helpers share one file. V7 installs content-keyed memoization (key = path + length + sha256 + exempt-set fingerprint — scratch-file rewrites can never serve stale results; bounded at 64 entries). Measured on this host with identical driver shape: **2602ms, zero violations** — ~4.4x faster than v5, within ~2.2x of pristine baseline despite the substantially larger check surface. The memoization is a pure function of inputs — semantically transparent.

## Residual ledger (consolidated)

1. Mixed concatenation — dead-end documented in v5 — is now **moot for capability acquisition**: the key channel is closed, so even a successfully constructed `'constructor'` string cannot be used to read a capability through computed access. (It could still be *written*, harmless.) This residual is withdrawn.
2. Type-position property names — no runtime effect.
3. Writes with identifier keys could in principle prototype-pollute fixture data — documented adjudicated form; cannot reach capability acquisition.
4. The honest ceiling stands for exotic constructions, but note the v7 closure is structural: with computed reads numeric-only, destructuring/binding acquisition prohibited by class, enumeration primitives prohibited, and capability literals/templates prohibited, remaining paths require capabilities to enter through channels not yet enumerated. I no longer assert a specific open syntactic channel.

## Suite composition

59/59: real-tree zero violations, negative control, all v2–v6 probe controls, plus join-key, charcode-key, destructuring-assignment, and write-exemption precision controls.
