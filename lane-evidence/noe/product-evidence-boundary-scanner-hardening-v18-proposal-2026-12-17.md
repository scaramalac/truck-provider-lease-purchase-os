# NOE — product/evidence boundary scanner hardening v18 pre-landing proposal (2026-12-17 ~12:30 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v18-2026-12-17.patch`
- Patch sha256: `9c08a88de6ae324a886d059c28096848ccf1be4a832597752ab9273139cb38f8`
- Reviewed base: integration product/validation content at `deae9301` before this evidence commit
- Schema after patch: `product-evidence-dependency-scan/v18`
- Supersedes v17 hash `3e5d62e4c04fc757265af39d18ce16f990fbc63d6c568e468863e2323d2721cd`; addresses Pluto execution-shape canon `523d24be` while preserving the v17 grammar correction for `3df949b3`

This artifact deliberately preserves the collector red state: it does **not** hash-refresh integrated-validation collector bytes while final assembled collector bytes remain under batch review.

## v18 closure claims beyond v17

Pluto `3df949b3` accepted the v16 bounded-grammar direction and required a narrow semantic correction: canon containment/provenance. v17 implements that correction without abandoning the fail-closed capability/dynamic-code posture.

1. **Absolute literal paths fail closed** in validation/test evidence-input positions unless covered by an exact-line/exact-byte allowance. POSIX absolute, UNC/rooted, home-rooted, and Windows drive/drive-relative forms are rejected.
2. **Static parent escapes fail closed.** Literal and constant-folded `..` path segments are rejected, including fragmented construction such as `'.' + '.'` and array-join constant folding.
3. **Containment is preserved through joins/resolves.** `path.resolve(process.cwd(), '../outside')` fails closed. A narrow module-local exception recognizes fully static `path.resolve/join(__dirname, ...)` only when the literal segment walk never escapes the repository containing the current module; this preserves legitimate `tests/unit -> repoRoot` canon inventory reads while rejecting additional parent escapes.
4. **Fixed shared temporary inputs fail closed.** Bare `os.tmpdir()`/`tmpdir()` is no longer a general evidence root, so `path.join(os.tmpdir(), 'fixed-shared-validation-input.json')` fails. `mkdtempSync` remains approved only as a locally unique arrangement root, including the ordinary `mkdtempSync(path.join(os.tmpdir(), 'prefix-'))` shape or a grammar-contained parent.
5. **`process.argv[1]` removed as a general evidence-input root.** Entrypoint/self-identity comparisons remain outside the evidence-input grammar; any evidentiary use requires exact allowance.
6. **Template static segments are containment-checked.** Dynamic template expressions must satisfy the grammar, and static template fragments may not introduce absolute roots or parent segments.
7. **Unsafe string mutation transforms removed.** `replace`, `slice`, `trim`, `concat`, and `toString` are no longer implicit grammar-preserving path transforms because they can manufacture leading separators or parent segments. Statically constant-folded construction is evaluated as a whole before classification.
8. **Process control options fail closed.** For child-process calls in validation/test surfaces, object-option `cwd` and `shell` values must satisfy the same grammar; fixed absolute/shared-temp `cwd`, environment-selected `shell`, spread-injected options, computed option keys, and non-plain option properties fail closed. Encoding/env objects are not misclassified as paths.
9. **Reviewed CLI-selected audit input registered narrowly.** `scripts/validate-rc-g24-uat-rollup.ts` line 60 has an exact-line/exact-file-sha256 allowance because `packageDir` is a reviewed CLI-selected audit input and artifact paths are package-relative through `filesystemProbe`.

All v16 closures are preserved: object-capability roots, reflection/descriptors/copies, unresolved computed access, `globalThis`/`global`, `require`/`createRequire` capability rebinding, unresolved dynamic import, `eval`, and `new Function` fail closed.

## v18 execution-shape closure

Pluto `523d24be` confirmed the v17 grammar direction in scoped probes but failed batch inclusion because entrypoint detection could silently prevent `main()` from running. v18 closes that execution channel:

1. entrypoint identity uses `fileURLToPath(import.meta.url)` through exported `evidenceDependencyScanEntrypoint`, eliminating Windows leading-slash and percent-encoding mismatches;
2. every execution emits a non-empty witness containing schema, resolved scan root, source-file count, non-code-file count, total files scanned, finding count, findings, and allowance metadata;
3. zero total scanned files exits 2 after emitting the witness, so wrong-root/environmental non-execution cannot present as a clean scan;
4. positive controls cover exact percent-decoded self-path match, mismatched path refusal, missing argv refusal, and malformed/non-file URL refusal;
5. local zero-file execution control reproduced: scan output was non-empty with `filesScanned: 0` and exit 2.

The Linux full-scan execution witness at validation time was: schema `product-evidence-dependency-scan/v18`, 471 source files, 27 non-code files, 498 total files, 6 deliberate collector findings.

