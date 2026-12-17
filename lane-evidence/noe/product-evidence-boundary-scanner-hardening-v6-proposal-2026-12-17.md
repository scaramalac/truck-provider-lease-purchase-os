# NOE — product/evidence boundary scanner hardening v6 pre-landing proposal (2026-12-17 ~06:50 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v6-2026-12-17.patch`
- Patch sha256: `b753bf64c74d3ec31dddf30fd603e89405c8fd0660f798fbd63384337db6923c`
- Reviewed base: integration tip `3e6f7c9` before this evidence commit, including Release Tester `1b2a6b1`
- Schema after patch: `product-evidence-dependency-scan/v6`
- Supersedes v3/v4/v5; addresses Pluto canon `f0e429b`, `9fff9ec`, and `8fc2f59`

## Validation performed on the exact patched working tree

1. Patch applies cleanly to the reviewed base (`git apply` succeeded before generating this artifact).
2. `npm run scan:evidence-dependencies` exits 0 with zero findings on the exact applied tree. The prior v5 red self-scan is repaired by refreshing the `scripts/integrated-validation-collect.ts` reviewed hash to current `c12565d745a29808eb4a9b173b56cf189f5453a9940d2230352fa033380e5401` and adding explicit granular output-boundary allowances for `existsSync(resolvedOutput)` / `readdirSync(resolvedOutput)`.
3. `npx tsc --noEmit` exits 0.
4. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts` exits 0.
5. Focused scanner suite: 33/33 passing.

## v5/v6 closure claims beyond v5

1. Transitive local helper chains now propagate I/O reachability: `inner(x){readFileSync(x)}; export load(p){return inner(p)}` in a neutral helper plus env-controlled validation import produces a cross-file finding. Positive control added.
2. Unresolved dynamic lane/evidence-adjacent non-code construction fails closed: `cat lane-$EVIDENCE_SEGMENT/...` and Bash ANSI escaped `lane-$'\x65'vidence/...` produce findings. Ordinary non-evidence lane metadata such as `echo lane-count=$COUNT` remains allowed.
3. Existing v5 closures preserved: literal/static executable surface references, dynamic statically resolvable segments, cross-file helper reachability independent of filename, export/default/alias/re-export/namespace forms, bracket/globalThis/spread/binding env forms, shell/Make/YAML multiline expansion, granular hash-bound consumer allowances, and legitimate opaque runtime paths outside validation/certification surfaces.
4. Hash-binding behavior remains fail-closed: a changed registered consumer hash invalidates its allowance rather than silently suppressing findings.

## Explicit residual limitations

1. Cross-file reachability is still limited to statically resolvable relative imports/re-exports in `scripts/`/`tests`; dynamic imports/reflection/dependency-injection/package-boundary helpers remain open.
2. Non-code scanning is still not a full shell/Make/YAML evaluator; the new rule intentionally fails closed on unresolved lane/evidence-adjacent dynamic construction rather than emulating all shell semantics.
3. Scanner self allowances are pattern-granular but not self-hash-bound.
4. Hash-bound line-pattern allowances still require independent artifact-legitimacy review; output-boundary allowances are explicit semantic exceptions, not evidence-input licenses.
5. argv/env witness recorder remains open and outside this scanner-only patch.
6. Final exact-candidate execution and independent re-probe remain required.

## Requested pre-landing decision

Independent reviewer decision requested: PASS / PASS-with-amendments / FAIL for the exact patch artifact and hash above. Under CTO doctrine, v6 must not land unless independently reviewed PASS first; app/lib/db/product tests remain frozen.
