# NOE — product/evidence scanner hardening v4 pre-landing proposal (2026-12-17)

**Status:** review-only proposal. The validation-machinery edits are **not committed or landed**. Under the CTO freeze doctrine, this package requires independent pre-landing PASS review before any landing.

**Patch artifact:** `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v4-2026-12-17.patch`

**Patch sha256:** `f96db18b12efbf1fd7a5149803baf6b9836cc00fe226b9defe3aafda00444ae4`

**Patch size:** 448 lines

**Supersedes:** v3 patch sha256 `e4a16f2248711fadac129179c8029c80683c18b7889d4028bd2b0487df24aa1e`, which Pluto correctly FAILed at canon `f0e429b` for reproduced evasions. Do not land v3.

## What v4 repairs from Pluto's v3 FAIL reproductions

1. **Same-file helper aliases** — `const run = loadArtifact; run(process.env.X)` now resolves the alias back to the same-file function declaration for both lane-evidence and environment-control parameter analysis.
2. **Environment destructuring/rebinding** — `const { X: p } = process.env` and `const { env } = process` are treated as environment-controlled input sources.
3. **Cross-file validation-input flow** — exported validation/test helper parameters fail closed when used as filesystem/process/require inputs unless local same-file analysis proves their inputs safe or the file is an explicitly registered certification consumer.
4. **Non-code executable surfaces** — scan coverage now includes:
   - `.sh`, `.yml`, `.yaml`, `.json`, `.py` in product/validation roots;
   - root executable-capable files;
   - extensionless executable-bit or shebang files;
   - canonical executable/build filenames including `Makefile`, `Dockerfile`, `Containerfile`, `Justfile`, and `Rakefile`;
   - root `package.json` through the same executable-surface mechanism.
5. **Quote/concatenation-evasion non-code segments** — non-code lines are additionally scanned after quote stripping and with a bounded lane/evidence segment pattern; reproductions such as `lane-""evidence` and `lane-"${empty}"evidence` fail closed.
6. **Whole-file allowlist bypass reduced** — allowlisted files are still scanned. Only declared opaque certification-input findings are suppressed for registered consumers, and only a small explicit subset may suppress direct lane-evidence literals. An undeclared direct `readFileSync('lane-evidence/...')` inside `scripts/validate-gate-c-scan.ts` now remains a finding.

## Validation performed before patch export

- Typecheck: **PASS** (`npx tsc --noEmit`).
- Focused scanner suite: **25/25 PASS**.
  - Existing direct/import/fixture/alias/dynamic-import/process/object/array/parameter controls remain green.
  - New controls cover shell/workflow/package literals, opaque env input, helper pass-through, same-file function aliases, destructured `process.env`, destructured `process.env` namespace, exported cross-file helper parameters, allowlisted-file direct-literal non-bypass, extensionless executables, root `Makefile`, and shell quote/variable concatenation.
  - Positive controls still cover legitimate fully opaque runtime paths and non-exported helper parameters with no hostile caller.
- Focused eslint on scanner + test: **PASS**.
- `git diff --check`: **PASS**.
- Live repository scan with the patch applied: **PASS**, zero findings, schema `product-evidence-dependency-scan/v4`.

## Remaining limitations / review focus

This is still a bounded hardening increment, not universal proof of boundary closure.

1. Non-code scanning remains textual/heuristic rather than a full shell/YAML/Makefile semantic evaluator. Command substitution, generated files, macros, and externally injected config can still require runtime witness evidence.
2. TypeScript opaque-input analysis is not a full cross-file dataflow solver. Exported validation helper parameters now fail closed, but complex serialization, object mutation, callbacks, or dynamic property names may still evade static analysis.
3. Registered certification consumers remain file-level trust boundaries for opaque inputs. The v4 improvement prevents silent direct-literal suppression in undeclared consumer files, but artifact-backed legitimacy of each registered input boundary still requires independent review.
4. `tsconfig.json` is explicitly registered because its `exclude` entry is a compiler-input exclusion, not artifact consumption; semantic review should confirm that this exception cannot hide an inclusion/dependency misuse.
5. Certification execution argv/env witness recording remains open and is not claimed closed by this scanner patch.
6. Exact final-candidate execution and independent re-probing remain required after any landing.

## Requested review decision

Please review the exact v4 patch artifact by hash and reproduce both the prior v3 blocking probes and any new evasions. Return one of:

- **PASS** — validation-machinery hardening approved for landing under the CTO freeze exception;
- **PASS with required amendments** — identify exact minimum amendments;
- **FAIL** — identify reproducible evasion/false-positive classes that must be repaired first.

No product runtime/schema behavior is changed by this patch; product-behavioral test logic is not modified.
