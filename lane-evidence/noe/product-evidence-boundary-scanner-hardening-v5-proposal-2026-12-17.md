# NOE — product/evidence scanner hardening v5 pre-landing proposal (2026-12-17)

**Status:** review-only proposal. The validation-machinery edits are **not committed or landed**. Under the CTO freeze doctrine, this package requires independent pre-landing PASS review before any landing.

**Patch artifact:** `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v5-2026-12-17.patch`

**Patch sha256:** `c6f719bf2c5de5929c5f33ab66b0799b28d2c19c6cf7f88551eaa92676167e64`

**Patch size:** 1132 lines

**Supersedes:** v4 patch sha256 `f96db18b12efbf1fd7a5149803baf6b9836cc00fe226b9defe3aafda00444ae4`, which Pluto correctly FAILed at canon `9fff9ec`. Do not land v3 or v4.

## What v5 repairs from Pluto's v4 FAIL reproductions

1. **Neutral-file cross-file helpers** — the scanner now builds a cross-file helper reachability index for `scripts/`/`tests/`. A validation surface that passes an environment/argv-controlled input into an imported helper only fails closed when that helper's corresponding parameter is reachable to filesystem/process/require I/O; clean non-I/O helpers remain lawful.
2. **Export forms** — direct exports, `export { f }`, `export default f`, exported aliases, namespace calls, named re-exports, and `export *` chains are included in helper reachability. Same-file validation-surface export forms also fail closed.
3. **Environment access forms** — bracket access, `globalThis.process`, object spread over `process.env`, destructured env namespaces, and argv array binding are treated as environment-controlled.
4. **Filesystem/process helper aliases in cross-file analysis** — imported fs/child-process aliases, destructured require aliases, property-assigned aliases, and simple identifier aliases are included when deciding whether a helper parameter reaches I/O.
5. **Non-code dynamic construction** — executable non-code scanning now handles backslash line continuation, simple shell/Make variable expansion (`$E`, `${E}`, `$(E)`), basic YAML folded/literal multiline blocks, split variable construction, and quote/concatenation-static lane/evidence segments. Unresolved multiline lane/evidence construction fails closed at file level rather than silently passing.
6. **Granular registered-consumer opaque allowances** — registered consumers no longer suppress every opaque-input finding file-wide. Suppression occurs only when the exact source line matches a declared input-pattern allowance. Most allowances are also bound to the reviewed sha256 of the exact input file; if the file changes, the allowance stops applying and the use fails closed. Undeclared opaque uses such as `process.env.UNRELATED_ARTIFACT_PATH` inside `validate-gate-c-scan.ts` are findings.
7. **RegExp `.exec` false-positive correction** — regex `.exec()` is no longer confused with child-process `exec` unless the callee root is a child-process namespace.

## Validation performed before patch export

- Typecheck: **PASS** (`npx tsc --noEmit`).
- Focused scanner suite: **31/31 PASS**.
  - Prior v3/v4 controls remain green.
  - New controls cover neutral cross-file helpers, export list/default/alias/re-export/namespace forms, bracket/globalThis/spread/argv-binding env forms, shell continuation, shell `$E`, Make `$(E)`, YAML folded multiline input, split dynamic variables, undeclared opaque input inside a registered consumer, and RegExp `.exec` positive control.
  - Legitimate fully opaque runtime paths outside validation/certification surfaces remain lawful.
- Focused eslint on scanner + test: **PASS**.
- `git diff --check`: **PASS**.
- Live repository scan with the patch applied: **PASS**, zero findings, schema `product-evidence-dependency-scan/v5`.
- Additional manual tree probes before export:
  - neutral `scripts/helper.ts` + validation importer => opaque-input finding;
  - named/default/alias/re-export/namespace helper forms => opaque-input findings;
  - clean imported non-I/O helper => no finding;
  - fs import/property aliases in helper implementations => opaque-input findings;
  - unrelated env input inside registered `validate-gate-c-scan.ts` => opaque-input finding.

## Remaining limitations / review focus

This is still bounded static machinery, not a universal proof of all dynamic behavior.

1. Cross-file reachability is intentionally limited to `scripts/`/`tests/` relative imports and static export/re-export forms. Dynamic imports, reflection, dependency injection, callback indirection, mutation through object properties, and package-boundary helpers can still require runtime witness evidence or explicit registration.
2. Non-code expansion is deliberately small and conservative. It catches the reproduced variable/continuation/folding forms but is not a complete shell, Make, or YAML evaluator. Exotic generated config, command substitution, includes, macros, or externally injected environment values still require runtime witness evidence.
3. `scripts/evidence-dependency-scan.ts` cannot honestly pin its own reviewed sha256 inside itself without a self-reference paradox; its scanner-input allowances are therefore pattern-granular but not self-hash-bound. Other major registered consumer allowances are hash-bound to reviewed input-file revisions.
4. Hash-bound line-pattern allowances are stronger than file-wide suppression but are still static registry doctrine, not independent semantic proof that every declared input is immutable or legitimate. CTO/Pluto artifact-backed review remains required.
5. Certification execution argv/env witness recording remains open and is not claimed closed by this scanner patch.
6. Exact final-candidate execution and independent re-probing remain required after any landing.

## Requested review decision

Please review the exact v5 patch artifact by hash and reproduce both the v4 blocking probes and any new evasions. Return one of:

- **PASS** — validation-machinery hardening approved for landing under the CTO freeze exception;
- **PASS with required amendments** — identify exact minimum amendments;
- **FAIL** — identify reproducible evasion/false-positive classes that must be repaired first.

No product runtime/schema behavior is changed by this patch; product-behavioral test logic is not modified.
