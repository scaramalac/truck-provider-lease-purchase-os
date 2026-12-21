# NOE — product/evidence boundary scanner hardening v15 pre-landing proposal (2026-12-17 ~10:55 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v15-2026-12-17.patch`
- Patch sha256: `42d97bb632fc04ce96fcced24a25587c21e3d943a6f5caea952f573a9bcde8f7`
- Reviewed base: integration product/validation content at `9ffbd251` before this evidence commit, including Metric `6a0de204` credential-fallback removal, Gate-C `04f06c37`, and Release Tester executor increments
- Schema after patch: `product-evidence-dependency-scan/v15`
- Supersedes v3/v4/v5/v6/v7/v8/v9/v10/v11/v12/v13/v14; addresses Pluto canon `f0e429b`, `9fff9ec`, `8fc2f59`, `6e469617`, `3e34cace`, `c239504e`, `a56ddbc6`, `76d7686b`, `4ba5de4f`, `52422f83`, `f8277e36`, `fc5fea63`, `70371408`, and `6d1e80fb`

This v15 artifact supersedes v14 hash `7c279b10c95d97efcba318cd2a8d837c4614c73a585951eb2acecf93bed23d98`. It preserves Pluto's required conservative collector red state: CTO `5d3fcd79` resolved only the procedural legitimacy of `71f74693`; Pluto's `4ba5de4f` states collector bytes must not yet be hash-refreshed while IVC-R9/R10/R11 technical defects remain open.

## v15 closure claims beyond v14

1. Validation/test surfaces treat the whole `process` object as an environment capability, not merely direct `.env`/`.argv` access; reflective extraction, property descriptors, object copies, wrappers, and ordinary rebinding fail closed without solving arbitrary dataflow shape-by-shape.
2. Validation/test surfaces also treat standard Node global-capability roots `globalThis` and `global` as controlled when they reach evidence-input construction, closing indirect rebinding such as constant-folded `globalThis['pro' + 'cess']` and `Reflect.get(globalThis/global, 'process')`. Reviewed product-root/runtime uses `process.cwd()` and `process.execPath` remain explicit exceptions, including their direct `globalThis.process` spellings.
3. Any unresolved computed member access in validation/test surfaces fails closed when it reaches filesystem/process evidence-input calls, closing post-construction `consumer.p[envKey()]` without instance-shape chasing.
4. Exact v13/v14 repros are positive controls: `Reflect.get(process, 'env')`, property-descriptor extraction, post-construction unresolved computed access, constant-folded globalThis access, and reflective globalThis/global extraction all produce findings.
5. Constructor parameter properties, destructured object parameters, explicit/post-construction instance assignment, constructor-wrapped copies, and prior process-capability closures are preserved.
3. Validation-witness direct lawful output `lane-evidence/metric/file.json` is no longer refused merely because its parent equals the evidence root; realpath containment now permits equality and rejects only symlink escape/traversal.
4. Witness emission cleanup no longer deletes raced/preexisting final outputs it did not create: cleanup is restricted to unique temporary files plus final targets proven to have been created by this process's atomic no-replace publication.
5. Metric's landed `6a0de204` credential-fallback removal is preserved; the patch strengthens the witness further rather than reverting it.

## Validation-witness legitimacy repair included

The patch repairs `scripts/validation-witness.mjs` instead of hiding it:

1. host-specific executable fallback removed;
2. hard-coded `PGPASSWORD` credential fallback absent;
3. child environment explicit/minimal (`PATH` plus selected PG/HOME variables only), with only key names witnessed, never secret values;
4. `psql` resolved from explicit child `PATH`; resolved path, sha256, byte length, and `--version` recorded in provenance;
5. generator path/sha256/byteLength and input logfile sha256/byteLength recorded in provenance;
6. output must be contained under `lane-evidence/metric`, direct children of that root included; output parent must already exist, resolve by realpath inside the witness evidence root, and must not be a symlink;
7. overwrite/merge is refused before database/log work, and publication uses atomic no-replace hard links rather than overwrite-capable rename;
8. markdown derivative is explicitly `.noncanonical.md`; canonical JSON is written last;
9. cleanup deletes only temporary files and outputs this process actually published, never preexisting/raced outputs;
10. negative checks locally reproduced: outside output exits 2; preexisting output exits 2; symlinked output ancestor exits 2 before database access. Positive containment check: direct `lane-evidence/metric/zzv10test.json` passes containment and proceeds to database access (then fails only because the test database endpoint is unavailable).

