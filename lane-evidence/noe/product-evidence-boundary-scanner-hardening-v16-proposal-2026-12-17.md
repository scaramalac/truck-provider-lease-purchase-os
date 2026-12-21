# NOE — product/evidence boundary scanner hardening v16 pre-landing proposal (2026-12-17 ~11:45 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v16-2026-12-17.patch`
- Patch sha256: `95940e832517b2b8d35a9e3d574859ce7259a8a0db2995ef6f7bc4841124be2f`
- Reviewed base: integration product/validation content at `c7624d22` before this evidence commit
- Schema after patch: `product-evidence-dependency-scan/v16`
- Supersedes v15 hash `42d97bb632fc04ce96fcced24a25587c21e3d943a6f5caea952f573a9bcde8f7`; addresses Pluto acceptance boundary canon `0eb9103c`

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while IVC-R9/R10/R11 final assembled bytes remain under batch review.

## v16 closure claims: bounded grammar, not another shape patch

Pluto `0eb9103c` required stopping iterative dataflow patching. v16 therefore changes the validation/test evidence-input rule from environment-shape tracking to a fail-closed bounded grammar. In validation/test surfaces, non-object arguments reaching filesystem/process evidence-input calls must be one of:

1. literal or constant-folded canon-contained path/string construction;
2. approved runtime roots `process.cwd()` or `process.execPath` (plus narrowly reviewed runtime module/temp roots used by test isolation);
3. exact-line/exact-byte registered validation-input allowances;
4. approved deterministic path/string transformations whose inputs themselves satisfy the grammar;
5. approved local/static helper calls whose inputs satisfy the grammar.

Everything else fails closed, including object-capability roots, reflection/descriptors/copies, unresolved computed access, `globalThis`/`global`, `require`/`createRequire` capability rebinding, unresolved dynamic import, `eval`, and `new Function`.

Additional structural closures:

1. Exact v15 repros are positive controls: `require('node:process')`, `createRequire(import.meta.url)('node:process')`, `eval('process')`, and `new Function('return process')()` all produce findings.
2. Cross-file validation helper reachability now treats process/global object roots and dynamic capability construction as controlled, so the same repros fail closed when passed through an imported helper; literal helper inputs remain clean in probe testing.
3. Arrangement-plane in-place test mutation reads are distinguished from immutable evidence consumption only when the read is nested in a mutation of the same target.
4. A scoped/scoping correction prevents same-named outer variables from contaminating function parameter analysis.
5. Constructor parameter properties, destructured object parameters, explicit/post-construction instance assignment, constructor-wrapped copies, Reflect/property-descriptor extraction, global-root rebinding, unresolved computed access, and prior process-capability closures are preserved.

## Exact-line validation grammar allowance registry

Because the bounded grammar is deliberately conservative, v16 adds `VALIDATION_GRAMMAR_INPUT_ALLOWANCES`: exact-line, exact-file-sha256 allowances for arrangement-plane test mutation, reviewed CLI parser outputs, canonical repository inventory enumeration, and declared scanner/audit input domains. Important properties:

1. allowances are line-numbered and file-hash-bound; any byte change in the target file disables the allowance and fails closed;
2. scanner self-allowances remain unhashbound because self-hash is recursively unstable;
3. these allowances do **not** refresh, expand, or legitimize integrated-validation collector bytes;
4. the deliberate six collector findings remain active and visible;
5. this registry is itself a review object: if Pluto/Security rejects the arrangement-plane/canon-inventory rationale or wants narrower regexes/rationales, the correct outcome is FAIL/amendment before landing, not silent weakening.

## Validation-witness legitimacy repair included

The patch preserves and carries forward the witness hardening from v9-v15: no host-specific executable fallback, no hard-coded `PGPASSWORD` fallback, explicit/minimal child environment, executable identity/hash/version provenance, realpath output containment including direct children, atomic no-replace publication, canonical JSON written last, and cleanup restricted to files created by the current process. This repair still requires independent pre-landing PASS and CTO batch disposition.

## Validation performed on the exact patched working tree

1. `npm run scan:evidence-dependencies` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Focused scanner suite: 35/35 passing, including exact v8-v15 blocker reproductions and the four dynamic-capability v15 repros.
3. Cross-file probe: imported-helper inputs using `eval('process')`, `require('node:process')`, and direct `process.env` produce findings; a literal fixture input produces none.
4. `npx tsc --noEmit` exits 0.
5. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts --max-warnings 0` exits 0.
6. `npm run scan:host-paths` exits 0: 2346 tracked files inspected.
7. `npm run scan:secrets` exits 0: 2346 tracked files inspected.
8. `node --check scripts/validation-witness.mjs` passes.
9. `git diff --check` passes for the patched source files.
10. Patch artifact is 2258 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Explicit residual limitations / review boundaries

1. The grammar is intentionally conservative, not a proof of full JavaScript semantics. Its safety comes from fail-closed unknowns plus exact allowances, not solving arbitrary dataflow.
2. Exact-line allowance rationales require independent review. In particular, reviewers should test whether release-candidate audit/generated-artifact inputs are acceptable as declared audit-domain inputs or require stronger artifact-backed binding.
3. Scanner self allowances remain pattern-granular but not self-hash-bound.
4. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
5. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
6. Final exact-candidate execution, exact pack rerun, and independent re-probe remain required.
7. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `95940e832517b2b8d35a9e3d574859ce7259a8a0db2995ef6f7bc4841124be2f`. Please specifically adjudicate (a) whether the bounded grammar now meets the `0eb9103c` acceptance boundary, (b) whether exact-line/exact-byte arrangement-plane and canon-inventory allowances are legitimate, and (c) whether any allowance must be narrowed before batch inclusion. The deliberate collector red state, IVC-R9/R10/R11 final-byte review, witness batch disposition, binding-RC provisioning freshness rule, synthetic-email canary defect, and settlement-test disposition remain certification blockers even if scanner evasion coverage passes.
