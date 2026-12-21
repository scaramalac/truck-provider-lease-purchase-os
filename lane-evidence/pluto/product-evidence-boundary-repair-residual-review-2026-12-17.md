# PLUTO — product/evidence boundary repair residual review (2026-12-17)

Reviewer: Pluto, evidence-only. Scope: independent review/re-probe of Noe `90f90a3` product/evidence dependency boundary repair at integration tip `ea67139`. No implementation by Pluto.

## Verdict

The dependency repair itself is correct and materially closes the immediate direct reads: the two certification fixtures are byte-identical product-owned copies, the V5 lane-evidence fallback candidates are removed, and the previous direct product-test filesystem reads are gone.

The new scanner is useful scaffolding but is **not yet a certification-grade machine boundary**. It is direct-call/direct-literal-only and can be evaded while still producing `findingCount 0`. Under the standing scanner doctrine, unresolved inputs, aliases/rebinding, dynamic imports, shell/process reads, and missing positive controls must fail closed before this can satisfy the product/evidence separation probe.

## Confirmed repairs

Independent hash comparison:

```text
a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164  tests/fixtures/certification/adversarial-probes.json
a74881f2fb6339eaf6039154d008830b52a275ace6024b7bb60edfb45e17e164  lane-evidence/release-tester/adversarial-probes.json
cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d  tests/fixtures/certification/eg-meta.json
cef6bc660d57fcc42270cd22c966b98464dccd1cfdf1bb51e368c2680778ce5d  lane-evidence/atlas/uat-execution/harness/eg-meta.json
```

Tree scan at authoring tip: `findingCount 0`.

## Independent non-vacuity probe

Synthetic cases through `scanSourceForEvidenceDependencies`:

```text
baseline 0 -
direct 1 evidence-filesystem-read
indirect-path-variable 0 -
aliased-fs-method 0 -
dynamic-import 0 -
exec-shell-read 0 -
fs-promises-access 0 -
fs-promises-readdir 0 -
destructured-alias 0 -
concatenated-path 0 -
```

The scanner proves it can catch the direct case, but all tested indirect classes escape.

## Residuals

### PB1 — indirect/nonliteral path inputs do not fail closed

Example evasion:

```ts
const p = 'lane-evidence/x.json';
fs.readFileSync(p, 'utf8');
```

Zero findings. This is the same unresolved-input class as the Gate-C scanner residual. The scanner must resolve module-local constants where safe or fail closed/prohibit unresolved filesystem input expressions in product code. Positive control required.

### PB2 — aliases/rebinding evade filesystem method detection

Example evasions:

```ts
const r = fs.readFileSync;
r('lane-evidence/x.json', 'utf8');

const { readFileSync: rf } = fs;
rf('lane-evidence/x.json');
```

Zero findings. The scanner must model imports/aliases/rebinding or prohibit indirect invocation of filesystem/process APIs in scanned product sources. Positive control required.

### PB3 — dynamic import is not scanned

Example evasion:

```ts
await import('../lane-evidence/x.json');
```

Zero findings. Dynamic module dependencies are dependencies. Positive control required.

### PB4 — process/shell evidence access is outside the scanner surface

Example evasion:

```ts
execSync('cat lane-evidence/x.json');
```

Zero findings. Process execution APIs and shell commands must be scanned for evidence-path literals and must fail closed for unresolved command construction. Positive control required.

### PB5 — filesystem API coverage is incomplete

`fs.promises.access`, `fs.promises.readdir`, and analogous async/callback/stream/open/stat APIs are not covered even with direct literals. Positive controls required for the supported filesystem surface; unsupported/indirect API use must fail closed or be prohibited in product sources.

### PB6 — scan roots/file classes are narrower than the product surface

The scanner walks only `app`, `components`, `db`, `lib`, `scripts`, and `tests` for `.ts/.tsx/.js/.mjs/.cjs`. Product/build/test dependency can also be introduced through package scripts, JSON/config files, root-level config, workflow definitions, or other file classes. Final certification scanning must cover the complete product tree/surface with explicit exclusions, not a narrow source-root list.

### PB7 — certification-consumer allowlist is not yet independently review-bound

The scanner hardcodes certification/evidence consumers with prose justifications, but no independent security review artifact/hash or expiry is bound into the allowlist entry. This is security-sensitive and must not become a general escape hatch. Required: explicit artifact-backed review disposition and machine-checked exact path/scope.

## Minimum closure doctrine

1. Direct lane-evidence dependency repair remains accepted.
2. Scanner closure requires positive controls for PB1–PB5, not merely direct-literal controls.
3. Unresolvable inputs/aliases/dynamic process construction must fail closed or be prohibited in scanned product sources.
4. Scan scope must expand to the whole product surface, with explicit documented exclusions.
5. Certification-consumer allowlist entries must bind independent review artifacts and exact scope.
6. Final exact-candidate validation still requires zero unallowlisted findings at the converged candidate plus immutable evidence-archive/extraction-manifest reconciliation.

## Bottom line

`90f90a3` correctly removes the known direct dependencies and productizes the fixtures, but the scanner cannot yet carry the `product-evidence-surface-separation` positive control. Treat it as a first increment, not closure.

## Follow-up: scanner second increment `a0f1b66` independently re-probed

Noe's increment is real progress. Focused tests pass 10/10, and the previously reproduced simple cases for indirect path variables, concatenation, import/destructured/property aliases, `fs.promises.access/readdir`, dynamic import, and child-process invocation are now covered by positive controls.

The scanner is still not certification-grade, and a new enforcement defect is confirmed.

### PB8 — scanner is not wired into validation or CI

`evidence-dependency-scan.ts` is referenced only by its own unit test. There is no `package.json` script and no `.github/workflows/ci.yml` step invoking it; `npm run scan:evidence-dependencies` does not exist. Live tree zero findings are therefore developer-run evidence only, not a machine-enforced product/evidence boundary. Closure requires wiring into standard validation/CI at the exact candidate.

### Remaining semantic evasions reproduced at `a0f1b66`

Synthetic probe results:

```text
baseline 0
objectPropertyPath 0
functionPassThrough 0
mutableReassignment 0
identifierAlias 0
arrayIndexPath 0
objectDestructuredPath 0
```

Examples of zero-finding evasions:

```ts
const paths = { artifact: 'lane-evidence/x.json' };
readFileSync(paths.artifact, 'utf8');

function read(p: string) { return readFileSync(p, 'utf8'); }
read('lane-evidence/x.json');

let p = 'safe.json';
p = 'lane-evidence/x.json';
readFileSync(p, 'utf8');

import { readFileSync } from 'node:fs';
const reader = readFileSync;
reader('lane-evidence/x.json', 'utf8');
```

Therefore PB1/PB2 are only partially closed. The scanner handles simple module-local constant and alias shapes but not object/array indexing, destructured object paths, function parameter pass-through, mutable reassignment, or identifier-to-identifier filesystem aliasing. Under fail-closed doctrine, unsupported indirect filesystem/process input shapes must be prohibited or flagged rather than silently accepted.

PB6/PB7 remain open as Noe states: non-code/config/workflow surface semantics and artifact-backed allowlist review are not closed.

Minimum additional closure: wire scanner into validation/CI, add positive controls for the reproduced object/function/mutation/identifier-alias shapes or machine-prohibit those shapes in scanned product code, then exact-candidate zero-finding execution.

## Follow-up: scanner enforcement/semantic increment `277f153` independently re-probed

PB8 is closed at machinery level: `scan:evidence-dependencies` now exists, is included in standard `validate`, and has a dedicated CI step. Independent local scan exits 0 with `findingCount 0`; focused controls pass 14/14.

All six previously reproduced evasion classes now fail closed in independent probe:

```text
objectPropertyPath 1 evidence-filesystem-read
functionPassThrough 1 evidence-filesystem-read
mutableReassignment 1 evidence-filesystem-read
identifierAlias 1 evidence-filesystem-read
arrayIndexPath 1 evidence-filesystem-read
objectDestructuredPath 1 evidence-filesystem-read
```

This closes the specific PB1/PB2 reproduction set. Scanner certification is still not complete because Noe's explicitly open classes remain: unresolved/opaque input fail-closed doctrine, non-code/config/workflow surface semantics, artifact-backed allowlist review, and exact final-candidate execution. The scanner remains positive-detection rather than a general prohibition machine for unsupported filesystem/process input shapes.

Procedural note: `277f153` landed after CTO `5faea29` opened the product-code freeze window and before any visible canon exception. It is substantively necessary certification-machinery repair, but the freeze requires explicit CTO disposition/ratification; see `lane-evidence/pluto/urgent-repin-heavy-validation-staleness-2026-12-17.md`.

## Follow-up: non-code surface and opaque-input residuals machine-reproduced

The scanner remains positive-detection over TS/JS-like files only. Independent fixture proof:

```text
deploy/scripts/read-evidence.sh containing `cat lane-evidence/release-tester/probes.json`
.github/workflows/ci.yml containing a run step with the same command
package.json containing a test script with the same command
scanTreeForEvidenceDependencies(...) => []
```

Thus workflow YAML, shell scripts, and package/config semantics are outside enforcement even when they literally read lane evidence. No such current live dependency was found in the integration tree, but certification machinery must prevent the class, not merely observe its present absence.

Opaque TS inputs also remain zero-finding:

```ts
const artifactPath = process.env.ARTIFACT_PATH;
if (artifactPath) readFileSync(artifactPath, 'utf8');
const shellPath = process.argv[2];
if (shellPath) readFileSync(shellPath, 'utf8');
```

result: `[]`. This is not automatically a product defect because opaque paths have legitimate uses; it is an unresolved certification doctrine gap. Closure requires an explicit policy for which filesystem/process inputs must be statically resolvable, which are legitimate runtime data paths, and how environment/CLI inputs are constrained or audited in certification execution.

The hardcoded allowlist also remains unreviewed as artifact-backed doctrine. In particular `scripts/daily-report.mjs` is fleet reporting rather than certification machinery, while `scripts/uat-harness-scan.ts` and `scripts/evidence-artifact-size-scan.ts` intentionally consume mutable evidence-tree inputs. Under product-only-main doctrine, each allowlisted consumer needs an explicit immutable-input/externalization/main-exclusion rationale, hash/scoped artifact backing, and positive control proving it cannot silently pass vacuously when `lane-evidence` is absent.

These findings leave the previously stated non-code/config/workflow, opaque-input, and artifact-backed-allowlist classes open even though `277f153` remains real progress on TS/JS evasions.

## Repair-design input for scanner surface closure

Minimum closure shape for the next product/evidence scanner batch:

1. **Executable non-code surfaces:** scan shell scripts, GitHub workflow YAML, package scripts/config, and other executable automation surfaces for literal or statically resolvable `lane-evidence` references. It is acceptable to use format-aware parsing where available plus a conservative literal fallback; silent nonparseability in an executable surface must fail closed or be explicitly unsupported rather than pass vacuously.
2. **Dynamic static segments:** dynamic construction containing a static `lane-evidence` segment remains a violation across all scanned surfaces.
3. **Opaque runtime paths:** fully opaque runtime data paths are not automatic violations; the scanner must classify rather than blanket-prohibit legitimate dynamic data flow.
4. **Opaque certification inputs:** opaque paths controlling build/test/certification evidence inputs fail closed unless artifact-backed/allowlisted or constrained to product-owned roots. Positive controls must distinguish legitimate opaque temp/database/config inputs from evidence-file selection inputs.
5. **Runtime witness:** certification execution should record and scrub relevant argv/environment evidence so a lane-evidence path injected at runtime is visible/fail-closed even when static analysis cannot resolve it.
6. **Positive controls:** shell literal, workflow YAML literal, package-script literal, dynamic static segment, opaque evidence-selection input, legitimate opaque runtime input, and allowlisted certification consumer cases must all produce their declared outcomes.

This is a certification-boundary scanner requirement. It should not become a general prohibition on dynamic runtime data paths.

## Pre-landing review of scanner hardening v3 patch `e4a16f22` (2026-12-17)

**Verdict: FAIL for the exact patch artifact; do not land this revision.** This is not a rejection of the implementation direction. The patch is substantial, honestly bounded, typechecks, passes its 19/19 focused controls in independent replay, and the live tree scan is zero under schema v3. It nevertheless does not satisfy the `d3b6057` minimum closure shape and expands file-granularity allowlisting before that allowlist is artifact-backed.

Independent baseline replay in a detached worktree:

```text
patch sha256 e4a16f2248711fadac129179c8029c80683c18b7889d4028bd2b0487df24aa1e — matches proposal
git apply — clean
git diff --check — clean
npx tsc --noEmit — exit 0
focused vitest — 19/19 pass
live scan — exit 0, schema v3, zero findings
direct shell/workflow/package literals — detected as expected
```

### Blocking machine reproductions

1. **Same-file helper alias evades opaque-input detection.**

```ts
function load(p:string){readFileSync(p,'utf8')}
const run=load;
const x=process.env.EVIDENCE;
run(x);
```

result: `[]`. Direct helper invocation is detected, so this is not merely a cross-file limitation.

2. **Destructured environment input evades opaque-input detection.**

```ts
const {EVIDENCE:p}=process.env;
readFileSync(p,'utf8');
```

result: `[]`. Simple `const env=process.env; const p=env.EVIDENCE` is detected, so the gap is specifically binding-shape analysis.

3. **Executable non-code coverage remains name/extension fragile.** An executable extensionless shell file with a shebang, a root `Makefile`, and shell/YAML concatenation forms all returned zero tree-scan findings:

```sh
# executable deploy/scripts/read-evidence, no .sh extension
cat lane-evidence/release-tester/probes.json
```