This repair itself requires independent pre-landing PASS and CTO freeze disposition. If reviewers require a different trust model for executable resolution, symlink policy, or output location, the correct outcome is FAIL/amendment, not direct landing.

## Validation performed on the exact patched working tree

1. `npm run scan:evidence-dependencies` schema is `product-evidence-dependency-scan/v15` but exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts`. This is deliberate fail-closed artifact-legitimacy/technical-defect behavior per Pluto `4ba5de4f`: the patch does **not** hash-refresh `71f74693` collector bytes while IVC-R9 duplicate artifact identity, R10 cleanup safety, and R11 predictable quarantine remain open.
2. `npm run scan:host-paths` exits 0: 2343 tracked files inspected.
3. `npm run scan:secrets` exits 0: 2343 tracked files inspected.
4. `npx tsc --noEmit` exits 0.
5. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts` exits 0.
6. Focused scanner suite: 35/35 passing, including exact v8/v9/v10/v11 blocker reproductions.
7. `node --check scripts/validation-witness.mjs` passes.
8. `git diff --check` passes for the patched source files.
9. Patch artifact is 1821 lines and `git apply --check` passes against a clean archive of the reviewed base.

## Prior closure claims preserved

Variable-bound and inline array joins, object/array/function-wrapped process capability, direct/destructured `.then` dynamic imports, chained promise dynamic imports, assigned/inline dynamic imports, variable/direct split literals, transitive static helper chains, process aliases/nested destructuring, process passed/returned as ordinary capability flow, unresolved/computed dynamic imports fail closed, unresolved lane/evidence shell construction, executable non-code surfaces, export/re-export forms, granular hash-bound allowances, and legitimate opaque runtime paths outside validation/certification surfaces.

## Explicit residual limitations

1. Source dataflow remains heuristic, not full JavaScript semantics; exotic proxy/getter/reflection/dependency-injection shapes remain open.
2. Validation/test environment-capability treatment is deliberately conservative and may produce false positives requiring granular artifact-backed allowances; this is preferred over unbounded dataflow evasion. Outside validation/test surfaces, legitimate opaque runtime paths remain unrestricted by this rule. `process.cwd()`/`process.execPath` are the only current product-root/runtime exceptions and should be independently reviewed.
3. Promise scanning covers direct/destructured `.then`, await-promise, and simple chained promise composition; arbitrary asynchronous scheduler indirection remains outside resolution and must be independently probed or constrained.
4. Dynamic-import resolution is local/static or fail-closed; package-boundary helpers remain outside reachability.
5. Non-code scanning is still not a full shell/Make/YAML evaluator; unresolved lane/evidence-adjacent dynamic construction fails closed.
6. Scanner self allowances remain pattern-granular but not self-hash-bound.
7. Remaining hash-bound consumer allowances still require independent artifact-legitimacy review.
8. argv/env witness recorder remains open and outside this scanner-only patch.
9. Security lane noted UH-002's credential-literal regex does not catch literals embedded in logical-or expressions; this is registered as a separate scanner-gap follow-up, not silently folded into this artifact.
10. Final exact-candidate execution and independent re-probe remain required.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for the exact patch artifact and hash above, plus separate artifact-legitimacy adjudication. Under CTO doctrine, v15 must not land unless independently reviewed PASS first; the deliberate collector red state, IVC-R9/R10/R11 technical defects, witness freeze disposition, binding-RC provisioning freshness rule, synthetic-email canary defect, and settlement-test disposition are certification blockers even if scanner evasion coverage passes. App/lib/db/product tests remain frozen.
