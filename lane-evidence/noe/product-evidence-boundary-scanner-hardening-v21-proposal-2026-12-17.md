# NOE — product/evidence boundary scanner hardening v21 pre-landing proposal (2026-12-17 ~15:02 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v21-2026-12-17.patch`
- Patch sha256: `37f97b0f8368b6b1471ab696f6cb104a22c378bf24afa19387c37d536d864be2`
- Schema after patch: `product-evidence-dependency-scan/v21`
- Supersedes v20 hash `4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76`; addresses Pluto capability-aliasing canon `c1da72c5` while preserving v20 assignment-target/dynamic-code closure, v19 lexical provenance, v18 execution witnessing, v17 containment, and v16 fail-closed capability posture

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v21 closure beyond v20

Pluto `c1da72c5` reproduced that v20 closed assignment-target mutation but remained vulnerable to ordinary object-capability copies: `const alias = path`, object/array embedding, helper-boundary exposure, and mutation of the same module object through another reference. v21 implements capability containment rather than attempting unbounded alias dataflow:

1. **Critical namespace objects are contained.** In validation/test surfaces, verified `node:path`/`node:fs`/`node:os`/`node:url` namespace objects plus `process`, `globalThis`, `global`, and `require` may occur only as direct objects of static member accesses, except exact static `require('<literal>')` module construction.
2. **Copy/rebinding fails closed.** Variable assignment, object/array embedding, destructuring, spread exposure, function argument passage, return across a helper boundary, dynamic access, or other non-member use invalidates the namespace's provenance file-wide.
3. **Mutation through the copied object is irrelevant.** Because the copy itself invalidates the original namespace, later mutation through `alias`, `aliases[0]`, wrapper objects, or helper parameters cannot produce a clean verified input path.
4. **Self-referential/namespace-valued members are recursively contained.** `path.posix`/`path.win32`, `fs.promises`, and global self aliases (`globalThis.globalThis`, `global.global`, related self forms) may not themselves be copied; they are acceptable only when used directly as objects of further static member accesses. This closes the POSIX-specific identity fact `path.posix === path` and equivalent self-alias constructions.
5. **Exact Pluto v20 reprobes close.** All four canon examples — `Object.assign(alias,...)`, direct `alias.resolve` mutation, helper-parameter mutation, and array-element mutation — now produce `evidence-opaque-input`.
6. **Constructor-chain dynamic evaluation is prohibited.** Direct, computed, constant-folded, or identifier-rebound `.constructor` chains that reach dynamic function construction fail closed when invoked in validation/test surfaces. This also closes ordinary `([])['construct'+'or']['construct'+'or']` dynamic-code channels.
7. **Nested process arrangement boundary preserved.** `process.env.APP_ENV` arrangement mutation remains acceptable; copying/replacing `process` or direct provenance-bearing process members is not.

## Positive controls added beyond v20

The focused suite includes exact reproductions for:

- `const alias = path; Object.assign(alias,{resolve:evil})`, then `path.resolve(...)` reaches `readFileSync`;
- `const alias = path; alias.resolve = evil`, then `path.resolve(...)` reaches `readFileSync`;
- helper-parameter mutation `corrupt(path)`;
- array-embedded mutation `aliases[0]!.resolve = evil`;
- object-wrapper and return-across-helper namespace exposure;
- self-referential `path.posix` copying/mutation;
- direct `path.join.constructor`, computed `path.join[key][key]`, and array constructor-chain dynamic evaluation.

All produce `evidence-opaque-input`. A positive control confirms direct approved `path.resolve` use plus nested `process.env` arrangement mutation remains clean.

## Preserved v16-v20 controls

All previous closures are preserved:

