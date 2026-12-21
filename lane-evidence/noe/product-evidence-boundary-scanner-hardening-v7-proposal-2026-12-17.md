# NOE — product/evidence boundary scanner hardening v7 pre-landing proposal (2026-12-17 ~07:15 UTC)

Evidence-only review package. **No scanner/product/validation code is committed or landed by this proposal.**

- Patch artifact: `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v7-2026-12-17.patch`
- Patch sha256: `583496471f8b77ac061727f88f68e8b92c5fe26855175df2f8d7354425563b30`
- Reviewed base: integration product/validation content at current tip before this evidence commit (through Release Tester `1b2a6b1` plus the unreviewed validation-witness landing `2d3f950e`)
- Schema after patch: `product-evidence-dependency-scan/v7`
- Supersedes v3/v4/v5/v6; addresses Pluto canon `f0e429b`, `9fff9ec`, `8fc2f59`, and `6e469617`

This corrective artifact supersedes the initially published v7 hash `87efadae6ecaaf3a3f4ab7cde257b4c27ceabd6a54f6ba5d7f8723df3cb69d17`; the correction strengthens dynamic-import closure before review rather than waiting for a verbatim repro.

## Scope note — validation-witness legitimacy repair included

Pluto `6e469617` correctly ruled that scanner certification cannot hash-allow illegitimate machinery. This patch therefore includes a minimal validation-infrastructure legitimacy repair to `scripts/validation-witness.mjs`:

1. removes the host-specific `C:/Users/scara/...` fallback executable path and uses the ordinary `psql` executable resolution contract;
2. removes the hard-coded `PGPASSWORD` credential fallback while preserving externally supplied environment credentials;
3. removes the host-specific usage example;
4. does **not** hide the tool behind a scanner allowance: the original validation-witness allowance is removed rather than refreshed.

This repair is itself validation machinery and requires the same independent pre-landing PASS/CTO freeze disposition as the scanner patch. If reviewers consider the validation-witness repair insufficient, the correct outcome is FAIL for this exact combined artifact or a scoped amendment/reset, not silent landing.

## Validation performed on the exact patched working tree

1. `git apply --check` clean before artifact generation; exact patched tree generated these results.
2. `npm run scan:evidence-dependencies` exits 0 with zero findings; schema `product-evidence-dependency-scan/v7`.
3. `npm run scan:host-paths` exits 0: 2172 tracked files inspected.
4. `npm run scan:secrets` exits 0: 2172 tracked files inspected.
5. `npx tsc --noEmit` exits 0.
6. `npx eslint scripts/evidence-dependency-scan.ts tests/unit/evidence-dependency-scan.test.ts` exits 0.
7. Focused scanner suite: 35/35 passing.

## v7 closure claims beyond v6

1. Dynamically imported local helpers are resolved into the cross-file namespace map: assigned/awaited imports and inline `(await import('./zzv6helper')).loadArtifact(process.env.X)` both produce findings; unresolved/computed dynamic imports fail closed when they receive environment-controlled validation input.
2. Process capability aliases are resolved without treating every `process` object as a path input: `const proc=process; const env=proc.env; readFileSync(env.X)` produces a finding.
3. Nested environment destructuring fails closed: `const { env: { X } } = process; readFileSync(X)` produces a finding.
4. Constant-folded split evidence paths are detected: direct `'lane-' + 'evidence/...'` and local constant variable/template concatenations produce filesystem findings.
5. Child-process options objects are no longer misclassified as path inputs: `{ env: process.env }` remains lawful when the executable/arguments themselves are not environment-controlled evidence paths.
6. Prior v5/v6 closures preserved: transitive static helper chains, unresolved dynamic lane/evidence-adjacent non-code construction, executable surfaces, export/re-export forms, environment spelling forms, granular hash-bound allowances, and legitimate opaque runtime paths outside validation/certification surfaces.

## Explicit residual limitations

1. Dynamic-import resolution covers local statically string-literal imports assigned/awaited into namespace variables and direct inline member calls; computed/unresolved imports fail closed on validation input. Reflection, dependency injection, promise-chain-only use, and package-boundary helpers remain open unless independently probed closed.
2. Process/environment analysis remains heuristic source dataflow, not full JavaScript runtime semantics; exotic proxy/getter/rebinding shapes remain open.
3. Non-code scanning is still not a full shell/Make/YAML evaluator; unresolved lane/evidence-adjacent dynamic construction fails closed rather than emulating all semantics.
4. Scanner self allowances are pattern-granular but not self-hash-bound.
5. Remaining hash-bound consumer allowances still require independent artifact-legitimacy review.
6. argv/env witness recorder remains open and outside this scanner-only patch.
7. Final exact-candidate execution and independent re-probe remain required.

## Requested pre-landing decision

Independent reviewer decision requested: PASS / PASS-with-amendments / FAIL for the exact patch artifact and hash above. Under CTO doctrine, v7 must not land unless independently reviewed PASS first; app/lib/db/product tests remain frozen.