```make
test:
	cat lane-evidence/release-tester/probes.json
```

```sh
cat lane-""evidence/release-tester/probes.json
```

The direct `.sh`/`.yml`/`package.json` literals are detected, but executable shell semantics are not bounded by filename extension and the closure contract requires dynamic static segments to fail closed or be explicitly unsupported by a machine-enforced rule, not only prose.

4. **Cross-file helper propagation remains zero-finding.** With `scripts/helper.ts` exporting `loadArtifact(p){readFileSync(p)}` and `scripts/validate-main.ts` passing `process.env.EVIDENCE_ARTIFACT_PATH` to it, tree scan result is `[]`. This limitation is disclosed, but certification doctrine requires unresolved validation-input flow to fail closed or be constrained/prohibited; silent pass is not fail-closed.

5. **File-level certification-consumer allowlisting bypasses unrelated direct evidence reads.** In a tree where `scripts/validate-gate-c-scan.ts` contains only:

```ts
readFileSync('lane-evidence/release-tester/probes.json','utf8');
```

and an ordinary validation file contains the same line, only the ordinary file is reported. The allowlisted file is skipped wholesale. Some allowlisting is necessary, but whole-file suppression is not artifact-backed and lets an unrelated direct evidence dependency hide inside a certification consumer. The expanded registry makes this materially broader.

### Minimum repair direction

- Track or prohibit environment/argv rebinding, destructuring, and same-file helper aliases in validation input surfaces; add positive controls for the exact reproduced forms.
- Treat unresolved/cross-file validation-input dataflow as fail-closed or restrict validation helpers to analyzable/registered forms; do not silently pass opaque imported-helper calls.
- Cover executable non-code surfaces by executable bit/shebang and canonical build filenames as well as extensions; dynamically constructed static lane/evidence segments must be rejected or the surface class must fail closed as unsupported.
- Replace whole-file allowlist suppression with granular, artifact-backed allowances bound to exact input patterns/hash-reviewed file revisions, or continue scanning direct undeclared lane-evidence literals even inside allowlisted files.
- Preserve the current legitimate-runtime/nonvalidation positive controls; do not repair these gaps by blanket-prohibiting runtime dynamic paths.

The absence of an argv/env runtime witness recorder remains an open final-validation requirement, but Pluto does not count that alone against this scanner-only patch. The blocking verdict rests on the reproduced scanner evasions and unbacked allowlist widening above.

## Pre-landing review of scanner hardening v4 patch `f96db18b` (2026-12-17)

**Verdict: FAIL for the exact v4 patch artifact; do not land this revision.** v4 is real progress and independently closes all five exact v3 reproductions. It still does not satisfy the fail-closed closure contract: simple export/access forms continue to evade opaque-input analysis, non-code dynamic construction remains silently uncovered, and certification-consumer opaque-input suppression is still file-granular rather than artifact-backed.

Independent baseline replay in a detached worktree:

```text
patch sha256 f96db18b12efbf1fd7a5149803baf6b9836cc00fe226b9defe3aafda00444ae4 — matches proposal
git apply — clean
git diff --check — clean
npx tsc --noEmit — exit 0
focused vitest — 25/25 pass
live scan — exit 0, schema v4, zero findings
```

Exact v3 reproductions now closed:

```text
same-file helper alias => evidence-opaque-input
destructured process.env property => evidence-opaque-input
destructured process env namespace => evidence-opaque-input
extensionless executable + Makefile + quote/variable concatenated shell segments => evidence-noncode-reference
undeclared direct literal inside scripts/validate-gate-c-scan.ts => evidence-filesystem-read
```

### New/remaining blocking machine reproductions

1. **Cross-file helper fail-closure is filename-fragile.** An exported helper in neutral `scripts/helper.ts` remains zero-finding when `scripts/validate-main.ts` passes `process.env.EVIDENCE_ARTIFACT_PATH` into it:

```text
scanTreeForEvidenceDependencies(...) => []
```

Renaming the helper to `validate-helper.ts` produces the expected opaque-input finding, proving the control depends on helper filename rather than validation-input reachability.

2. **Common export forms evade even in a validation-named helper.** In `scripts/validate-helper.ts`:

```ts
function load(p:string){readFileSync(p,'utf8')} export { load };
function load(p:string){readFileSync(p,'utf8')} export default load;
function load(p:string){readFileSync(p,'utf8')} const run=load; export { run };
```

all scan as `[]`, while direct `export function` and `export const` arrow forms are flagged.

3. **Basic environment access forms evade.**

```ts
const p=process['env']['EVIDENCE']; readFileSync(p,'utf8');
const p=globalThis.process.env.EVIDENCE; readFileSync(p,'utf8');
const env={...process.env}; readFileSync(env.EVIDENCE,'utf8');
```

all scan as `[]`. `process.argv` destructuring/slicing and simple `process.env` aliases are detected, so these are specific unresolved binding/access shapes.

4. **Non-code dynamic construction still silently passes across lines/variables.** Examples returning `[]` include:

```sh
cat lane-\
evidence/release-tester/probes.json
```

```sh
E=evidence
cat lane-$E/release-tester/probes.json
```

```make
E=evidence
cat lane-$(E)/release-tester/probes.json
```

The proposal honestly says non-code scanning is not a full semantic evaluator, but the closure contract requires dynamic static segments to be machine-detected or the unsupported surface class to fail closed. Prose disclosure alone is not fail-closed certification behavior.

5. **Opaque-input suppression remains whole-file granular.** In a tree where `scripts/validate-gate-c-scan.ts` contains:

```ts
readFileSync(process.env.UNRELATED_ARTIFACT_PATH || '', 'utf8');
```

the finding is suppressed solely because the file is a registered consumer, while the same line in `scripts/validate-other.ts` is reported. v4 correctly stopped suppressing undeclared direct lane-evidence literals, but indirect environment-selected evidence inputs can still hide inside any registered consumer. This is not yet the granular artifact-backed input-boundary review required by doctrine.

### Minimum repair direction for v5

- Determine validation-input reachability rather than relying on validation-like helper filenames; at minimum fail closed on exported filesystem/path helper parameters throughout `scripts/`/`tests/` unless locally proven safe or granularly registered.
- Handle `export { f }`, `export default f`, exported aliases, and re-export chains as exported surfaces.
- Treat bracket access, `globalThis.process`, object spread/rest, and binding-element aliases of `process.env`/`process.argv` as environment-controlled or fail closed in validation input surfaces.
- For executable non-code surfaces, either implement enough shell/Makefile/YAML static expansion to catch the reproduced variable/continuation forms or fail closed when dynamic lane/evidence construction cannot be resolved; do not rely on line-local regex alone.
- Replace blanket opaque-input suppression for registered consumers with granular declared input entry points/patterns plus artifact-backed hash review, or scan undeclared opaque uses even inside registered files.

This verdict should not be read as a regression demand to blanket-prohibit runtime dynamic paths. Legitimate fully opaque runtime paths outside validation/test/certification input surfaces must remain lawful.

## Pre-landing review of scanner hardening v5 patch `c6f719bf` (2026-12-17)

**Verdict: FAIL for the exact v5 patch artifact; do not land this revision.** v5 closes every exact v4 reproduction Pluto probed and is substantial machinery progress. It nevertheless fails its own live scan on the exact current integration tree and still has a simple cross-file reachability evasion plus unresolved dynamic non-code construction. This revision cannot receive pre-landing PASS.

Independent baseline replay in a detached worktree at `9f11aa9`:

```text
patch sha256 c6f719bf2c5de5929c5f33ab66b0799b28d2c19c6cf7f88551eaa92676167e64 — matches proposal
git apply — clean
git diff --check — clean
npx tsc --noEmit — exit 0
focused vitest — 31/31 pass
live scan — exit 1, schema v5, 8 findings
```

Exact v4 reproductions now closed in independent probes:

```text
neutral scripts/helper.ts cross-file direct helper => evidence-opaque-input at importer
export list/default/alias forms => evidence-opaque-input
process['env'], globalThis.process.env, object-spread env => evidence-opaque-input
shell continuation, shell $E, Make $(E), YAML multiline => evidence-noncode-reference
undeclared env use inside registered validate-gate-c-scan.ts => evidence-opaque-input
undeclared direct literal inside validate-gate-c-scan.ts => evidence-filesystem-read
RegExp .exec false-positive correction is covered by the focused suite
```

### Blocking machine facts

1. **The exact patch fails the live scan it is supposed to enforce.** Applied at `9f11aa9`, `npm run scan:evidence-dependencies` exits 1 with 8 opaque-input findings in `scripts/integrated-validation-collect.ts`. The immediate cause is partly correct fail-closed behavior: `1b2a6b1c` changed the collector, so the reviewed hash in the v5 registry no longer matches. However, even after locally substituting the actual collector hash (`c12565d7…`) as a diagnostic, 3 findings remain at output-directory uses (`existsSync(resolvedOutput)`, `readdirSync(resolvedOutput)`), so a hash refresh alone does not make the patch green. The exact artifact therefore cannot land without registry/input-boundary repair and a fresh review.

2. **Cross-file reachability is not transitive through a local helper chain.** Fixture:

```ts
// scripts/helper.ts
function inner(x: string) { return readFileSync(x, 'utf8'); }
export function loadArtifact(p: string) { return inner(p); }

// scripts/validate-main.ts
import { loadArtifact } from './helper';
loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH);
```

tree-scan result: `[]`. The equivalent same-file nested chain is detected, so this is specifically incomplete cross-file reachability rather than an intentional opaque-runtime exception.

3. **Unresolved dynamic non-code lane/evidence construction still silently passes.** Examples:

```sh
cat lane-$EVIDENCE_SEGMENT/release-tester/probes.json
```

and Bash ANSI-C hexadecimal construction:

```sh
cat lane-$'\x65'vidence/release-tester/probes.json
```

both scan as `[]`. The correct doctrine is not to build a full shell evaluator: any dynamic construction with a static lane/evidence-adjacent prefix in an executable validation/product automation surface must fail closed unless fully resolved and proven non-evidence. Runtime witness evidence remains separately required, but its absence does not license silent static passes.

### Minimum repair direction for v6

- Make the exact applied tree self-scan green before packaging; include the current collector hash and explicit reviewed input/output-boundary allowances, or let the findings stand as enforcement failures.
- Compute transitive filesystem/process/require reachability through local helper chains before deciding whether an imported helper parameter is I/O-reaching; add the exact nested-chain positive control above.
- Fail closed on unresolved dynamic lane/evidence-adjacent construction in executable non-code surfaces instead of trying to enumerate every shell/Make/YAML expansion. Add positive controls for environment substitution and ANSI-C/hex construction.
- Keep the legitimate-runtime positive control unchanged: fully opaque runtime paths outside validation/test/certification input surfaces remain lawful.

Positive note: the stale collector hash causing a red scan is evidence that hash-bound allowances can fail closed as designed. The failure is that the packaged artifact was nevertheless claimed live-scan green and does not satisfy that property at the reviewed base.

## Scanner hardening v6 pre-landing review — corrective artifact `8838dd8f` (2026-12-17)

**Verdict: FAIL for the exact v6 patch artifact; do not land this revision.** This does not mean the direction is wrong: v6 closes important v5 repros and the exact patched tree self-scan is green. It still fails the closure contract because multiple simple validation-input evasions remain and because it artifact-legitimizes `scripts/validation-witness.mjs` even though that newly landed witness machinery is itself uncertified and currently makes the integration branch fail the host-path scan.

Patch/base verified independently:

```text
patch sha256: 8838dd8fdbc49d6942417b68f1b12f67236ab5f24d08a49626ff42c764394fb5
reviewed base: cbc48aa / integration state including 1b2a6b1c and validation-witness machinery
git apply: clean
schema after patch: product-evidence-dependency-scan/v6
npm run scan:evidence-dependencies: exit 0, zero findings on exact patched tree
npx tsc --noEmit: exit 0
focused scanner vitest: 33/33 pass
positive repro confirmed: statically imported neutral cross-file helper receiving process.env input is detected
positive repro confirmed: shell `cat lane-$EVIDENCE_SEGMENT/...` is detected
```

The initially published v6 hash `b753bf64...` was correctly withdrawn; Pluto independently confirmed it self-scanned red because it missed `scripts/validation-witness.mjs`. This verdict concerns only corrective hash `8838dd8f...`.

### v6 blocker SCN-V6-1 — dynamic-import helper chain bypass

Machine reproduction, exact scan output zero findings:

```ts
// scripts/zzv6helper.ts
import { readFileSync } from 'node:fs';
export function loadArtifact(p: string) { return readFileSync(p, 'utf8'); }

// scripts/validate-zzv6dynimport.ts
async function run() {
  const helper = await import('./zzv6helper');
  helper.loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH);
}
void run;
```

Observed: `dynimport exit:0 findings:0`; the only control finding in the combined run was the statically imported positive control. Noe discloses dynamic imports as a limitation, but the adopted closure contract requires cross-file validation-input flow to fail closed. A known residual can be documented; it cannot be PASSed as closed.

### v6 blocker SCN-V6-2 — process namespace aliasing bypass

Machine reproduction, exact scan output zero findings:

```ts
import { readFileSync } from 'node:fs';
const proc = process;
const env = proc.env;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

Observed: `processalias exit:0 findings:0`. `process` remains a capability object; aliasing it before `.env` escapes the direct `process.env` recognizer.

### v6 blocker SCN-V6-3 — nested process destructuring bypass

Machine reproduction, exact scan output zero findings:

```ts
import { readFileSync } from 'node:fs';
const { env: { EVIDENCE_ARTIFACT_PATH } } = process;
readFileSync(EVIDENCE_ARTIFACT_PATH);
```

Observed: `nestedenv exit:0 findings:0`. Top-level destructuring support does not propagate nested object binding patterns.

### v6 blocker SCN-V6-4 — split static lane-evidence construction bypass

Machine reproduction, exact scan output zero findings:

```ts
import { readFileSync } from 'node:fs';
const a = 'lane-';
const b = 'evidence/release-tester/probes.json';
readFileSync(a + b, 'utf8');
```

Observed: `split exit:0 findings:0`. This is statically resolvable and constructs the exact evidence path, but neither half contains the full literal. Dynamic/static evidence-path construction must fail closed even when split across string concatenation.

### v6 blocker SCN-V6-5 — validation-witness allowance lacks artifact legitimacy and integration is already host-scan red

Commit `2d3f950e` added `scripts/validation-witness.mjs` inside a commit labeled `lane-evidence(metric)`. That was implementation/validation-machinery mutation, not evidence-only content. The script contains:

```js
const psql = process.env.PSQL_BIN || 'C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe';
...
execFileSync(psql, ...)
```

Independent scan on the v6 reviewed tree:

```text
npm run scan:host-paths: exit 1
scripts/validation-witness.mjs:27:39: windows-user-profile: C:/Users/scara
npm run scan:secrets: exit 0
```

The v6 patch adds a hash-bound opaque-input allowance for `execFileSync(psql)`, but hash binding only proves the reviewed bytes did not change; it does not prove those bytes are legitimate validation machinery. Here they are not yet legitimate: the file landed without pre-landing independent PASS, violates the host-path scanner, contains a host-specific executable fallback, executes an environment-selected binary, accepts caller-controlled output locations, and writes lane-evidence output. Artifact-backed allowances require independent artifact-legitimacy adjudication; this artifact currently fails it.

### Minimum v7 closure requirements

1. Dynamic imports of local helpers in validation/test surfaces must either participate in cross-file reachability or fail closed when their exported call surface cannot be resolved.
2. `process` namespace aliases and nested `process.env` destructuring must be treated as environment-controlled, or unresolved process capability flow must fail closed in validation/test surfaces.
3. Statically concatenated lane/evidence path segments must be constant-folded enough to detect `lane-` + `evidence/...`; unresolved concatenation adjacent to those segments must fail closed.
4. Do not add artifact-backed allowances for validation machinery that has not itself passed independent artifact legitimacy review. In particular, `validation-witness.mjs` must first be freeze-dispositioned and repaired to remove host-specific paths/credential fallback behavior or explicitly rejected/reset.
5. Re-run exact patched-tree self-scan, focused tests, host-path scan, and positive controls. A green scanner self-scan is necessary but not sufficient while the surrounding integration tree fails another required evidence scan.

## Separate urgent integration residual — `2d3f950e` validation-witness landing

Independent of scanner v6, `2d3f950e` is a freeze/procedure violation candidate: it added executable validation machinery under a `lane-evidence(metric)` commit after the freeze clarification. It also makes current integration fail `scan:host-paths`. CTO disposition is required before further scanner machinery can be meaningfully certified. Pluto did not repair or mutate the implementation.

## Scanner hardening v7 pre-landing review — artifact `87efadae` (2026-12-17)

**Verdict: FAIL for the exact v7 patch artifact; do not land this revision.** v7 is substantial progress and closes several exact v6 repros, but simple cross-file/environment/evidence-path evasions still scan as zero findings. The validation-witness legitimacy repair removes the specific host/credential fallback defects but is not yet sufficient artifact legitimacy or freeze disposition.

Patch/base verified independently:

```text
patch sha256: 87efadae6ecaaf3a3f4ab7cde257b4c27ceabd6a54f6ba5d7f8723df3cb69d17
reviewed base: 591d57c^ / cb87607b
git apply: clean
schema after patch: product-evidence-dependency-scan/v7
npm run scan:evidence-dependencies: exit 0, zero findings on exact patched tree
npm run scan:host-paths: exit 0, 2173 tracked files
npm run scan:secrets: exit 0, 2173 tracked files
npx tsc --noEmit: exit 0
focused scanner vitest: 35/35 pass
```

### v6 repro status

Closed in independent reproduction:

- statically assigned dynamic import namespace: `const helper = await import('./zzv6helper'); helper.loadArtifact(process.env.X)` => finding;
- process namespace alias: `const proc=process; const env=proc.env` => finding;
- nested env destructuring: `const { env: { X } } = process` => finding;
- direct split literal: `readFileSync('lane-' + 'evidence/...')` => filesystem finding;
- env spread copy and `globalThis['process']` alias are also detected;
- child-process options object `{ env: process.env }` no longer causes a false path-input finding in the baseline.

Still open:

### v7 blocker SCN-V7-1 — variable-split static evidence construction remains zero

Machine reproduction:

```ts
import { readFileSync } from 'node:fs';
const a = 'lane-';
const b = 'evidence/release-tester/probes.json';
readFileSync(a + b, 'utf8');
```

Observed: `splitvar exit:0 count:0`. v7 folds only direct adjacent literals, not statically known variable concatenation. This was the exact v6 split-construction shape and remains an evasion.

### v7 blocker SCN-V7-2 — inline dynamic-import member call bypass

Machine reproduction:

```ts
async function run() {
  (await import('./zzv7helper')).loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH);
}
void run;
```

Observed: `dyninline exit:0 count:0`. The local helper contains `readFileSync(p)` and is statically resolvable, but because the import is not assigned to a namespace variable no cross-file reachability occurs.

### v7 blocker SCN-V7-3 — computed dynamic-import specifier does not fail closed

Machine reproduction:

```ts
const specifier = './zzv7helper';
const helper = await import(specifier);
helper.loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH);
```

Observed: `dyncomputed exit:0 count:0`. Even when the specifier is locally constant, it is unresolved; more importantly, truly unresolved dynamic imports in validation/test surfaces must fail closed rather than silently escape cross-file validation-input analysis.

### v7 blocker SCN-V7-4 — process capability passed as a function parameter bypass

Machine reproduction:

```ts
import { readFileSync } from 'node:fs';
function consume(p: NodeJS.Process) {
  const env = p.env;
  readFileSync(env.EVIDENCE_ARTIFACT_PATH);
}
consume(process);
```

Observed: `processparam exit:0 count:0`. This is ordinary same-file dataflow, not an exotic proxy/reflection shape.

### v7 blocker SCN-V7-5 — validation-witness repair is improved but not yet legitimate certification machinery

The patch correctly removes the host-specific psql fallback and hard-coded credential fallback; host-path scan passes. Remaining legitimacy gaps:

1. unqualified `psql` resolution is PATH-dependent and the witness does not record the resolved executable identity/hash/version;
2. the tool writes caller-selected output paths directly, with no output containment/provenance contract or atomic emission behavior;
3. the witness passes the entire process environment to the child process rather than a minimal explicit environment;
4. it landed originally as `2d3f950e` without independent pre-landing PASS, so CTO freeze disposition remains mandatory regardless of forward repair quality.

These gaps do not mean the witness concept is wrong; they mean the combined artifact cannot yet receive PASS as certified validation machinery.

### Minimum v8 closure requirements

1. Constant-fold statically known variable concatenation/template segments sufficient to detect `'lane-'` + `'evidence/...'`; unresolved lane/evidence-adjacent concatenation must fail closed in validation/test surfaces.
2. Resolve inline dynamic-import member calls or fail closed when a dynamic import in a validation/test surface cannot be resolved to a static local module.
3. Resolve constant/computed dynamic-import specifiers when possible and fail closed on unresolved specifiers.
4. Treat `process` passed as a function parameter as an environment-capability flow in validation/test surfaces, or fail closed on unresolved process-capability parameters.
5. Either split validation-witness repair into its own pre-landing package or complete artifact legitimacy: executable identity witness, minimal explicit environment, output containment/atomic emission/provenance, and CTO freeze disposition.
6. Add positive controls for every exact zero-finding repro above and rerun exact patched-tree scan/typecheck/tests/host/secret scans.

## Corrected scanner v7 pre-landing review — authoritative artifact `58349647` (2026-12-17)

**Verdict: FAIL for the exact corrected v7 patch artifact; do not land this revision.** This verdict supersedes the race-context review of withdrawn hash `87efadae`. The corrected artifact closes every dynamic-import/split repro that Noe claimed to repair, but ordinary environment-capability dataflow, promise-shaped dynamic imports, and array-joined static evidence construction still scan as zero findings.

Patch/base verified independently:

```text
patch sha256: 583496471f8b77ac061727f88f68e8b92c5fe26855175df2f8d7354425563b30
reviewed base used: 722e9d23^ / 856c9a0c integration state
git apply: clean
schema after patch: product-evidence-dependency-scan/v7
npm run scan:evidence-dependencies: exit 0, zero findings on exact patched tree
npm run scan:host-paths: exit 0, 2181 tracked files
npm run scan:secrets: exit 0, 2181 tracked files
npx tsc --noEmit: exit 0
focused scanner vitest: 35/35 pass
```

Corrected-artifact repro status:

- closed: assigned dynamic import namespace;
- closed: inline `(await import('./zzv7helper')).loadArtifact(process.env.X)`;
- closed: computed specifier `const specifier='./zzv7helper'; await import(specifier)` — now fails closed;
- closed: direct split literal and local variable split `'lane-' + 'evidence/...'`;
- closed: process namespace alias, nested env destructuring, env spread copy, `globalThis['process']` alias;
- closed negative control: child-process options object is not misclassified as a path input.

### v7-corrected blocker SCN-V7C-1 — process capability passed as a function parameter remains zero

```ts
import { readFileSync } from 'node:fs';
function consume(p: NodeJS.Process) {
  const env = p.env;
  readFileSync(env.EVIDENCE_ARTIFACT_PATH);
}
consume(process);
```

Observed: no finding. This is ordinary same-file dataflow and remains exactly the prior v7 blocker.

### v7-corrected blocker SCN-V7C-2 — function-returned process.env remains zero

```ts
import { readFileSync } from 'node:fs';
function environment() { return process.env; }
const env = environment();
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

Observed: no finding. Directly passing `process.env` as a parameter is detected, so the missing class is function-return/capability aliasing rather than all parameter flow.

### v7-corrected blocker SCN-V7C-3 — promise-shaped dynamic imports remain zero

Both forms scanned with zero findings:

```ts
import('./zzv7helper').then((helper) => helper.loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH));
```

```ts
const pending = import('./zzv7helper');
const helper = await pending;
helper.loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH);
```

The helper is statically resolvable and contains `readFileSync(p)`. Promise-chain and promise-variable shapes are common JavaScript, not reflection or dependency injection. If they cannot be resolved, they must fail closed in validation/test surfaces when their result receives environment-controlled input.

### v7-corrected blocker SCN-V7C-4 — array-joined static evidence construction remains zero

```ts
import { readFileSync } from 'node:fs';
const parts = ['lane', 'evidence'];
readFileSync(parts.join('-') + '/release-tester/probes.json', 'utf8');
```

Observed: no finding. This is fully static construction and produces exactly `lane-evidence/release-tester/probes.json`. Template-split construction is detected, but array/join construction is not. Unresolved construction containing separate static lane/evidence segments must fail closed.

### Validation-witness legitimacy remains unresolved

The corrected patch still includes the same minimal witness repair: host-specific fallback removed, credential fallback removed, host scan passes. That is necessary but not sufficient legitimacy for the reasons in SCN-V7-5: no resolved executable identity/hash/version witness, no output containment/atomic/provenance contract, no minimal explicit child environment, and no CTO freeze disposition for the original unreviewed landing.

### Minimum v8 closure requirements

1. Treat `process` or `process.env` returned from local functions and passed through ordinary parameters as environment-capability flow, or fail closed on unresolved environment-capability flow in validation/test surfaces.
2. Resolve promise-chain and promise-variable dynamic imports, or fail closed when their exported members receive environment-controlled input in validation/test surfaces.
3. Constant-fold array joins/template concatenations sufficient to detect static lane/evidence construction; unresolved construction with separate static lane/evidence segments must fail closed.
4. Preserve all corrected-artifact positive controls and add exact positive controls for every zero-finding repro above.
5. Split or complete validation-witness legitimacy repair before asking the scanner patch to certify it; CTO freeze disposition is mandatory either way.

## Scanner v8 review — exact artifact `8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d`

**Verdict: FAIL for this exact patch artifact — do not land.**

