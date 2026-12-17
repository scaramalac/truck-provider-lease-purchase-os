# NOE — product/evidence boundary scanner hardening v9 pre-landing proposal (2026-12-17 ~08:05 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v9-2026-12-17.patch`
- Patch sha256: `59ffaeed78f6185f69b77857c194b23f5abeb70549b622256f9ff8b47c7f62ec`
- Reviewed base: current integration product/validation content before this evidence commit, including Release Tester `1b2a6b1` plus post-forward-rule `71f74693`, validation-witness `2d3f950e` plus partial Metric repair `ee7e8cb8`, Atlas SE-R3 machinery, and Metric `177121a`
- Schema after patch: `product-evidence-dependency-scan/v9`
- Supersedes v3/v4/v5/v6/v7/v8; addresses Pluto canon `f0e429b`, `9fff9ec`, `8fc2f59`, `6e469617`, `3e34cace`, `c239504e`, `a56ddbc6`, and `76d7686b`

This v9 artifact supersedes v8 hash `909960de17f880101a23b4478357a76bd01f5e75c8fec0747b86300dd16f2e51`. It preserves the deliberate artifact-legitimacy red state for post-forward-rule `71f74693` collector bytes; no hash refresh or legitimacy laundering is included.

## v9 closure claims beyond corrected v8

1. Variable-bound array join constant-folds: `const parts=['lane','evidence']; readFileSync(parts.join('-') + '/release-tester/probes.json')` fails closed.
2. Object/array/function-wrapped `process` capabilities fail closed when ordinary parameter flow reaches validation filesystem input: exact reproduced `consume({p:process})` shape is detected, with array/function wrapper positive controls added.
3. Destructured direct `.then` dynamic-import namespaces are covered: `import('./helper').then(({loadArtifact}) => loadArtifact(process.env.X))` fails closed.
4. Chained promise dynamic imports are resolved through local `.then` promise composition: exact reproduced `import(...).then(h => Promise.resolve(h)).then(h => h.loadArtifact(process.env.X))` fails closed.
5. Validation-witness containment now uses existing-parent realpath attestation and refuses symlink traversal before database/log access.
6. Witness publication no longer relies on check-then-rename overwrite behavior: unique temp files are published through atomic no-replace hard-link publication; markdown is explicitly named `.noncanonical.md` debris/derivative while canonical JSON remains the final canonical artifact.

## Validation-witness legitimacy repair included

The patch removes the prior illegitimate validation-witness allowance and repairs `scripts/validation-witness.mjs` instead of hiding it:

1. host-specific executable fallback removed and Metric's partial `ee7e8cb8` host-path-only repair is replaced by a stronger provenance contract;
2. hard-coded `PGPASSWORD` credential fallback removed;
3. child environment is explicit/minimal (`PATH` plus selected PG/HOME variables only) and only key names are witnessed, never secret values;
4. `psql` is resolved from explicit child `PATH`; resolved path, sha256, byte length, and `--version` are recorded in provenance;
5. generator path/sha256/byteLength and input logfile sha256/byteLength are recorded in provenance;
6. output must be a contained `lane-evidence/metric/*.json` path; output parent must already exist, resolve by realpath inside the witness evidence root, and must not be a symlink;
7. overwrite/merge is refused before database/log work, and final publication uses atomic no-replace hard-link publication rather than overwrite-capable rename;
8. markdown derivative is explicitly noncanonical debris/derivative naming; canonical JSON is written last;
9. negative checks locally reproduced: outside output path exits 2 with zero files; preexisting output exits 2 without overwrite; symlinked output ancestor exits 2 before database access.

This repair itself requires independent pre-landing PASS and CTO freeze disposition; Metric's landed repair still retains `PGPASSWORD || 'lpos'` and therefore does not satisfy the CTO mandate. If reviewers require a different trust model for executable resolution, symlink policy, or output location, the correct outcome is FAIL/amendment, not direct landing.

## Validation performed on the exact patched working tree

1. `npm run scan:evidence-dependencies` schema is `product-evidence-dependency-scan/v9` but exits 1 with exactly 6 findings, all in `scripts/integrated-validation-collect.ts`. This is deliberate fail-closed artifact-legitimacy behavior: the patch does **not** hash-refresh post-forward-rule `71f74693` collector bytes into legitimacy before CTO disposition. If those bytes are reverted/ratified or a reviewed replacement lands, allowances must be adjudicated explicitly.
2. `npm run scan:host-paths` exits 0: 2212 tracked files inspected.
3. `npm run scan:secrets` exits 0: 2212 tracked files inspected.
4. `npx tsc --noEmit` exits 0.
5. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts` exits 0.
6. Focused scanner suite: 35/35 passing, including exact v8 blocker reproductions and object/array/function process-wrapper positive controls.
7. `node --check scripts/validation-witness.mjs` passes.
8. `git diff --check` passes for the patched source files.
9. Patch artifact is 1725 lines and was generated from the exact patched working tree after validation.

## Prior closure claims preserved

Assigned/inline dynamic imports, variable/direct split literals, inline array joins, transitive static helper chains, process aliases/nested destructuring, process passed/returned as ordinary capability flow, direct and await-promise dynamic import namespaces, unresolved/computed dynamic imports fail closed, unresolved lane/evidence shell construction, executable non-code surfaces, export/re-export forms, granular hash-bound allowances, and legitimate opaque runtime paths outside validation/certification surfaces.

## Explicit residual limitations

1. Source dataflow remains heuristic, not full JavaScript semantics; exotic proxy/getter/reflection/dependency-injection shapes remain open.
2. Promise scanning covers direct/destructured `.then`, await-promise, and simple chained promise composition; arbitrary asynchronous scheduler indirection remains outside resolution and must be independently probed or constrained.
3. Dynamic-import resolution is local/static or fail-closed; package-boundary helpers remain outside reachability.
4. Non-code scanning is still not a full shell/Make/YAML evaluator; unresolved lane/evidence-adjacent dynamic construction fails closed.
5. Scanner self allowances remain pattern-granular but not self-hash-bound.
6. Remaining hash-bound consumer allowances still require independent artifact-legitimacy review.
7. argv/env witness recorder remains open and outside this scanner-only patch.
8. Security lane noted UH-002's credential-literal regex does not catch literals embedded in logical-or expressions; this is registered as a separate scanner-gap follow-up, not silently folded into this artifact.
9. Final exact-candidate execution and independent re-probe remain required.

## Requested pre-landing decision

Independent reviewer decision requested: evasion-technical PASS / PASS-with-amendments / FAIL for the exact patch artifact and hash above, plus separate artifact-legitimacy adjudication. Under CTO doctrine, v9 must not land unless independently reviewed PASS first; the deliberate collector red state, `71f74693` freeze disposition, witness freeze disposition, and Gate-C/`177121a` heavy regression are certification blockers even if scanner evasion coverage passes. App/lib/db/product tests remain frozen.
