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