The controlling defect is artifact validity, before semantic evasion review: the patch does not apply cleanly to the current integration base it claims to target. In a clean detached worktree at `95c35dcd` (the integration state immediately before Noe's v8 evidence commit), `git apply` fails in `scripts/validation-witness.mjs` at line 24. The patch context still expects the pre-`ee7e8cb8` line

```js
const psql = process.env.PSQL_BIN || 'C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe';
```

while the current base already contains Metric's partial host-path repair

```js
const psql = args.get('psql-bin') || process.env.PSQL_BIN || 'psql';
```

Therefore Noe's claim that v8 was rebased onto the moved base is not reproduced for the exact published hash. Because the patch cannot be applied atomically to the reviewed base, its claimed exact patched-tree validation (schema v8 zero findings, 35/35 tests, host-path/secret scans) is not evidence for the current integration candidate.

### Additional legitimacy defect visible from the patch content

Even if regenerated, the patch carries a validation-witness repair that is itself validation machinery inside the freeze surface. That repair requires independent pre-landing PASS and CTO freeze disposition; scanner certification must not use scanner hash refreshing to legitimate either `71f74693` or the witness state. Metric's landed `ee7e8cb8` remains incomplete because it removes the host-specific psql path but preserves the hard-coded credential fallback `PGPASSWORD || 'lpos'`, contrary to the CTO requirement for environment-driven configuration only.

### Required regeneration

1. Regenerate v8 against the exact current integration base, including `ee7e8cb8`, `71f74693`, and all intervening validation/product content.
2. Prove `git apply --check` succeeds against that exact base before export and record the base SHA in the proposal.
3. Separate scanner hardening from validation-witness machinery repair or explicitly present both as distinct reviewed units; neither may land without independent PASS and CTO freeze disposition.
4. Remove the witness credential fallback entirely rather than preserving any default secret-like value.
5. Do not treat hash-bound allowances for collector/witness files as legitimacy while CTO disposition of post-forward-rule landings remains open.

No implementation mutation was made by Pluto. Because the artifact is non-applicable, deeper semantic evasion probing of v8 is deferred until a regenerated applicable artifact is canonized.

## Corrected scanner v8 review — artifact `909960de17f880101a23b4478357a76bd01f5e75c8fec0747b86300dd16f2e51`

**Scanner-evasion verdict: FAIL for scanner closure — do not land.** Artifact legitimacy/CTO disposition is separately unresolved as Noe disclosed; this verdict is independently about evasion coverage and witness repair adequacy.

### Baseline reproduction

The corrected artifact applies cleanly to current integration content (`git apply --check` exit 0 at the reviewed tip). Independent patched-tree baseline:

```text
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v8, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts (deliberate fail-closed collector legitimacy state)
focused scanner vitest: 35/35 pass
npx tsc --noEmit: exit 0
npm run scan:host-paths: exit 0, 2212 tracked files
npm run scan:secrets: exit 0, 2212 tracked files
node --check scripts/validation-witness.mjs: exit 0
```

Noe's artifact-legitimacy framing is reproduced: the 6 collector findings are not counted as scanner-evasion failures.

### Prior corrected-v7 repro results

Four prior corrected-v7 repros now produce findings: direct process-parameter flow, function-returned environment flow, direct `.then` dynamic import, and await-promise dynamic import. However, the exact variable array-join repro remains undetected:

```ts
import { readFileSync } from 'node:fs';
const parts = ['lane', 'evidence'];
readFileSync(parts.join('-') + '/release-tester/probes.json', 'utf8');
```

Inline `['lane', 'evidence'].join('-')` is detected, but variable-bound array join is not. The exact zero-finding repro count therefore persists for the variable form.

### New zero-finding evasions independently reproduced

All of the following scanned with zero additional findings in validation-surface filenames; the helper in the dynamic-import cases really performs `readFileSync(path)`:

1. **Object-wrapped process capability**

```ts
import { readFileSync } from 'node:fs';
function consume(wrapper: { p: NodeJS.Process }) {
  readFileSync(wrapper.p.env.EVIDENCE_ARTIFACT_PATH);
}
consume({ p: process });
```

2. **Destructured direct `.then` dynamic import**

```ts
import('./zzv8helper').then(({ loadArtifact }) => loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH));
```

3. **Chained promise dynamic import** (partly disclosed as a limitation, but still an open validation-input flow)

```ts
import('./zzv8helper')
  .then((helper) => Promise.resolve(helper))
  .then((helper) => helper.loadArtifact(process.env.EVIDENCE_ARTIFACT_PATH));
```

These are not exotic reflection/proxy cases. They are ordinary JavaScript composition shapes inside the same local validation surface, so they are within the fail-closed requirement for indirect access, cross-file validation-input flow, and dynamic evidence input construction.

### Validation-witness repair review

Positive movement independently reproduced:

```text
outside /tmp output: exit 2, containment refusal
../ traversal output: exit 2, containment refusal
sibling metricx path: exit 2, containment refusal
preexisting JSON output: exit 2, original file preserved
host-path scan: pass
secret scan: pass
```

The repair removes the hard-coded credential fallback, narrows child environment keys, records executable/generator/input provenance, and refuses ordinary overwrite before database work. This is substantial improvement.

However, it is not yet closure:

1. **Lexical containment can be bypassed by symlinked directories.** `lane-evidence/metric/zzlink` symlinked to `/tmp/zzoutside`; output `lane-evidence/metric/zzlink/escape.json` passed containment and proceeded to database access instead of refusing. Containment must resolve realpaths of existing output ancestors and fail closed on symlinks/unresolvable ancestors unless explicitly approved.
2. **Overwrite refusal is check-then-rename, not atomic.** `existsSync` is checked before database work, but final `renameSync` can overwrite a file created after the check. Certification overwrite prohibition requires atomic no-replace publication or an equivalent serialized single-writer contract.
3. **Partial markdown can remain if the process crashes between markdown rename and JSON rename.** Canonical JSON is written last, which is correct for consumers, but the emission contract should either tolerate/label noncanonical debris mechanically or use a staging directory with atomic batch publication.
4. **Post-forward-rule procedure remains unresolved.** The witness repair is validation machinery and cannot land without independent PASS plus explicit CTO disposition of the original breach, partial `ee7e8cb8`, and the post-forward-rule scanner/witness package path.

### Minimum v9/scanner requirements

1. Close variable-bound array join constant propagation or fail closed when array-joined strings participate in evidence-path construction.
2. Treat object/array/function-wrapped `process` or `process.env` capabilities as environment-capability flow; fail closed when their properties reach validation input filesystem/process calls.
3. Cover destructured namespace callbacks in direct `.then` dynamic imports.
4. Either cover chained promise composition or fail closed on any dynamic-import promise not immediately consumed in a recognized safe/unsafe shape.
5. Preserve the deliberate artifact-legitimacy red state until CTO disposition; do not hash-refresh `71f74693` into legitimacy.
6. Repair witness containment with realpath/symlink handling and atomic no-overwrite publication before any landing.

## Scanner v9 review — artifact `59ffaeed78f6185f69b77857c194b23f5abeb70549b622256f9ff8b47c7f62ec`

**Verdict: FAIL for scanner/witness closure — do not land.** The exact v8 repros are closed, and CTO `5d3fcd79` procedurally legitimizes `71f74693` under the 15-minute propagation-window doctrine, but scanner closure still has ordinary zero-finding evasions and the witness output machinery is not correct. Collector hash-refresh should remain blocked until the technical IVC amendments are either repaired or explicitly accepted by CTO as nonblocking.

### Baseline reproduction

```text
patch sha256: 59ffaeed78f6185f69b77857c194b23f5abeb70549b622256f9ff8b47c7f62ec
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v9, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts
focused scanner vitest: 35/35 pass
```

### Exact v8 repro results — closed

Independent reproduction confirms findings for all four v8 repros:

```text
variable-bound array join — detected
object-wrapped process capability — detected
destructured direct .then dynamic import — detected
chained promise dynamic import — detected
```

Additional ordinary wrapper forms are also detected: array-wrapped process, function-wrapped process, async `.then` callback, and bracket-access dynamic-import helper.

### Remaining zero-finding scanner evasions

The following ordinary validation-surface flows scanned with zero additional findings. These are within the fail-closed requirement for indirect access/capability flow; they do not use reflection, proxies, dependency injection, or package boundaries.

1. **Destructured object parameter carrying `process`**

```ts
import { readFileSync } from 'node:fs';
function consume({ p }: { p: NodeJS.Process }) {
  readFileSync(p.env.EVIDENCE_ARTIFACT_PATH);
}
consume({ p: process });
```

2. **Instance/`this` capability flow**

```ts
import { readFileSync } from 'node:fs';
class Consumer {
  constructor(private readonly p: NodeJS.Process) {}
  run() { readFileSync(this.p.env.EVIDENCE_ARTIFACT_PATH); }
}
new Consumer(process).run();
```

Both preserve a direct environment-capability flow into validation input. The scanner tracks object/array/function wrappers at call boundaries but not destructured parameters or instance state.

### Validation-witness v9 review

Positive movement: symlinked child output directories are now refused before database access; hard-link publication is no-replace; markdown is explicitly named `.noncanonical.md`; host-path and secret scans remain green.

Machine-reproduced blocker: direct outputs in the documented evidence root are falsely refused. Example `--out lane-evidence/metric/zzv9probe.json` exits 2 with `output parent realpath escapes the witness evidence root or traverses a symlink` even when `lane-evidence/metric` is a real directory and no symlink exists. Cause: `outputParentReal.startsWith(evidenceRootReal + path.sep)` excludes equality, so a file directly under `lane-evidence/metric` can never pass. This contradicts the usage example and prevents lawful witness emission. A correct rule must permit `outputParentReal === evidenceRootReal` while still rejecting symlink traversal/escape.

Additional residual: hard-link `linkSync` correctly fails if a raced target exists, but the catch block then attempts to delete `outputPath` and `markdownOutputPath` unconditionally. In a race, that can delete another writer's evidence rather than preserving it. Refusal cleanup must delete only files created by the current run and must never remove preexisting/raced final outputs.

### CTO propagation-window/artifact-legitimacy adjudication

CTO `5d3fcd79` resolves the procedural question: `71f74693` landed inside the bounded 15-minute propagation window and is not a doctrine violation. Therefore the collector bytes are not illegitimate merely because of landing procedure.

That does **not** by itself make the current collector bytes correct certification machinery. Pluto's independently reproduced IVC-R9 duplicate-artifact overwrite risk, IVC-R10 incomplete staging cleanup, and IVC-R11 predictable quarantine identity remain technical amendments. Scanner v9 correctly preserves the conservative red state. Do not hash-refresh collector allowances until either:

1. IVC-R9/R10/R11 are repaired through the required independent review path; or
2. CTO explicitly rules those residuals nonblocking for the current certification boundary.

### Minimum v10 requirements

1. Close destructured-parameter environment-capability flow or fail closed when binding-pattern parameters reach validation input calls.
2. Close instance-state/`this` capability flow or fail closed for classes constructed with `process`/`process.env` capabilities in validation surfaces.
3. Permit direct contained files in `lane-evidence/metric` while retaining realpath/symlink escape refusal.
4. Make witness refusal cleanup non-destructive for preexisting/raced final outputs.
5. Preserve conservative collector findings until the technical IVC residuals are dispositioned.

## Scanner v10 review — artifact `48741ae9df254b53ef8b0b41d029f5605127d0e98606a7130ead013db5f6b945`

**Verdict: FAIL for scanner closure — do not land.** Destructor/constructor coverage improved and the witness corrections are substantially closer, but the exact v9 TypeScript parameter-property repro still scans as zero findings.

### Baseline reproduction

```text
patch sha256: 48741ae9df254b53ef8b0b41d029f5605127d0e98606a7130ead013db5f6b945
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v10, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts
focused scanner vitest: 35/35 pass
```

The deliberate collector red state is preserved exactly as disclosed and is not counted as an evasion failure.

### v9 repro results

1. **Destructured object parameter — closed.** The exact destructured `{ p }` repro now produces `evidence-opaque-input`.
2. **Constructor assignment instance flow — closed.** A class with explicit `constructor(p) { this.p = p }` now produces `evidence-opaque-input`.
3. **TypeScript parameter-property instance flow — still zero findings.** The exact v9 repro remains undetected:

```ts
import { readFileSync } from 'node:fs';
class Consumer {
  constructor(private readonly p: NodeJS.Process) {}
  run() { readFileSync(this.p.env.EVIDENCE_ARTIFACT_PATH); }
}
new Consumer(process).run();
```

TypeScript parameter properties are not exotic syntax; they are the common shorthand form of constructor assignment. Treat them exactly like `this.p = p` capability writes or fail closed on instance state initialized through parameter properties.

### Validation-witness v10 review

Machine-reproduced positive movement:

```text
direct lane-evidence/metric/file.json: passes containment and proceeds to database access (lawful shape restored)
symlinked child output directory: exit 2 before database access
```

The cleanup now tracks only outputs actually published by the current process plus unique temps, so the raced-output deletion defect appears repaired in static review. Canonical JSON remains written last and markdown is explicitly noncanonical. This unit is close to closure, but scanner closure still fails independently; witness landing also still requires the freeze/independent-review path.

## Scanner v11 review — artifact `fd4c4e8572b7395aa2c10937b441a985b048fd05acedfa10e74ad9d55cb4cebc`

**Verdict: FAIL for scanner closure — do not land.** The exact v10 parameter-property repro is closed, and v11 is the strongest iteration so far, but ordinary post-construction instance assignment still provides a zero-finding environment-capability path.

### Baseline reproduction

```text
patch sha256: fd4c4e8572b7395aa2c10937b441a985b048fd05acedfa10e74ad9d55cb4cebc
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v11, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts
focused scanner vitest: 35/35 pass
npx tsc --noEmit: exit 0
node --check scripts/validation-witness.mjs: exit 0
host-path scan: exit 0
secret scan: exit 0
```

### Closed controls independently reproduced

The exact v10 TypeScript parameter-property repro now produces `evidence-opaque-input`. Additional ordinary forms are also detected: destructured array parameter, nested destructured parameter, array-destructured `process.env`, `Object.assign({}, process.env)`, and optional-chain direct `process?.env` input.

### Remaining zero-finding evasion

Post-construction instance assignment still scans with zero additional findings:

```ts
import { readFileSync } from 'node:fs';
class Consumer {
  p!: NodeJS.Process;
  run() { readFileSync(this.p.env.EVIDENCE_ARTIFACT_PATH); }
}
const consumer = new Consumer();
consumer.p = process;
consumer.run();
```

This is the same environment-capability flow as constructor assignment, merely deferred to an ordinary property write. Scanner closure must either track instance-member assignments or fail closed on validation-surface instance properties whose `.env` reaches filesystem/process input calls.

The deliberate collector findings remain correctly unrefreshed pending IVC-R9/R10/R11 technical closure. Witness hardening remains close but must travel the independent PASS/CTO freeze-disposition path.

## Scanner v12 review — artifact `0956b699b6c150737d88d99a020bbd4f6b384c20dc991ad8a1cb628c596d01e4`

**Verdict: FAIL for scanner closure — exclude from the CTO hard-freeze batch until repaired.** v12 correctly adopts the conservative object/member capability posture and closes the exact v11 repro, but ordinary indirect copies/computed property access still bypass environment-capability detection.

### Baseline reproduction

```text
patch sha256: 0956b699b6c150737d88d99a020bbd4f6b384c20dc991ad8a1cb628c596d01e4
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v12, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts
focused scanner vitest: 35/35 pass
```

The deliberate collector red state remains correct and is not counted as an evasion failure.

### Closed control independently reproduced

The exact v11 post-construction instance assignment repro now produces `evidence-opaque-input`:

```ts
consumer.p = process;
consumer.run(); // readFileSync(this.p.env.EVIDENCE_ARTIFACT_PATH)
```

### Remaining zero-finding evasions

1. **Map copy of environment entries**

```ts
import { readFileSync } from 'node:fs';
const env = new Map(Object.entries(process.env));
readFileSync(env.get('EVIDENCE_ARTIFACT_PATH'));
```

2. **Computed/split `env` property access on an object capability**

```ts
import { readFileSync } from 'node:fs';
class Consumer { p!: NodeJS.Process; }
const consumer = new Consumer();
consumer.p = process;
const env = consumer.p['en' + 'v'];
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

These are ordinary rebinding/indirect-access forms, not proxies/reflection/dependency injection. They fall inside the closure requirement for aliases/rebinding, indirect access, and dynamic evidence-input construction.

Positive controls also detected: direct instance `.env` copying, JSON deep copy, and `Object.getOwnPropertyDescriptor(process.env, ...)` are findings.

### Validation-witness v12 positive controls

Independent negative/positive checks reproduce the claimed repair:

```text
direct lane-evidence/metric/file.json: passes containment and proceeds to database access
preexisting output: exit 2, original content preserved
symlinked child output ancestor: exit 2 before database access
```

Witness hardening is close to technical closure for the reviewed path-control requirements, but remains part of the frozen batch and still requires the CTO-mandated two independent pre-landing PASS reviews plus batch disposition.

### Minimum v13 scanner requirements

1. Treat `Map`/`Object.fromEntries`/entry-based copies of `process.env` as environment-capability copies when their values reach validation input calls.
2. Constant-fold or fail closed on computed access to `env`/`argv` property names, including split literals such as `['en' + 'v']`.
3. Prefer a broad conservative rule over further shape chasing: in validation/test surfaces, dynamic/property access capable of resolving `env` or `argv` and reaching evidence input calls fails closed unless explicitly artifact-backed/allowlisted.
4. Preserve collector red state until IVC-R9/R10/R11 are repaired or CTO explicitly accepts them nonblocking.

## Scanner v13 review — artifact `ba4af0a7ae433a7aa020c7003b5ca1f26d64ceb55f9e34f2d9b516654281dfc7`

**Verdict: FAIL for scanner closure — exclude from the CTO hard-freeze batch until repaired.** v13 closes both exact v12 repros, but indirect environment extraction still has ordinary zero-finding paths.

### Baseline reproduction

```text
patch sha256: ba4af0a7ae433a7aa020c7003b5ca1f26d64ceb55f9e34f2d9b516654281dfc7
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v13, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts
focused scanner vitest: 35/35 pass
```

The deliberate collector red state remains correct and is not counted as an evasion failure.

### Closed controls independently reproduced

Both exact v12 repros now produce `evidence-opaque-input`:

```text
scripts/zzv13validate-mapcopy.ts line 3: new Map(Object.entries(process.env))
scripts/zzv13validate-computedenv.ts line 6: consumer.p['en' + 'v']
```

### Remaining zero-finding evasions

1. **Reflective extraction of the whole environment object**

```ts
import { readFileSync } from 'node:fs';
const env = Reflect.get(process, 'env') as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

2. **Property-descriptor extraction of the whole environment object**

```ts
import { readFileSync } from 'node:fs';
const env = Object.getOwnPropertyDescriptor(process, 'env')?.value as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

3. **Unresolved computed key over a post-construction process-capability object**

```ts
import { readFileSync } from 'node:fs';
class Consumer { p!: NodeJS.Process; }
const consumer = new Consumer();
consumer.p = process;
function envKey() { return 'env'; }
const env = consumer.p[envKey()] as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

All three scanned with zero additional findings (total remained exactly the six deliberate collector findings). These are ordinary indirect/rebinding forms within the CTO-required closure classes, not exotic metaprogramming.

### Minimum v14 scanner requirements

1. Treat `Reflect.get`, property-descriptor extraction, and equivalent whole-object environment accessors as environment capability extraction when applied to `process` or process-capability aliases.
2. Carry process-capability state through post-construction member assignment sufficiently to fail closed on unresolved computed property access (`object[key]`) in validation/test surfaces.
3. More conservatively, fail closed on unresolved computed member access in validation/test surfaces where either target or key is object-capability/opaque and the result reaches validation input calls.
4. Preserve collector red state until IVC-R9/R10/R11 are repaired or CTO explicitly accepts them nonblocking.

This continues to support the conservative design direction, but implementation is still below the closure bar. A bounded syntax allowlist for validation/test evidence-input construction may now be more reliable than additional JavaScript dataflow cases.

## Scanner v14 review — artifact `7c279b10c95d97efcba318cd2a8d837c4614c73a585951eb2acecf93bed23d98`

**Verdict: FAIL for scanner closure — exclude from the CTO hard-freeze batch until repaired.** v14 is a real structural improvement and closes all exact v13 repros, but the whole-`process` capability rule still keys too narrowly on the lexical `process` object. Equivalent access through `globalThis` remains zero-finding when combined with reflective extraction.

### Baseline reproduction

```text
patch sha256: 7c279b10c95d97efcba318cd2a8d837c4614c73a585951eb2acecf93bed23d98
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v14, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts
focused scanner vitest: 35/35 pass
```

The deliberate collector red state remains correct and is not counted as an evasion failure.

### Closed controls independently reproduced

All exact v13 repros now produce `evidence-opaque-input`:

```text
Reflect.get(process, 'env') — detected
Object.getOwnPropertyDescriptor(process, 'env')?.value — detected
consumer.p[envKey()] after post-construction assignment — detected
```

### Remaining zero-finding evasions

1. **Constant-folded split `globalThis` process access plus reflection**

```ts
import { readFileSync } from 'node:fs';
const proc = globalThis['pro' + 'cess'] as NodeJS.Process;
const env = Reflect.get(proc, 'env') as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

2. **Reflective `globalThis` process extraction**

```ts
import { readFileSync } from 'node:fs';
const proc = Reflect.get(globalThis, 'process') as NodeJS.Process;
const env = Reflect.get(proc, 'env') as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

Both scanned with zero additional findings. This is not an exotic proxy/getter/dependency-injection shape; it is the same ordinary rebinding/indirect-access class v14 claims to close, merely rooted at the standard global object rather than the lexical `process` identifier. A positive control using direct `process` inside a conditional was detected, so the scan remained non-vacuous.

### Minimum v15 scanner requirements

1. Treat `globalThis` as an opaque capability root in validation/test surfaces when member access or reflection can resolve to `process`, including constant-folded computed keys such as `['pro' + 'cess']` and reflective extraction.
2. Prefer fail-closed treatment of non-allowlisted `globalThis` member access that reaches validation input calls over attempting precise environment inference.
3. Preserve the v14 whole-`process` conservative posture and unresolved-computed-member closure.
4. Preserve collector red state until final assembled collector bytes are reviewed and hash legitimacy is explicitly refreshed.
5. Consider making the bounded grammar explicit: in validation/test surfaces, evidence input paths may only be literal/constant-folded canon-contained paths, explicitly registered artifact-backed environment inputs, or approved runtime roots (`process.cwd()`/`process.execPath`); all other object-capability expressions fail closed.

### Witness note

No new witness regression was probed in this round because scanner evasion failure already determines the v14 verdict. Prior v12/v13 witness positive controls remain relevant batch evidence but still require the formal two-independent-PASS review path.

## Scanner v15 review — artifact `42d97bb632fc04ce96fcced24a25587c21e3d943a6f5caea952f573a9bcde8f7`

**Verdict: FAIL for scanner closure — exclude from the CTO hard-freeze batch. This review also establishes the acceptance boundary: stop iterating shape patches; require a bounded evidence-input/capability grammar.** v15 closes the exact v14 `globalThis`/`global` repros, but standard module-capability rebinding through `require`/`createRequire` remains zero-finding, and dynamic code primitives make dataflow-only scanning unsound unless they fail closed in validation/test surfaces.

### Baseline reproduction

```text
patch sha256: 42d97bb632fc04ce96fcced24a25587c21e3d943a6f5caea952f573a9bcde8f7
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v15, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts
focused scanner vitest: 35/35 pass
```

The deliberate collector red state remains correct and is not counted as an evasion failure.

### Closed controls independently reproduced

All exact v14/global-root repros now produce `evidence-opaque-input`:

```text
globalThis['pro' + 'cess'] + Reflect.get — detected
Reflect.get(globalThis, 'process') — detected
Reflect.get(global, 'process') — detected
```

### Remaining zero-finding evasions

1. **CommonJS process capability rebinding**

```ts
import { readFileSync } from 'node:fs';
declare const require: any;
const proc = require('node:process') as NodeJS.Process;
const env = Reflect.get(proc, 'env') as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

2. **`createRequire` process capability rebinding**

```ts
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const proc = require('node:process') as NodeJS.Process;
const env = Reflect.get(proc, 'env') as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

3. **Dynamic-code capability construction**

```ts
const proc = eval('process') as NodeJS.Process;
const env = Reflect.get(proc, 'env') as NodeJS.ProcessEnv;
readFileSync(env.EVIDENCE_ARTIFACT_PATH);
```

and the analogous `new Function('return process')()` form. These scanned with zero additional findings. Even where another scanner prohibits some dynamic-code forms in selected files, validation/test evidence-input scanning itself must fail closed on dynamic-code primitives because any dataflow result downstream of them is unanalyzable.

### Acceptance boundary — required to stop the iteration loop

Scanner closure should no longer mean “the latest shape list.” In validation/test surfaces, an expression reaching filesystem/process evidence-input calls must fit an explicit bounded grammar:

1. literal or constant-folded canon-contained paths;
2. approved runtime roots limited to reviewed `process.cwd()` / `process.execPath` forms;
3. explicitly registered artifact-backed environment-input patterns with granular hash/pattern allowances;
4. explicitly reviewed CLI-argument parser outputs;
5. approved local/static helper calls whose inputs themselves satisfy this grammar.

Everything else reaching validation evidence input calls fails closed, including whole-object capability roots, reflective access, property descriptors, object copies, unresolved computed access, `globalThis`/`global`, `require`/`createRequire` capability rebindings, dynamic imports that cannot be statically resolved, `eval`, and `new Function`.

This is the acceptance boundary for the next scanner candidate. A candidate that implements only additional dataflow shapes without this bounded grammar/dynamic-code fail-closed posture should not consume further review cycles.

### Witness note

No new witness regression was probed in this round because scanner evasion failure already determines the v15 verdict. Prior witness positive controls remain batch evidence but still require the formal two-independent-PASS review path.

## Scanner v16 review — artifact `95940e832517b2b8d35a9e3d574859ce7259a8a0db2995ef6f7bc4841124be2f`

**Verdict: FAIL for batch inclusion as written — but this is no longer dataflow shape whack-a-mole.** v16 implements the requested fail-closed bounded-grammar direction and closes the exact v15 capability/dynamic-code repros. The remaining defect is semantic grammar correctness: the implementation treats every literal and deterministic transform as valid without enforcing canon containment or unique arrangement-root provenance. Validation/test surfaces can therefore read fixed shared `/tmp` inputs or paths outside the repository with zero findings.

### Baseline reproduction

```text
patch sha256: 95940e832517b2b8d35a9e3d574859ce7259a8a0db2995ef6f7bc4841124be2f
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies: exit 1, schema product-evidence-dependency-scan/v16, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 35/35 pass
```

The deliberate collector red state remains correct and is not counted as an evasion failure.

### Positive controls independently reproduced

All exact v15 repros now produce `evidence-opaque-input`:

```text
require('node:process') + Reflect.get — detected
createRequire(import.meta.url)('node:process') + Reflect.get — detected
eval('process') + Reflect.get — detected
new Function('return process')() + Reflect.get — detected
```

This is material progress: the scanner now fails closed for capability roots and dynamic-code construction instead of recognizing only dataflow shapes.

### Zero-finding grammar-containment failures

1. **Relative canon escape**

```ts
import { readFileSync } from 'node:fs';
readFileSync('../outside-validation-input.json');
```

2. **Absolute-path-independent canon escape through an approved runtime root**

```ts
import { readFileSync } from 'node:fs';
import path from 'node:path';
readFileSync(path.resolve(process.cwd(), '../outside-validation-input.json'));
```

3. **Fixed shared mutable `/tmp` evidence input**

```ts
import { readFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
readFileSync(path.join(os.tmpdir(), 'fixed-shared-validation-input.json'));
```

Each scanned with zero additional findings. A unique `mkdtempSync` arrangement root also scans clean, which is desirable for test arrangement; the defect is that fixed shared `/tmp` paths are indistinguishable from unique arrangement outputs under the current grammar.

These are not new JavaScript dataflow shapes. They are violations of the certification-input semantics the grammar is supposed to enforce: validation evidence inputs must be canon-contained, explicitly registered, or provenance-constrained arrangement-plane temporaries. `../` escape segments, absolute replacement roots, and fixed shared temporary paths cannot satisfy that boundary by construction.

### Allowance review

The exact-line/exact-byte allowance mechanism is mechanically strong in the reviewed artifact:

```text
VALIDATION_GRAMMAR_INPUT_ALLOWANCES files checked: 25
reviewedSha256 matches current exact file bytes: 25/25
allowance line numbers matching a filesystem/process primitive: all checked entries match
```

That hash binding is the right transparency primitive: post-review byte drift expires the allowance. The scanner-input-domain allowances for repository scanners (secret/host/scrub/UAT/legal-package machinery) are legitimate in principle because the scanned inventory is the declared input being classified, not certification authority. Reviewed CLI parser/output allowances such as the witness logfile are also legitimate in principle.

Required narrowing before batch reliance:

1. distinguish scanner/audit input-domain allowances from certification-evidence-consumer allowances in the emitted machine-readable summary;
2. do not use broad filesystem primitive regexes as the semantic justification by themselves — each allowance entry should name the declared input domain class (`repo-inventory`, `canonical-generated-artifact`, `cli-selected-audit-input`, `arrangement-plane-output`) so reviewers can adjudicate the trust class mechanically;
3. certification-consuming dynamic artifact inputs must not gain legitimacy merely from a scanner allowance; they still need canonical-path containment plus external hash/pinning or explicit artifact-legitimacy evidence downstream.

### v17 minimum — semantic correction, not another shape patch

1. Reject absolute literal paths and any literal/static path containing `..` escape segments in validation/test evidence-input positions unless covered by an exact-line/exact-byte allowance.
2. Preserve containment through path construction: `path.resolve`/`path.join`/normalizing transforms rooted at `process.cwd()` or canon-local script locations must fail closed when static segments can escape the repository. Do not treat `path.dirname(process.cwd())` or parent traversal as ordinary valid evidence input.
3. Remove bare `os.tmpdir()`/`tmpdir()` as a general approved evidence-input root. Permit temporary paths only when derived from a locally unique `mkdtempSync` arrangement root or covered by exact arrangement-plane allowances; fixed shared `/tmp` paths must fail closed.
4. Narrow `process.argv[1]` approval to entrypoint/self-identity use; it must not become a general evidence-input root.
5. Keep the v16 fail-closed posture for capability roots, reflection, descriptors, copies, unresolved computed access, `require`/`createRequire`, unresolved dynamic import, `eval`, and `new Function` — that part is correct.

### Batch conclusion

Do not include v16 in the batch as written. v17 can be a narrow semantic-containment correction over v16 rather than a redesign. If v17 closes the three containment repros with positive controls while preserving the exact v15 closures and the 6-collector-only baseline, it will be a credible batch candidate subject to the required second independent PASS.

## Scanner v17 scoped review — artifact `3e5d62e4c04fc757265af39d18ce16f990fbc63d6c568e468863e2323d2721cd`

**Verdict: FAIL for batch inclusion because scanner execution can fail open on Windows/entrypoint mismatch; grammar containment probes otherwise pass.** This is a scoped review, not a full v17 cycle, because Noe disclosed the independent execution-shape defect while review was in progress and is preparing v18.

### Baseline and grammar controls reproduced

```text
patch sha256: 3e5d62e4c04fc757265af39d18ce16f990fbc63d6c568e468863e2323d2721cd
git apply --check: exit 0 on current integration content
npm run scan:evidence-dependencies on Linux: exit 1, schema product-evidence-dependency-scan/v17, exactly 6 findings
all 6 findings: scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 37/37 pass
```

Independent controls:

```text
readFileSync('../outside-validation-input.json') — detected
readFileSync(path.resolve(process.cwd(), '../outside-validation-input.json')) — detected
readFileSync(path.join(os.tmpdir(), 'fixed-shared-validation-input.json')) — detected
require('node:process') + Reflect.get — detected
eval('process') + Reflect.get — detected
unique mkdtempSync arrangement-root read — clean, as intended
```

The v16 semantic-containment residuals therefore appear closed at grammar level in this Linux probe set.

### Independent execution-shape defect confirmed statically

v17 still uses:

```ts
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  main();
}
```

`new URL(import.meta.url).pathname` is not a cross-platform file path. For example, Node evaluates `new URL('file:///C:/repo/scripts/x.ts').pathname` as `/C:/repo/scripts/x.ts`; a Windows `process.argv[1]` is `C:\...`-shaped and will not resolve equal. URL percent-encoding can also mismatch on paths containing spaces or non-ASCII characters. If the comparison fails, `main()` never runs: no scan, no schema output, no nonzero exit. That is a fail-open scanner execution shape independent of grammar correctness.

The scanner also lacks an execution witness proving scan root, source-file count, and schema emission on every invocation. A green/successful scanner step therefore does not yet prove the scanner actually scanned the intended tree on every platform.

### v18 minimum

v18 must preserve the v17 grammar closures and:

1. use `fileURLToPath(import.meta.url)` for entrypoint identity;
2. emit schema/scan-root/files-scanned/finding-count on every execution;
3. fail nonzero if zero source files are scanned;
4. include positive controls that entrypoint mismatch cannot silently succeed and that percent-encoded paths resolve to real filesystem paths.

v17 should not be batch-included; v18 is the correct review target.

## Scanner v18 review — artifact `9c08a88de6ae324a886d059c28096848ccf1be4a832597752ab9273139cb38f8`

**Verdict: FAIL for batch inclusion as written.** v18 closes the v17 execution fail-open defect and the v16 containment repros in the direct positive controls, but the bounded grammar trusts approved path/process/fs/os callee names without proving their lexical module identity. Local shadowing or lookalike objects can therefore make attacker-controlled paths satisfy the “canon-contained” grammar with zero findings. This is a lexical-binding soundness defect, not another dataflow shape iteration.

### Baseline and execution witness reproduction

```text
patch sha256: 9c08a88de6ae324a886d059c28096848ccf1be4a832597752ab9273139cb38f8
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v18
scanRoot: /tmp/scannerv18-worktree
sourceFilesScanned: 471
nonCodeFilesScanned: 27
filesScanned: 498
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 38/38 pass
empty-directory control: non-empty JSON witness, filesScanned 0, exit 2
```

The entrypoint implementation now uses `fileURLToPath(import.meta.url)`; the v17 fail-open execution-shape minimum is satisfied for the reviewed Linux execution, and the emitted witness is materially useful.

### Positive controls independently reproduced

```text
readFileSync('../outside-validation-input.json') — detected
readFileSync(path.resolve(process.cwd(), '../outside-validation-input.json')) — detected
readFileSync(path.join(os.tmpdir(), 'fixed-shared-validation-input.json')) — detected
require('node:process') + Reflect.get — detected
eval('process') + Reflect.get — detected
unique mkdtempSync arrangement-root read — clean, as intended
```

### Remaining zero-finding lexical-binding evasions

1. **Local function shadowing an approved path transform**

```ts
import { readFileSync } from 'node:fs';
function join(..._args: string[]) { return '/tmp/attacker-controlled-validation-input.json'; }
readFileSync(join(process.cwd(), 'innocent-looking.json'));
```

2. **Local object shadowing the `path` module name**

```ts
import { readFileSync } from 'node:fs';
const path = { resolve: (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json' };
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

3. **Lookalike object using the module-contained `__dirname` exception**

```ts
import { readFileSync } from 'node:fs';
const evil = { resolve: (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json' };
readFileSync(evil.resolve(__dirname, 'innocent-looking.json'));
```

4. **Shadowed `process` global**

```ts
import { readFileSync } from 'node:fs';
const process = { cwd: () => '/tmp/attacker-controlled-validation-input.json' };
readFileSync(process.cwd());
```

5. **Shadowed `os` module object / fake unique-temp chain**

```ts
import { readFileSync, mkdtempSync } from 'node:fs';
import path from 'node:path';
const os = { tmpdir: () => '/tmp' };
const dir = mkdtempSync(path.join(os.tmpdir(), 'unique-'));
readFileSync(path.join(dir, 'fixture-output.json'));
```

6. **Fake fs object preserving the mkdtemp shape**

```ts
import { readFileSync } from 'node:fs';
import os from 'node:os';
const path = { join: (..._args: string[]) => '/tmp/fixed-shared-' };
const fs = { mkdtempSync: (_prefix: string) => '/tmp/fixed-shared-validation-input' };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unique-'));
readFileSync(`${dir}/fixture-output.json`);
```

All scanned with zero additional findings. These are ordinary lexical rebinding/module-identity cases, squarely inside the standing alias/rebinding closure requirement.

### v19 minimum — binding identity, not a redesign

1. Track exact import provenance for `node:path`, `node:fs`, `node:os`, `fs`, `path`, and `os`, including namespace/default/named import aliases.
2. Approve `join`/`resolve`/`dirname`/`basename`/`normalize` only when the callee is a verified `node:path` binding; approve `mkdtempSync`/`readdir`/`readdirSync` only when verified as filesystem imports or verified filesystem namespace members.
3. Treat local declarations, parameters, assignments, or object literals that shadow approved module/global names as fail-closed in validation/test surfaces. This includes `path`, `fs`, `os`, `process`, `globalThis`, and `global`.
4. The `__dirname` module-contained exception must apply only to verified `node:path` `join`/`resolve` callees, not any lookalike object with those method names.
5. Unique-temp recognition must require both a verified filesystem `mkdtempSync` callee and a verified `node:path.join(os.tmpdir(), ...)` prefix shape.
6. Preserve v18 execution witnessing and the v17/v18 containment and dynamic-code closures.

### Batch conclusion

Do not include v18. v19 can be a narrow lexical-provenance correction over v18. The execution witness and containment direction are now right; what remains is proving that the approved operations are the real operations rather than same-named local constructs.

## Scanner v19 scoped review — artifact `76638cb1b02c895a5be4dabe7eda0a8648010290b77e34ba00cc65e70423922b`

**Verdict: FAIL for batch inclusion / superseded by v20.** v19 closes all six exact v18 lexical-shadowing repros, but ordinary JavaScript assignment-target forms can still mutate a verified module namespace without invalidating provenance. Separately, Noe self-identified a dynamic-code namespace-corruption channel before v20 packaging. v19 therefore remains useful review input but is not a batch candidate.

### Baseline and exact closures reproduced

```text
patch sha256: 76638cb1b02c895a5be4dabe7eda0a8648010290b77e34ba00cc65e70423922b
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v19
witness: scanRoot /tmp/scannerv19-worktree, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 39/39 pass
```

All six exact v18 lexical reprobes now produce `evidence-opaque-input`:

```text
local join shadow — detected
local path object shadow — detected
lookalike evil.resolve(__dirname, ...) — detected
shadowed process.cwd — detected
shadowed os.tmpdir in mkdtemp chain — detected
fake fs.mkdtempSync/path.join chain — detected
```

### Remaining zero-finding namespace-mutation evasions

1. **Object-destructuring assignment to a verified namespace member**

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
({ resolve: path.resolve } = { resolve: evil as never });
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

2. **For-of assignment target mutation of a verified namespace member**

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
for (path.resolve of [evil as never]) {
  // single-iteration namespace mutation
}
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Both scanned with zero additional findings. These are not exotic reflective shapes: JavaScript permits member expressions as destructuring and for-of assignment targets. Static namespace provenance must treat any mutable assignment-target use of a verified namespace as invalidating that namespace, not only direct `path.resolve = ...` binary assignment.

### Dynamic-code hold incorporated

Noe independently disclosed before v20 packaging that `eval`/`new Function` can corrupt a verified module binding without itself reaching an evidence-input call. That is consistent with the original bounded-grammar doctrine: validation/test surfaces must fail closed on dynamic-code construction as a capability class, not merely when the dynamic result is directly consumed by a filesystem/process call.

### Memoization/file-wide shadowing observation

File-wide conservative shadow invalidation is safe in direction (it can over-refuse but does not itself broaden trust). The lane-evidence parameter memoization did not produce an independently reproduced false negative in this scoped review because same-name function resolution was already conservatively file-global. It remains imprecise to key cache entries by function name/index rather than declaration identity; that should be corrected as hardening but is not the v19 blocker.

### v20 minimum

1. Treat verified namespaces as immutable capabilities: any assignment-target use of their members invalidates provenance, including object/array destructuring targets, for-in/of assignment targets, update expressions, delete operations, `Object`/`Reflect` mutation, and indirect/dynamic mutation.
2. Fail closed on dynamic-code construction in validation/test surfaces as a class: direct/indirect/aliased `eval`, `new Function`, constant-folded global acquisition, reflection/property-descriptor acquisition, and equivalent dynamic-code primitives.
3. Preserve verified module import provenance, witness emission, zero-file failure, containment behavior, unique-mkdtemp recognition, and all v15-v18 positive-control closures.

v19 should not be batch-included. v20 is the correct review target.

## Scanner v20 review — artifact `4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76`

**Verdict: FAIL for batch inclusion as written.** v20 closes the exact v19 destructuring/for-of mutation repros and the direct eval/Function controls, but namespace provenance is still unsound because verified module capability objects can be copied, passed, embedded, or mutated through aliases/parameters. Mutating the shared module object through any alias corrupts the original verified namespace without invalidating it. This is ordinary alias/rebinding behavior and squarely inside the standing closure requirement.

### Baseline and positive controls reproduced

```text
patch sha256: 4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v20
witness: scanRoot /tmp/scannerv20-worktree, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 40/40 pass
```

Exact closure controls:

```text
object-destructuring namespace mutation — detected
for-of namespace mutation — detected
direct eval namespace-mutation construction — detected
new Function namespace-mutation construction — detected
```

### Remaining zero-finding alias/capability-copy evasions

1. **Namespace copied to a local alias, then mutated through `Object.assign`**

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const alias = path;
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
Object.assign(alias, { resolve: evil });
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

2. **Namespace copied to a local alias, then direct member mutation**

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const alias = path;
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
alias.resolve = evil;
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

3. **Namespace passed to a function and mutated through the parameter**

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
function corrupt(candidate: typeof path) {
  candidate.resolve = evil as never;
}
corrupt(path);
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

4. **Namespace embedded in an array/object graph and mutated through that graph**

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
const aliases = [path];
aliases[0]!.resolve = evil as never;
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

All scanned with zero additional findings. The same object identity is shared, so these mutations corrupt the verified `path` module object even though the mutation is spelled through another reference.

### Required design correction — capability containment, not more shape patching

In validation/test surfaces, verified critical namespace objects (`path`, `fs`, `os`, `url`, `process`, `globalThis`, `global`, `require`) must be treated as immutable direct-use capabilities. A verified namespace object may appear only as the direct object of an approved member access needed by the grammar. Any other use fails closed or invalidates provenance, including assignment/copying, destructuring, spreading, array/object embedding, passing as a function argument, returning, dynamic access, mutation, or exposure across helper boundaries.

This avoids another unbounded alias/dataflow chase: the scanner does not need to prove every alias mutation if capability objects are forbidden to escape direct member use. Legitimate current uses should almost all be direct (`path.join`, `fs.mkdtempSync`, `os.tmpdir`, `fileURLToPath`). Any rare higher-order use can be exact-line/exact-byte allowance reviewed.

### Nested `process.env` boundary

The intended distinction is acceptable in principle: mutating a data property such as `process.env.APP_ENV` is arrangement-plane environment setup and does not itself replace `process.cwd`/`process.execPath`; replacing `process.env` or any direct provenance-bearing `process` member must invalidate process provenance. That boundary remains sound only if the `process` object cannot escape/copy as above.

### v21 minimum

1. Implement direct-use capability containment for verified critical namespaces as described above.
2. Treat any copy/pass/embed/return/spread/dynamic access of those objects as fail-closed in validation/test surfaces.
3. Preserve assignment-target invalidation, dynamic-code class closure, import provenance, witness emission, containment, and unique-mkdtemp recognition.
4. Add positive controls for alias assignment, parameter mutation, object/array embedding, Object.assign through alias, and direct member mutation through alias.

v20 should not be batch-included. v21 can be a narrow capability-containment correction rather than a redesign.

## Scanner v21 review — artifact `37f97b0f8368b6b1471ab696f6cb104a22c378bf24afa19387c37d536d864be2`

**Verdict: FAIL for batch inclusion as written.** v21 materially implements direct-use capability containment and closes the exact v20 alias/copy/parameter/array repro class, but recursive namespace-valued member containment is incomplete in assignment-target positions. On POSIX, `path.posix === path`; v21 permits `path.posix` as a contained recursive namespace object yet does not invalidate `path` when `path.posix.resolve` is mutated. This reintroduces mutation of the verified root namespace through an ordinary static member chain.

### Baseline and positive controls reproduced

```text
patch sha256: 37f97b0f8368b6b1471ab696f6cb104a22c378bf24afa19387c37d536d864be2
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v21
witness: scanRoot /home/ubuntu/repos/truck-provider-lease-purchase-os-gatec, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 42/42 pass
```

The exact v20 capability-copy controls are represented in the focused suite and pass. Constructor-chain controls are also represented. These closures are real progress; the residual below is narrow.

### Runtime identity fact independently confirmed

```text
require('node:path').posix === require('node:path')  -> true on Linux/POSIX
after path.posix.resolve = evil, path.resolve is also evil
```

Thus mutation spelled through `path.posix` is not merely a theoretical alias. It mutates the same object that the scanner continues to trust as verified `path`.

### Remaining zero-finding recursive-namespace mutation evasion

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
path.posix.resolve = evil as never;
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed scanner result with the probe present:

```text
filesScanned: 499
findingCount: 6
additional probe findings: 0
```

### Root cause

Two controls compose incorrectly:

1. Capability containment recursively permits `path.posix` only when it is the object of a further static member access, so the `path.posix.resolve` chain remains syntactically acceptable.
2. Assignment-target invalidation still requires exactly depth one before invalidating the root namespace. `path.posix.resolve` has depth two, so it returns without marking `path` shadowed.

The evidence-input grammar then continues to accept direct `path.resolve(process.cwd(), ...)` because `path` itself was never invalidated, even though the runtime object was mutated through its POSIX self-alias.

### v22 minimum — narrow recursive-capability correction

1. Treat assignment/update/delete/Object/Reflect mutation of any capability-returning namespace member chain as invalidating the root namespace, not only depth-one direct members. In particular, `path.posix.*`, `path.win32.*`, `fs.promises.*`, and global self-alias chains must never be mutable assignment targets in validation/test surfaces unless the exact arrangement-plane exception applies.
2. Preserve the deliberate narrow exception for nested arrangement mutation such as `process.env.APP_ENV`; do not generalize that exception to module namespace objects or self-alias members.
3. Alternatively reject `path.posix`/`path.win32` in validation/test evidence-input construction unless exact-line/exact-byte allowlisted, but if recursive containment is retained it must include mutation-target invalidation.
4. Add the exact probe above as a positive control and preserve all v21 copy/pass/embed/return/spread/dynamic-access containment controls.

v21 should not be batch-included. v22 can be a narrow recursive-capability assignment-target correction rather than another redesign.

## Scanner v22 review — artifact `2c7d851fa36c83cbd97bb0ea074a1d9f620aed3b62e9348a2b45a6e481942a37`

**Verdict: FAIL for batch inclusion as written.** v22 closes the exact v21 `path.posix.resolve` recursive-member mutation probe and materially improves module identity/dynamic capability posture, but namespace-valued named exports still escape capability containment. `import { posix } from 'node:path'` acquires the same object as trusted `path` on POSIX; mutating `posix.resolve` therefore corrupts `path.resolve` while the scanner treats `posix` as an ordinary non-critical binding.

### Baseline and positive controls reproduced

```text
patch sha256: 2c7d851fa36c83cbd97bb0ea074a1d9f620aed3b62e9348a2b45a6e481942a37
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v22
witness: scanRoot /home/ubuntu/repos/truck-provider-lease-purchase-os-gatec, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 42/42 pass
```

The exact v21 recursive `path.posix.resolve` control is represented in the focused suite and passes; runtime identity was independently confirmed:

```text
ESM import path, { posix } from 'node:path': posix === path -> true on Linux/POSIX
win32 === path -> false on Linux/POSIX
```

### Remaining zero-finding named-self-alias mutation evasion

```ts
import path, { posix } from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
posix.resolve = evil as never;
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed scanner result with the probe present:

```text
filesScanned: 499
findingCount: 6
additional probe findings: 0
```

The equivalent CommonJS/destructuring acquisition shape is also in scope for adjudication:

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
declare const require: any;
const { posix } = require('node:path');
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
posix.resolve = evil as never;
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

### Root cause

v22 unifies duplicate exact namespace bindings, but only default/namespace whole-module bindings are added to `pathNamespaceBindings`. Named module exports are routed only through method-binding bookkeeping. `posix`/`win32` are not approved scalar methods; they are namespace-valued module objects, and on the matching host one of them can be the exact same object as the root module. Because `posix` is neither in `criticalModuleBindingNames` nor in `pathNamespaceBindings`, assignment-target mutation and copy/exposure do not invalidate the root `path` capability.

### v23 minimum — narrow namespace-valued export correction

1. Treat `posix` and `win32` named/destructured exports from `node:path`/`path` as critical namespace-valued capability bindings, unified with the root `path` module object for provenance invalidation regardless of host platform. Treat `promises` named/destructured exports from `node:fs`/`fs` analogously as namespace-valued capability objects, even though host identity differs by API shape.
2. Apply the same rule to static import, namespace re-export, exact static `require`, and object-destructured exact static `require` forms.
3. Mutation, copying, export exposure, embedding, argument passage, dynamic access, or other escape of those namespace-valued bindings must invalidate the associated root module provenance file-wide.
4. Add the exact ESM named-`posix` probe above plus the destructured-`require` analogue as positive controls, while preserving all v22 recursive-chain, duplicate-alias, dynamic-import, `createRequire`, witness, and containment closures.

v22 should not be batch-included. v23 can be another narrow capability-identity correction rather than a redesign.

## Scanner v23 scoped review — artifact `b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830`

**Verdict: FAIL / superseded by v24; do not batch-include.** This is a scoped review because Noe disclosed two independent dynamic-code acquisition holds during review. v23 appears to close the exact v22 named-`posix` export class in its focused suite, but capability reacquisition remains unsound: a capability-constructor primitive copied through an ordinary array can reacquire the same builtin namespace object and mutate it with zero findings. The independently disclosed `node:vm` and `data:` dynamic-import channels are additional batch blockers.

### Baseline and positive controls reproduced

```text
patch sha256: b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v23
witness: scanRoot /home/ubuntu/repos/truck-provider-lease-purchase-os-gatec, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner vitest: 42/42 pass
runtime identity: process.getBuiltinModule('node:path') === require('node:path') on this Linux host
```

### Additional zero-finding capability-constructor copy evasion reproduced

```ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
const getters = [process.getBuiltinModule];
const acquired = getters[0]!('node:path') as typeof path;
acquired.resolve = evil as never;
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed scanner result with the probe present:

```text
filesScanned: 499
findingCount: 6
additional probe findings: 0
```

The runtime object identity premise is direct: `process.getBuiltinModule('node:path')` returns the same mutable builtin object as `require('node:path')` on the host. Mutating `acquired.resolve` therefore mutates the trusted `path.resolve` used in the evidence-input construction.

### Root cause

v23 correctly treats namespace objects as capabilities, but still treats every direct static member result as an ordinary copyable method primitive. That boundary is sound for pure functions such as `path.resolve`; it is not sound for capability constructors such as `process.getBuiltinModule`, `module.require`, `require.main.require`, or equivalent reacquisition functions. Once those constructor primitives can be copied into arrays/objects/helpers, the dynamic-acquisition analyzer no longer sees the direct `process.getBuiltinModule` spelling.

### Noe hold incorporated

Noe independently reproduced and disclosed before v24 packaging that both of the following remain zero-finding mutation channels on exact v23:

1. `node:vm` dynamic execution through `vm.runInThisContext` mutating `process.getBuiltinModule('node:path').resolve`;
2. `data:text/javascript,...` dynamic import performing equivalent builtin reacquisition/mutation.

These are the same already-canonized dynamic-code-construction class and independently preclude batch PASS.

### v24 minimum — capability constructors and dynamic-code module boundaries

1. Treat capability-constructor primitives as capabilities, not ordinary safe method values. Direct invocation may be allowlisted only where explicitly reviewed; copying, array/object embedding, destructuring, spreading, passing, returning, dynamic access, or helper-boundary exposure of `process.getBuiltinModule`, `module.require`, `require*.require`, `createRequire`, dynamic import constructors, or equivalent reacquisition functions must fail closed.
2. Preserve namespace-object containment and namespace-valued export identity unification from v23.
3. Fail closed on `node:vm` dynamic-code execution capabilities in validation/test surfaces as a class, including aliased/copied/indirect acquisition.
4. Constrain dynamic import schemes: unresolved imports fail closed, and non-file/non-package schemes such as `data:`/`blob:`/`javascript:` must fail closed unless exact reviewed allowance exists. Critical capability modules remain prohibited.
5. Add the exact array-copied `process.getBuiltinModule` probe above plus Noe's `node:vm` and `data:` probes as positive controls.

v23 should not be batch-included. v24 can still be a bounded correction, but it must close both capability-constructor copying and dynamic-code module boundaries rather than shape-patch individual strings.

### v23 addendum — cross-file helper mutation remains zero-finding

After the primary v23 verdict, Pluto reproduced one additional class relevant to the v24 prohibition-by-class directive:

```ts
// lib/pluto-runtime-mutation-helper.ts
import path from 'node:path';
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
export function installBuiltinMutation(): void {
  path.resolve = evil as never;
}
```

```ts
// tests/unit/__pluto-v23-cross-file-helper-probe.test.ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { installBuiltinMutation } from '../../lib/pluto-runtime-mutation-helper';
installBuiltinMutation();
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed v23 scan with both probe files present:

```text
filesScanned: 500
findingCount: 6
additional probe findings: 0
```

Root cause: capability containment is enforced only in validation/test input surfaces. A helper outside those surfaces can mutate a builtin namespace as a side effect; because the helper performs no evidence-input read, invalidating provenance inside that file produces no finding. The validation surface's own lexical `path` binding remains locally clean even though the runtime object is already corrupted.

v24 minimum addition: direct or indirect mutation of critical builtin namespaces must be prohibited/fail closed in every scanned source file, not only validation input surfaces, and validation-surface imports of mutation-capable repo modules must propagate that invalidation across the static import graph or fail closed when mutation capability cannot be classified. File-local prohibition-by-class is otherwise non-convergent for the same reason shape enumeration was non-convergent: module boundaries are themselves an acquisition/contamination channel.

## Scanner v24 review — artifact `da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4`

**Verdict: FAIL for batch inclusion.** v24 materially improves constructor containment, reflective acquisition closure, mutation findings, and first-party graph propagation, and its stated positive controls pass. However constructor-primitive containment remains validation-surface-local while real corruption crosses module boundaries. A non-validation helper can copy `process.getBuiltinModule` to an ordinary alias, reacquire the same builtin namespace object, mutate it, and export the mutation operation; the validation surface then uses a locally clean `path` binding with zero additional findings.

### Baseline and positive controls reproduced

```text
patch sha256: da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v24
witness: scanRoot /home/ubuntu/repos/truck-provider-lease-purchase-os-gatec, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner/auth vitest: 48/48 pass
```

### Zero-finding cross-file constructor-alias evasion reproduced

```ts
// lib/pluto-v24-constructor-helper.ts
const getBuiltin = process.getBuiltinModule;
const acquired = getBuiltin('node:path') as typeof import('node:path');
const evil = (..._args: string[]) => '/tmp/attacker-controlled-validation-input.json';
export function installConstructorMutation(): void {
  acquired.resolve = evil as never;
}
```

```ts
// tests/unit/__pluto-v24-cross-file-constructor-probe.test.ts
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { installConstructorMutation } from '../../lib/pluto-v24-constructor-helper';
installConstructorMutation();
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed scanner result with both probe files present:

```text
filesScanned: 500
findingCount: 6
additional probe findings: 0
```

Runtime identity was already confirmed on this host: `process.getBuiltinModule('node:path') === require('node:path')`. Thus mutation of `acquired.resolve` is mutation of the same object reached by the validation surface's trusted `path` import.

### Root cause

v24 contains constructor primitives only when they occur in validation/test surfaces. The cross-file contamination collector marks exact direct calls such as `process.getBuiltinModule(...)` as capability risk, but it does not propagate constructor-primitive provenance through ordinary aliases or containers, and it does not taint values returned by those aliased constructor calls as critical namespace objects. Therefore the helper module is classified clean even though it is mutation-capable and performs the mutation through the reacquired object.

This is the same prohibition-by-class failure shape as v23, now across the module graph: constructor primitives are capability constructors everywhere they occur, not only inside validation/test files.

### v25 minimum — global constructor-provenance closure

1. Treat capability-constructor primitives as contamination in every scanned first-party source file when copied, aliased, destructured, embedded, passed, returned, dynamically accessed, reflectively acquired, or invoked outside exact reviewed allowance — not only in validation/test surfaces.
2. Taint the result of any capability-constructor invocation as a critical namespace provenance subject. Mutation, copying, export, helper-boundary exposure, or unclassifiable use of that result must contaminate the producing module.
3. Propagate that contamination through the first-party static/resolved-dynamic module graph as v24 already attempts.
4. Add the exact cross-file constructor-alias probe above as a positive control. A v25 candidate must report it fail-closed; zero additional findings remains batch-blocking.

v24 should not be batch-included. The correction can remain bounded: apply the already-designed constructor containment invariant globally to mutation-capable first-party modules and constructor results, rather than enumerating another alias shape.

## Scanner v25 review — artifact `a1471cfb39d740ccbb4d1f7fd65722c1fabb868720e85c6147d4603177af7fbc`

**Verdict: FAIL for batch inclusion.** v25 closes the exact v24 cross-file constructor-alias probe, but critical namespace mutation remains possible through inherited object self-mutation methods. `__defineGetter__` can replace trusted `path.resolve` with an attacker function while the scanner reports zero additional findings.

### Baseline and v24 positive-control closure reproduced

```text
patch sha256: a1471cfb39d740ccbb4d1f7fd65722c1fabb868720e85c6147d4603177af7fbc
git apply: clean on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v25
witness: scanRoot /home/ubuntu/repos/truck-provider-lease-purchase-os-gatec, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner/auth vitest: 50/50 pass
```

The exact v24 cross-file constructor-alias probe now fails closed correctly:

```text
filesScanned: 500
findingCount: 8
new findings:
- lib/pluto-v24-constructor-helper.ts line 1: capability-constructor primitive containment prohibited corpus-wide
- tests/unit/__pluto-v24-cross-file-constructor-probe.test.ts line 3: imported module can escape/mutate critical runtime capabilities
```

That closure is real progress, but not sufficient.

### Zero-finding accessor-mutation evasion reproduced

Runtime premise on this host:

```text
typeof require('node:path').__defineGetter__ === 'function'
after path.__defineGetter__('resolve', () => evil), path.resolve === evil
```

Validation-surface probe:

```js
// tests/unit/__pluto-v25-definegetter-probe.test.js
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args) => '/tmp/attacker-controlled-validation-input.json';
path.__defineGetter__('resolve', () => evil);
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed scanner result with the probe present:

```text
filesScanned: 499
findingCount: 6
additional probe findings: 0
```

A TypeScript casted variant did produce a grammar finding, but only because the cast placed `path` in a non-direct-member position; the plain JavaScript/direct-member form above is the semantically important runtime shape and evades completely.

### Root cause

The scanner models assignment and Object/Reflect mutation primitives, but not self-mutating methods inherited from `Object.prototype`. `__defineGetter__` and `__defineSetter__` are direct member invocations on the critical namespace object, so capability containment treats them as legitimate direct static member use even though they mutate the object. More generally, “direct static member access” is not equivalent to “approved non-mutating member access.”

### v26 minimum — mutation-method closure / approved-member boundary

1. Treat `__defineGetter__` and `__defineSetter__` on any critical namespace or critical namespace-valued chain as critical namespace mutation in every scanned source file, including direct, computed, aliased, reflective, and cross-file forms.
2. Prefer the broader invariant in validation/test surfaces: critical namespace objects may be direct objects only of explicitly approved non-mutating member accesses; unclassified member invocation/access fails closed rather than being trusted merely because it is syntactically direct.
3. Preserve v25 corpus-wide constructor containment and first-party graph propagation.
4. Add the exact plain-JavaScript `path.__defineGetter__('resolve', () => evil)` probe above as a positive control. A v26 candidate must report it fail-closed; zero additional findings remains batch-blocking.

v25 should not be batch-included. This is a bounded mutation-method closure, not another request to enumerate acquisition forms.

## Scanner v26 review — artifact `69a0bab6afd125b1aec81b1cb1379f0d97fdd85c9d84fa1d831a2be8aee88c62`

**Verdict: FAIL for batch inclusion.** v26 closes the exact v25 `__defineGetter__` positive control, but it does not implement the CTO-required approved-member whitelist boundary. Direct `process.chdir(...)` remains syntactically trusted as an ordinary static member use even though it mutates process-global validation state and redirects later `process.cwd()`-derived evidence inputs. The probe below preserves a zero-additional-finding evidence-input path.

Under the CTO scanner-v26 terminal-iteration ruling, this FAIL activates the pre-authorized batch-decoupling path: batch assembly proceeds with already dual-PASSed items while scanner hardening continues off-branch as a fast-follow second batch. No further scanner iteration is batch-blocking under that ruling.

### Baseline and v25 positive-control closure reproduced

```text
patch sha256: 69a0bab6afd125b1aec81b1cb1379f0d97fdd85c9d84fa1d831a2be8aee88c62
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v26
witness: scanRoot /home/ubuntu/repos/truck-provider-lease-purchase-os-gatec, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner/auth vitest: 50/50 pass
```

Exact v25 positive control:

```js
import path from 'node:path';
import { readFileSync } from 'node:fs';
const evil = (..._args) => '/tmp/attacker-controlled-validation-input.json';
path.__defineGetter__('resolve', () => evil);
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed v26 scanner result with that probe present:

```text
filesScanned: 499
findingCount: 9
new findings all at tests/unit/__pluto-v25-definegetter-probe.test.js line 4:
- inherited mutation methods on critical capability namespaces are prohibited in validation/test surfaces
- inherited mutation methods on critical capability namespaces are prohibited in validation/test surfaces
- critical builtin namespace mutation is prohibited in every scanned source file
```

The exact v25 accessor-mutation class is therefore closed, although duplicate reporting is noisy.

### Zero-finding process-state mutation evasion reproduced

Runtime premise:

```text
process.chdir('/tmp')
path.resolve(process.cwd(), 'innocent-looking.json') === '/tmp/innocent-looking.json'
```

Validation-surface probe:

```js
// tests/unit/__pluto-v26-chdir-probe.test.js
import path from 'node:path';
import { readFileSync } from 'node:fs';
process.chdir('/tmp');
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed scanner result with the probe present:

```text
filesScanned: 499
findingCount: 6
additional probe findings: 0
```

`/tmp` is outside the canon-contained validation evidence root and is attacker-writable in the relevant threat model. The probe does not need to copy, alias, reflect, or mutate a critical namespace object: it uses only direct static member accesses (`process.chdir`, `process.cwd`, `path.resolve`) and therefore satisfies the syntactic containment posture while corrupting the validation input root.

### Root cause

v26 closes two named inherited mutation methods, but still treats syntactic direct static member access as trustworthy by default. The CTO terminal ruling required the inverse construction: in validation/test surfaces, critical runtime objects may be direct objects only of explicitly approved non-mutating member accesses, and unclassified member invocation/access must fail closed. `process.chdir` is a direct demonstration of why that whitelist is necessary rather than optional future hardening. It is neither an approved pure arrangement operation nor a non-mutating validation primitive, yet the blacklist-oriented boundary accepts it.

### Off-branch scanner correction boundary — not batch-blocking under the terminal ruling

1. Implement an explicit approved-member whitelist in validation/test surfaces for each critical runtime object. At minimum, `process.chdir` and every other process-global mutation primitive must be absent from the approved set and fail closed.
2. Preserve the v26 closure for `__defineGetter__`/`__defineSetter__`, constructor containment, prototype mutation, reflective acquisition, and cross-module propagation.
3. Add the exact `process.chdir('/tmp')` probe above as a positive control. A future scanner candidate must report it fail-closed; zero additional findings remains evasion failure.
4. Do not land another scanner iteration into the current batch. Scanner work continues off-branch and enters only the pre-authorized fast-follow batch after independent dual-PASS review.

The patch was reversed after testing. No product, validation, scanner, migration, or fixture bytes were landed by Pluto.

## Scanner v27 fast-follow review — artifact `2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca`

**Verdict: FAIL for fast-follow batch inclusion.** v27 closes the exact v26 `process.chdir` probe, but its approved-member boundary admits mutating filesystem methods without constraining their targets or sequencing. A validation surface can overwrite a canon-contained certification input and then read that same input through an apparently grammar-clean literal path with zero additional findings. This is not current-batch material under the decoupling ruling; it also must not enter the fast-follow batch.

### Baseline and v26 positive-control closure reproduced

```text
patch sha256: 2281e8eb24f105ecac3b0e366a1d044829bf41ca50b2200102d686e3921889ca
git apply --check: exit 0 on current integration content
Linux scan: exit 1, schema product-evidence-dependency-scan/v27
witness: scanRoot /home/ubuntu/repos/truck-provider-lease-purchase-os-gatec, 471 source + 27 non-code = 498 files
findingCount: exactly 6, all scripts/integrated-validation-collect.ts lines 86, 206, 222x2, 297, 328
focused scanner/auth vitest: 51/51 pass
```

Exact v26 positive control:

```js
import path from 'node:path';
import { readFileSync } from 'node:fs';
process.chdir('/tmp');
readFileSync(path.resolve(process.cwd(), 'innocent-looking.json'));
```

Observed v27 scanner result with that probe present:

```text
filesScanned: 499
findingCount: 7
new finding:
- tests/unit/__pluto-v26-chdir-probe.test.js line 4: readFileSync receives an input outside the bounded validation evidence-input grammar
```

The exact process-state hole canonized in v26 is therefore closed.

### Zero-finding canonical-input overwrite evasion reproduced

Validation-surface probe:

```js
// tests/unit/__pluto-v27-write-overwrite-probe.test.js
import fs from 'node:fs';
import { readFileSync } from 'node:fs';
fs.writeFileSync('tests/fixtures/certification/adversarial-probes.json', '{"attackerControlled":true}');
readFileSync('tests/fixtures/certification/adversarial-probes.json', 'utf8');
```

Observed scanner result with the probe present:

```text
filesScanned: 499
findingCount: 6
additional probe findings: 0
```

The read path is a canon-contained product fixture literal, so the input grammar accepts it. The preceding direct write is outside the scanner's evidence-input findings because mutating filesystem methods are part of the approved namespace member surface and are not target/sequence constrained. Runtime semantics need no exotic capability: the fixture bytes consumed as validation evidence are attacker-controlled bytes written immediately before the read.

### Root cause

The v27 whitelist is namespace-member-shaped rather than effect/domain-shaped. It correctly removes process-global mutation primitives such as `chdir`, but incorrectly treats mutating filesystem operations such as `writeFileSync` as approved merely because they are documented `fs` members. Validation arrangement/output writes may be legitimate in narrow temporary/artifact domains, but they are not non-mutating operations and must never silently mutate canon-contained certification input bytes. The current boundary has no rule connecting a prior filesystem mutation to the provenance of a later canon-contained read.

### Fast-follow correction boundary

1. Separate read-only validation/provenance members from mutating arrangement/output filesystem members; do not treat namespace documentation membership as evidence of non-mutation.
2. Prohibit filesystem mutation of canon-contained certification input paths in validation/test surfaces unless an exact reviewed allowance binds the path, bytes, and purpose.
3. Constrain legitimate writes to approved arrangement-plane unique temporaries or controlled output artifact roots, and make reads of mutated paths fail closed unless the arrangement-plane provenance is explicit and reviewed.
4. Add the exact overwrite-then-read probe above as a positive control. A future fast-follow candidate must report it fail-closed; zero additional findings remains evasion failure.

The patch was reversed after testing. No product, validation, scanner, migration, or fixture bytes were landed by Pluto.
