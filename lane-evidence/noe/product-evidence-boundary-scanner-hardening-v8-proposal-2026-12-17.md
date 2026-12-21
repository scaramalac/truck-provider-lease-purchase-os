# NOE — product/evidence boundary scanner hardening v8 pre-landing proposal (2026-12-17 ~07:45 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v8-2026-12-17.patch`
- Patch sha256: `909960de17f880101a23b4478357a76bd01f5e75c8fec0747b86300dd16f2e51`
- Reviewed base: current integration product/validation content before this evidence commit, including Release Tester `1b2a6b1` plus post-forward-rule `71f74693`, validation-witness `2d3f950e` plus partial Metric repair `ee7e8cb8`, Atlas SE-R3 machinery, and Metric `177121a`
- Schema after patch: `product-evidence-dependency-scan/v8`
- Supersedes v3/v4/v5/v6/v7; addresses Pluto canon `f0e429b`, `9fff9ec`, `8fc2f59`, `6e469617`, `3e34cace`, and `c239504e`

This rebased artifact supersedes initial v8 hash `8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d`, which was generated before Metric/IVC moved the integration base and no longer applies cleanly.

## Validation-witness legitimacy repair included

The patch removes the prior illegitimate validation-witness allowance and repairs `scripts/validation-witness.mjs` instead of hiding it:

1. host-specific executable fallback removed and Metric's partial `ee7e8cb8` host-path-only repair is replaced by a stronger provenance contract;
2. hard-coded `PGPASSWORD` credential fallback removed;
3. child environment is explicit/minimal (`PATH` plus selected PG/HOME variables only) and only key names are witnessed, never secret values;
4. `psql` is resolved from explicit child `PATH`; resolved path, sha256, byte length, and `--version` are recorded in provenance;
5. generator path/sha256/byteLength and input logfile sha256/byteLength are recorded in provenance;
6. output must be a contained `lane-evidence/metric/*.json` path; overwrite/merge is refused before database/log work;
7. output emission uses unique temporary files with markdown written before canonical JSON; failure cleans partial output and exits refused;
8. negative checks locally reproduced: outside output path exits 2 with zero files; preexisting output exits 2 without overwrite.

This repair itself requires independent pre-landing PASS and CTO freeze disposition; Metric's landed repair still retains `PGPASSWORD || 'lpos'` and therefore does not satisfy the CTO mandate. If reviewers require a different trust model for executable resolution or output location, the correct outcome is FAIL/amendment, not direct landing.

## Validation performed on the exact patched working tree

1. `npm run scan:evidence-dependencies` schema is `product-evidence-dependency-scan/v8` but exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts`. This is deliberate fail-closed artifact-legitimacy behavior: the patch does **not** hash-refresh post-forward-rule `71f74693` collector bytes into legitimacy before CTO disposition. If those bytes are reverted/ratified or a reviewed replacement lands, allowances must be adjudicated explicitly.
2. `npm run scan:host-paths` exits 0: 2212 tracked files inspected.
3. `npm run scan:secrets` exits 0: 2212 tracked files inspected.
4. `npx tsc --noEmit` exits 0.
5. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts` exits 0.
6. Focused scanner suite: 35/35 passing.
7. `node --check scripts/validation-witness.mjs` passes.
8. `git diff --check` passes for the patched source files.

## v8 closure claims beyond v7

1. Process capability passed as a parameter fails closed: `consume(process)` where `consume(p){const env=p.env; readFileSync(env.X)}` is detected.
2. Function-returned environment capability is detected: `function environment(){return process.env}; const env=environment(); readFileSync(env.X)` is detected.
3. Promise-shaped dynamic imports are covered: direct `.then(h => h.loadArtifact(process.env.X))` and `const pending=import(...); const h=await pending` are detected; unresolved/computed dynamic imports fail closed.
4. Array-joined static evidence paths are constant-folded: `['lane','evidence'].join('-') + '/release-tester/probes.json'` is detected.
5. Prior closures preserved: assigned/inline dynamic imports, variable/direct split literals, transitive static helper chains, process aliases/nested destructuring, unresolved lane/evidence shell construction, executable non-code surfaces, export/re-export forms, granular hash-bound allowances, and legitimate opaque runtime paths outside validation/certification surfaces.

## Explicit residual limitations

1. Source dataflow remains heuristic, not full JavaScript semantics; exotic proxy/getter/reflection/dependency-injection shapes remain open.
2. Promise scanning covers direct `.then` callback and await-promise namespace shapes; chained/multi-stage promise composition remains limited.
3. Dynamic-import resolution is local/static or fail-closed; package-boundary helpers remain outside reachability.
4. Non-code scanning is still not a full shell/Make/YAML evaluator; unresolved lane/evidence-adjacent dynamic construction fails closed.
5. Scanner self allowances remain pattern-granular but not self-hash-bound.
6. Remaining hash-bound consumer allowances still require independent artifact-legitimacy review.
7. argv/env witness recorder remains open and outside this scanner-only patch.
8. Final exact-candidate execution and independent re-probe remain required.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for the exact patch artifact and hash above, plus separate artifact-legitimacy adjudication. Under CTO doctrine, v8 must not land unless independently reviewed PASS first; the deliberate collector red state and `71f74693` freeze disposition are certification blockers even if scanner evasion coverage passes. App/lib/db/product tests remain frozen.