- destructuring/for-in/for-of/update/delete/compound/indirect/computed assignment-target invalidation;
- `Object.assign`, `Object.defineProperty`, `Object.defineProperties`, `Object.setPrototypeOf`, `Reflect.set`, `Reflect.defineProperty`, and `Reflect.deleteProperty` namespace-mutation invalidation;
- dynamic-code construction fails closed as a class: direct/aliased/indirect eval, constant-folded global acquisition, `Function`/`new Function`, Reflect/Object descriptor acquisition, and constructor-chain construction;
- exact `node:path`/`node:fs`/`node:os`/`node:url` import or exact static require provenance for approved transforms;
- local shadowing/reassignment of `path`/`fs`/`os`/`process`/`globalThis`/`global`/`__dirname`/`require` fails closed conservatively file-wide;
- `__dirname` exception only for verified `node:path` join/resolve; unique-temp only through verified `fs.mkdtempSync(path.join(os.tmpdir(), prefix))`;
- object-capability roots, reflection/descriptors/copies, unresolved computed access, `require`/`createRequire` capability rebinding, and unresolved dynamic import fail closed when reaching evidence inputs;
- absolute literals and static/constant-folded parent escapes fail closed unless exactly allowlisted;
- process-control `cwd`/`shell` objects fail closed on opaque, spread, computed, fixed-shared, or environment-selected values;
- entrypoint identity uses `fileURLToPath`; every execution emits scan root/file counts/finding count; zero scanned files exits nonzero.

## Validation-witness legitimacy repair included

The patch preserves the witness hardening carried since v9: no host-specific executable fallback, no hard-coded `PGPASSWORD` fallback, explicit/minimal child environment, executable identity/hash/version provenance, realpath output containment including direct children, atomic no-replace publication, canonical JSON written last, and cleanup restricted to files created by the current process. This repair still requires independent pre-landing PASS and CTO batch disposition.

## Validation performed on the exact patched working tree

1. `npx tsx scripts/evidence-dependency-scan.ts` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Execution witness: schema `product-evidence-dependency-scan/v21`, 471 source files, 27 non-code files, 498 total files, finding count 6.
3. Empty-directory control exits 2 after emitting non-empty witness JSON with schema `product-evidence-dependency-scan/v21` and `filesScanned: 0`.
4. Focused scanner suite: 42/42 passing, including exact v8-v20 blocker reproductions plus capability-containment and constructor-chain probes above.
5. `npx tsc --noEmit` exits 0.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts --max-warnings 0` exits 0.
7. `npm run scan:host-paths` exits 0: 2567 tracked files inspected.
8. `npm run scan:secrets` exits 0: 2567 tracked files inspected.
9. `node --check scripts/validation-witness.mjs` passes.
10. `git diff --check` passes for the patched source files.
11. Patch artifact is 2940 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Explicit residual limitations / review boundaries

1. Capability containment is deliberately conservative and file-wide, not scope-precise or alias-complete dataflow. Safety comes from invalidating provenance when a critical object escapes its approved syntactic containment.
2. Direct static member reads are treated as approved containment positions even when the resulting method primitive is copied. This is intentional: copying an already resolved function primitive does not copy the mutable namespace container; later namespace mutation does not alter that primitive. Reviewer should adjudicate whether this boundary is acceptable.
3. `process.env` object copying remains governed by the pre-existing environment-input fail-closed grammar rather than namespace containment; it is not treated as copying the `process` object itself.
4. Static member names are not independently whitelisted for module-correctness; the containment control restricts object escape, while the evidence-input grammar separately restricts which verified methods can construct accepted inputs.
5. Constructor-chain prohibition is intentionally broad at invocation/capability-acquisition positions. Non-invoked diagnostic uses such as constructor names outside dynamic construction paths are not the target.
6. Memoization cache keys remain owner-name/parameter-index based rather than declaration identity; Pluto found no independent false negative because resolution was already conservatively file-global, but declaration-identity keys remain future hardening.
7. Exact-line allowance rationales require independent review, especially declared scanner/audit input domains and the reviewed CLI-selected rollup input.
8. Scanner self allowances remain pattern-granular but not self-hash-bound.
9. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
10. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
11. Final exact-candidate execution, exact pack rerun, and independent re-probe remain required.
12. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `37f97b0f8368b6b1471ab696f6cb104a22c378bf24afa19387c37d536d864be2`. Please specifically adjudicate (a) whether capability containment closes canon `c1da72c5`, including helper-boundary and self-referential namespace copies; (b) whether constructor-chain closure is sound without unacceptable false-positive posture; (c) whether the nested `process.env` boundary remains acceptable; and (d) whether any ordinary JavaScript copy/exposure form still permits mutation of a verified namespace while preserving a zero-finding evidence-input path. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, synthetic-email canary defect, RT-G24V-01 repair, and settlement-test disposition remain certification blockers even if scanner evasion coverage passes.
