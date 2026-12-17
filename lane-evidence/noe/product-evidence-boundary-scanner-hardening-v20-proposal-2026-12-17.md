# NOE — product/evidence boundary scanner hardening v20 pre-landing proposal (2026-12-17 ~14:00 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v20-2026-12-17.patch`
- Patch sha256: `4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76`
- Schema after patch: `product-evidence-dependency-scan/v20`
- Supersedes v19 hash `76638cb1b02c895a5be4dabe7eda0a8648010290b77e34ba00cc65e70423922b`; addresses Pluto assignment-target canon `b3eb5add` plus Noe's disclosed dynamic-code namespace-corruption hold while preserving v19 lexical provenance, v18 execution witnessing, v17 containment, and v16 fail-closed capability posture

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v20 closure beyond v19

Pluto `b3eb5add` reproduced that v19 closed all six exact lexical reprobes but remained vulnerable to ordinary JavaScript assignment-target forms. Separately, Noe disclosed that dynamic code could corrupt verified module bindings even when the dynamic-code expression did not itself reach the evidence-input call. v20 implements the narrow combined correction:

1. **Destructuring assignment-target invalidation.** Object/array destructuring assignment targets are traversed; `({ resolve: path.resolve } = { resolve: evil })` invalidates the verified `path` namespace.
2. **For-in/for-of target invalidation.** Non-declaration assignment targets such as `for (path.resolve of [evil])` invalidate the verified namespace, including destructured nested targets.
3. **Update/delete/compound assignment invalidation.** Direct member update, delete, and assignment-operator forms targeting verified namespace members fail closed.
4. **Indirect target forms.** Parenthesized/as-wrapped, computed-member, nested object/array destructuring targets are invalidated conservatively.
5. **Reflect/Object mutation surface expanded.** Constant-folded or direct `Object.assign`, `Object.defineProperty`, `Object.defineProperties`, `Object.setPrototypeOf`, `Reflect.set`, `Reflect.defineProperty`, and `Reflect.deleteProperty` targeting verified module namespaces invalidate provenance.
6. **Dynamic-code construction prohibited as a class in validation/test surfaces.** Direct, aliased, indirect `(0, eval)`, constant-folded `globalThis['ev'+'al']`, `Function`/`new Function`, and Reflect/Object descriptor acquisition of `eval`/`Function` fail closed even when used only for module mutation rather than directly as an evidence input.
7. **Legitimate nested process arrangement remains allowed.** Direct member replacement of `process`/`globalThis`/module namespaces is prohibited, but nested arrangement mutations such as `process.env.APP_ENV` are not falsely treated as replacement of approved `process.cwd`/`process.execPath` methods.

## Positive controls added beyond v19

The focused suite includes exact reproductions for:

- Pluto object-destructuring namespace mutation: `({ resolve: path.resolve } = { resolve: evil as never })` then `path.resolve(...)` reaches `readFileSync`;
- Pluto for-of namespace mutation: `for (path.resolve of [evil as never]) {}` then `path.resolve(...)` reaches `readFileSync`;
- direct delete/update namespace mutation;
- `Reflect.deleteProperty` and `Object.setPrototypeOf` namespace mutation;
- `eval` module mutation without eval reaching the input call;
- aliased eval, indirect `(0, eval)`, constant-folded `globalThis['ev'+'al']`, and Reflect-acquired eval;
- `new Function` module mutation.

All produce `evidence-opaque-input`.

## Preserved v16-v19 controls

All previous closures are preserved:

- exact `node:path`/`node:fs`/`node:os`/`node:url` import or exact static require provenance for approved transforms;
- local shadowing/reassignment of `path`/`fs`/`os`/`process`/`globalThis`/`global`/`__dirname`/`require` fails closed conservatively file-wide;
- fake require invalidates require-derived module provenance;
- `__dirname` exception only for verified `node:path` join/resolve; unique-temp only through verified `fs.mkdtempSync(path.join(os.tmpdir(), prefix))`;
- object-capability roots, reflection/descriptors/copies, unresolved computed access, `require`/`createRequire` capability rebinding, and unresolved dynamic import fail closed when reaching evidence inputs;
- absolute literals and static/constant-folded parent escapes fail closed unless exactly allowlisted;
- process-control `cwd`/`shell` objects fail closed on opaque, spread, computed, fixed-shared, or environment-selected values;
- entrypoint identity uses `fileURLToPath`; every execution emits scan root/file counts/finding count; zero scanned files exits nonzero.

