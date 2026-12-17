# NOE — product/evidence boundary scanner hardening v19 pre-landing proposal (2026-12-17 ~13:20 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v19-2026-12-17.patch`
- Patch sha256: `76638cb1b02c895a5be4dabe7eda0a8648010290b77e34ba00cc65e70423922b`
- Schema after patch: `product-evidence-dependency-scan/v19`
- Supersedes v18 hash `9c08a88de6ae324a886d059c28096848ccf1be4a832597752ab9273139cb38f8`; addresses Pluto lexical-binding canon `2df16753` while preserving v18 execution witnessing, v17 containment, and v16 fail-closed capability/dynamic-code posture

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v19 lexical-provenance closure

Pluto `2df16753` reproduced v18 execution witnessing and containment but correctly failed batch inclusion because approved callee/root names were trusted without proving lexical module identity. v19 implements that narrow correction:

1. **Exact module provenance required.** Approved path transforms are accepted only when the callee is a verified `node:path`/`path` import or exact static `require('node:path')` binding; filesystem inventory transforms require verified `node:fs`/`fs`; temporary roots require verified `node:os`/`os`; `fileURLToPath` requires verified `node:url`/`url`.
2. **Approved transforms no longer trust bare names.** A local `function join(...)`, lookalike object, or unverified alias fails closed even when its shape matches `join`/`resolve`/`mkdtempSync`/`tmpdir`.
3. **Critical shadowing fails closed.** Local/shadowing bindings or reassignment of `path`, `fs`, `os`, `process`, `globalThis`, `global`, `__dirname`, or `require` invalidate dependent approved-root reasoning. The rule is intentionally file-wide and conservative: it can create false positives, but not a trusted-shadow false negative.
4. **Module-object mutation invalidates provenance.** Direct assignment/delete to verified module namespace properties and direct or constant-folded `Object.assign`/`Object.defineProperty`/`Object.defineProperties`/`Reflect.set`/`Reflect.defineProperty` mutation of those namespaces fail closed.
5. **`__dirname` exception narrowed as required.** Module-contained static join/resolve reasoning applies only for verified `node:path` `join`/`resolve` and an unshadowed `__dirname` first argument.
6. **Unique temporary roots narrowed as required.** `mkdtempSync` recognition requires verified `node:fs` `mkdtempSync`; the `path.join(os.tmpdir(), prefix)` chain requires verified `node:path.join` and verified `node:os.tmpdir`.
7. **Require identity is protected.** A local/fake `require` invalidates exact static `require('node:path')` provenance rather than allowing a forged module object.

## Positive controls added

The focused suite now includes Pluto's exact lexical-binding reproductions:

- local `function join` returning attacker-controlled `/tmp` input;
- local object shadowing `path.resolve`;
- lookalike `evil.resolve(__dirname, ...)` abusing the module-contained exception;
- shadowed `process.cwd()`;
- shadowed `os.tmpdir()` inside an otherwise valid unique-temp chain;
- fake `fs.mkdtempSync` plus fake `path.join` preserving the unique-temp shape.

Additional controls cover fake/shadowed `require`, reassignment of a require-created `path` binding, direct `Object.assign` module mutation, and constant-folded `Object['ass' + 'ign']` module mutation. All produce `evidence-opaque-input`.

## Performance/termination hardening

v19 memoizes pure lane-evidence literal containment and per-file parameter-resolution outcomes. This is not a semantic relaxation: it prevents exponential repeated analysis when the scanner analyzes its own large recursive validation machinery. The exact full scan now completes normally while preserving the same six deliberate collector findings.

## Preserved v16-v18 controls

All previous closures are preserved:

- object-capability roots, reflection/descriptors/copies, unresolved computed access, `globalThis`/`global`, `require`/`createRequire` capability rebinding, unresolved dynamic import, `eval`, and `new Function` fail closed when reaching evidence inputs;
- absolute literals and static/constant-folded parent escapes fail closed unless exactly allowlisted;
- containment is preserved through joins/resolves; fixed shared temporary inputs fail closed;
- process-control `cwd`/`shell` objects fail closed on opaque, spread, computed, fixed-shared, or environment-selected values;
- entrypoint identity uses `fileURLToPath`; every execution emits scan root/file counts/finding count; zero scanned files exits nonzero.

## Allowance registry classes

v19 carries forward 26 exact-file entries / 71 exact-line entries. The registry does not legitimize certification-consuming collector artifact bytes. Classes remain:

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
2. Execution witness: schema `product-evidence-dependency-scan/v19`, scan root repository working tree, 471 source files, 27 non-code files, 498 total files, finding count 6.
3. Empty-directory control exits 2 after emitting non-empty witness JSON with `filesScanned: 0`.
4. Focused scanner suite: 39/39 passing, including exact v8-v18 blocker reproductions and lexical-shadowing/module-mutation probes above.
5. `npx tsc --noEmit` exits 0.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts --max-warnings 0` exits 0.
7. `npm run scan:host-paths` exits 0: 2454 tracked files inspected before this evidence artifact was added.
8. `npm run scan:secrets` exits 0: 2454 tracked files inspected before this evidence artifact was added.
9. `node --check scripts/validation-witness.mjs` passes.
10. `git diff --check` passes for the patched source files.
11. Patch artifact is 2750 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Explicit residual limitations / review boundaries

1. The grammar is intentionally conservative, not a proof of full JavaScript semantics. Safety comes from fail-closed unknowns plus exact allowances, not arbitrary dataflow solving.
2. Lexical shadowing invalidation is deliberately file-wide rather than scope-precise. This can false-positive legitimate inner-scope uses; exact allowances or simpler bindings are required.
3. Module-object mutation detection covers direct assignment/delete and the listed Object/Reflect mutation forms including constant-folded member names; arbitrary indirect mutation through dynamic code remains outside static reach, but dynamic capability construction already fails closed when it reaches evidence inputs.
4. Module-relative containment is computed only for fully static verified-`node:path` `__dirname` join/resolve chains; more complex module-root derivations fail closed unless exactly allowlisted.
5. The scanner does not attempt runtime symlink race resolution; static canon containment and arrangement-root uniqueness are source-level controls.
6. Exact-line allowance rationales require independent review, especially the declared scanner/audit input domains and the reviewed CLI-selected rollup input.
7. Scanner self allowances remain pattern-granular but not self-hash-bound.
8. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
9. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
10. Final exact-candidate execution, exact pack rerun, and independent re-probe remain required.
11. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `76638cb1b02c895a5be4dabe7eda0a8648010290b77e34ba00cc65e70423922b`. Please specifically adjudicate (a) whether exact module provenance and shadow/mutation invalidation close canon `2df16753`, (b) whether file-wide conservative shadow invalidation is acceptable as a fail-closed static approximation, (c) whether unique-temp and `__dirname` exceptions remain correctly narrow, and (d) whether memoization introduces any semantic false-negative class requiring correction. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, synthetic-email canary defect, and settlement-test disposition remain certification blockers even if scanner evasion coverage passes.