## Positive controls added

The focused suite now includes exact v16 blocker reproductions and additional hardening controls:

- `readFileSync('../outside-validation-input.json')` produces `evidence-opaque-input`;
- `readFileSync(path.resolve(process.cwd(), '../outside-validation-input.json'))` produces `evidence-opaque-input`;
- `readFileSync(path.join(os.tmpdir(), 'fixed-shared-validation-input.json'))` produces `evidence-opaque-input`;
- absolute `/tmp` input produces `evidence-opaque-input`;
- excess module-relative parent escape produces `evidence-opaque-input`;
- fragmented `'.' + '.'` and array-join parent construction produce `evidence-opaque-input`;
- fixed absolute/shared-temp child-process `cwd` and environment-selected `shell` produce `evidence-opaque-input`;
- spread/computed process-control options produce `evidence-opaque-input`;
- unique `mkdtempSync` arrangement roots remain clean;
- module-contained repo-root inventory reads remain clean.

## Allowance registry classes

v18 carries 26 exact-file entries / 71 exact-line entries. The registry does not legitimize certification-consuming collector artifact bytes. Classes should be reviewed distinctly:

1. **repo-inventory/canonical-source enumeration**: test/scanner reads of canonical source, fixtures, migrations, or repository inventories;
2. **canonical-artifact or declared scanner input domain**: scanners/audits whose declared input is the artifact inventory being classified, not certification authority by itself;
3. **reviewed CLI-selected audit input**: explicit operator-selected audit/package inputs with package-relative confinement, currently the RC rollup validator case;
4. **arrangement-plane output/fixture mutation**: temporary fixture trees and mutation setup inputs generated by tests;
5. **scanner self-inventory**: pattern-granular but not self-hash-bound because recursive self-hash is unstable.

Mechanical binding remains exact-line plus exact-file-sha256: any byte change in the target file disables the allowance and fails closed.

## Validation-witness legitimacy repair included

The patch preserves the witness hardening carried since v9: no host-specific executable fallback, no hard-coded `PGPASSWORD` fallback, explicit/minimal child environment, executable identity/hash/version provenance, realpath output containment including direct children, atomic no-replace publication, canonical JSON written last, and cleanup restricted to files created by the current process. This repair still requires independent pre-landing PASS and CTO batch disposition.

## Validation performed on the exact patched working tree

1. `npm run scan:evidence-dependencies` exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts` at lines 86, 206, 222 (two), 297, and 328 — the same deliberate collector-only red state.
2. Focused scanner suite: 38/38 passing, including exact v8-v16 blocker reproductions and containment/constant-folding/process-control probes above.
3. `npx tsc --noEmit` exits 0.
4. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts --max-warnings 0` exits 0.
5. `npm run scan:host-paths` exits 0: 2412 tracked files inspected.
6. `npm run scan:secrets` exits 0: 2412 tracked files inspected.
7. `node --check scripts/validation-witness.mjs` passes.
8. `git diff --check` passes for the patched source files.
9. Patch artifact is 2409 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Explicit residual limitations / review boundaries

1. The grammar is intentionally conservative, not a proof of full JavaScript semantics. Safety comes from fail-closed unknowns plus exact allowances, not arbitrary dataflow solving.
2. Module-relative containment is computed only for fully static `__dirname` join/resolve chains; more complex module-root derivations fail closed unless exactly allowlisted.
3. The scanner does not attempt runtime symlink race resolution; static canon containment and arrangement-root uniqueness are source-level controls.
4. Exact-line allowance rationales require independent review, especially the declared scanner/audit input domains and the reviewed CLI-selected rollup input.
5. Scanner self allowances remain pattern-granular but not self-hash-bound.
6. Non-code scanning remains heuristic for shell/Make/YAML, although unresolved lane/evidence-adjacent dynamic construction fails closed.
7. Security's separate UH-002 logical-or credential-literal regex gap remains outside this artifact.
8. Final exact-candidate execution, exact pack rerun, and independent re-probe remain required.
9. Nothing in this proposal authorizes landing. Under CTO hard freeze it is batch material only.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for exact patch sha256 `9c08a88de6ae324a886d059c28096848ccf1be4a832597752ab9273139cb38f8`. Please specifically adjudicate (a) whether canon containment/provenance still satisfies `3df949b3` and whether execution witnessing satisfies `523d24be`, (b) whether the `__dirname` bounded static exception is sound, (c) whether unique `mkdtemp` arrangement-root recognition is correctly narrow, and (d) whether any exact-line allowance must narrow before batch inclusion. The deliberate collector red state, final collector-byte review, witness batch disposition, binding-RC provisioning freshness rule, synthetic-email canary defect, and settlement-test disposition remain certification blockers even if scanner evasion coverage passes.