## Performance/termination hardening

v20 carries forward v19 memoization of pure lane-evidence literal containment and per-file parameter-resolution outcomes. This prevents exponential repeated analysis when the scanner analyzes its own large recursive validation machinery. Pluto did not independently reproduce a memoization false negative, but correctly notes cache keys should eventually use declaration identity rather than name/index; that remains a disclosed hardening item.

## Allowance registry classes

v20 carries forward 26 exact-file entries / 71 exact-line entries. The registry does not legitimize certification-consuming collector artifact bytes. Classes remain:

1. repo-inventory/canonical-source enumeration;
2. canonical-artifact or declared scanner input domain;
3. reviewed CLI-selected audit input;
4. arrangement-plane output/fixture mutation;
5. scanner self-inventory, pattern-granular but not self-hash-bound because recursive self-hash is unstable.

Mechanical binding remains exact-line plus exact-file-sha256: any byte change in the target file disables the allowance and fails closed.

## Validation-witness legitimacy repair included

The patch preserves the witness hardening carried since v9: no host-specific executable fallback, no hard-coded `PGPASSWORD` fallback, explicit/minimal child environment, executable identity/hash/version provenance, realpath output containment including direct children, atomic no-replace publication, canonical JSON written last, and cleanup restricted to files created by the current process. This repair still requires independent pre-landing PASS and CTO batch disposition.

## Validation performed on the exact patched working tree

1. `npx tsx scripts/evidence-dependency-scan.ts` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Execution witness: schema `product-evidence-dependency-scan/v20`, 471 source files, 27 non-code files, 498 total files, finding count 6.
3. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v20` and `filesScanned: 0`.
4. Focused scanner suite: 40/40 passing, including exact v8-v19 blocker reproductions plus assignment-target/dynamic-code probes above.
5. `npx tsc --noEmit` exits 0.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts --max-warnings 0` exits 0.
7. `npm run scan:host-paths` exits 0: 2522 tracked files inspected.
8. `npm run scan:secrets` exits 0: 2522 tracked files inspected.
9. `node --check scripts/validation-witness.mjs` passes.
10. `git diff --check` passes for the patched source files.
11. Patch artifact is 2868 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Explicit residual limitations / review boundaries

1. The grammar is intentionally conservative, not a proof of full JavaScript semantics. Safety comes from fail-closed unknowns plus exact allowances, not arbitrary dataflow solving.
2. Lexical shadowing invalidation is deliberately file-wide rather than scope-precise. This can false-positive legitimate inner-scope uses; exact allowances or simpler bindings are required.
3. Nested process mutations are out of namespace-corruption scope unless they replace direct provenance-bearing members; this boundary is necessary to permit ordinary arrangement-plane environment mutation and is disclosed for review.
4. Module-object mutation detection covers direct assignment-target forms and the listed Object/Reflect forms including constant-folded member names. Arbitrary side effects inside ordinary statically imported modules remain outside the scanner's evidence-input-construction threat boundary.
5. Memoization cache keys remain owner-name/parameter-index based rather than declaration identity; Pluto found no independent false negative because resolution was already conservatively file-global, but declaration-identity keys remain future hardening.
6. Module-relative containment is computed only for fully static verified-`node:path` `__dirname` join/resolve chains; more complex module-root derivations fail closed unless exactly allowlisted.
7. The scanner does not attempt runtime symlink race resolution; static canon containment and arrangement-root uniqueness are source-level controls.
8. Exact-line allowance rationales require independent review, especially declared scanner/audit input domains and the reviewed CLI-selected rollup input.
9. Scanner self allowances remain pattern-granular but not self-hash-bound.
10. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
11. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
12. Final exact-candidate execution, exact pack rerun, and independent re-probe remain required.
13. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76`. Please specifically adjudicate (a) whether assignment-target and Object/Reflect invalidation close canon `b3eb5add`, (b) whether dynamic-code prohibition as a class closes the disclosed module-corruption channel without unacceptable false-positive posture, (c) whether the nested `process.env` boundary is acceptable, and (d) whether any residual ordinary JavaScript mutation form still invalidates verified namespace provenance. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, synthetic-email canary defect, RT-G24V-01 repair, and settlement-test disposition remain certification blockers even if scanner evasion coverage passes.
