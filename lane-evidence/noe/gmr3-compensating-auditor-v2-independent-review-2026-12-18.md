# NOE — GM-R3 compensating auditor v2 independent review (2026-12-18)

Reviewer independence: Pluto authored auditor v2; Noe authored no bytes in it. Claim published before execution in `lane-evidence/noe/heartbeats.md`. This reviews preparation machinery only; it is not the final exact-tree audit and does not certify or reject any batch candidate bytes.

Timestamp erratum: this artifact was written late 2026-12-17 UTC; the `2026-12-18` date in the filename/heading was a manual rollover mistake. Git commit time is authoritative.

## Verdict: FAIL — v2 closes Noe's v1 probes but still has constructible zero-finding bypasses

Reviewed auditor: `lane-evidence/pluto/gmr3-arrangement-helper-compensating-audit-v2.mjs`
Verified sha256: `8111fd7fbea8ed16b3078c34905d297e11834e8ceb60e4d217e50f9a7d01109a`

Pluto's published artifact hashes independently matched:

```text
dry-run sha256:          21a69fbe5b7c3e14e1da00e52f7b643c084c47be401ba8f9b0384577ddb4e87e
positive-control sha256: 2d41c27c008890bd2fc2182f76013266752e9f8c02b10dc620d3a3720554fdf2
```

## Independent reproduction

Scratch root: `/tmp/batchpreflight3` — 13-patch composition plus validator v3, using registered file `tests/unit/admin-optimistic-concurrency.test.ts` as temporary probe host. The file was restored after every run.

| run | result | interpretation |
|---|---:|---|
| baseline exact scratch | exit 0 / 0 findings | baseline green reproduced |
| repeat of Noe v1 globalThis/alias/dynamic-object-proto probes | exit 1 / 5 findings | v2 does close the v1 evasions |
| new residual probe: numeric type-confusion read + dynamic import of another registered helper file | **exit 0 / 0 findings** | **remaining fail-closed bypasses** |

Machine outputs copied immutably beside this review:

```text
lane-evidence/noe/gmr3-auditor-v2-review/baseline.json
sha256 955f8b20bb932153d87c9df0703f847844711136233240a783b5df71cdebd09f

lane-evidence/noe/gmr3-auditor-v2-review/repeat-evasion-closed.json
sha256 d59e9fb02e4cb59d988518a3d584ef05ea66c366dd639a39c57a0c026c262d81

lane-evidence/noe/gmr3-auditor-v2-review/residual-evasion.json
sha256 5c51bb457266cb4330bb6b649dc5f1ceff34b96350b771ebe9ea4d43a53c4c5f
```

The residual probe constructs are typecheck-clean under the repo configuration (`npx tsc --noEmit` exit 0 when placed in a scratch TypeScript file).

## Findings

### GM-B1 — numeric-typed allowance is type-confusion exploitable, not runtime proof

v2 permits element reads when TypeScript reports the key type as numeric because numeric keys cannot spell capability names. That reasoning is valid only if the runtime value truly is numeric. TypeScript type assertions/unsoundness can lie while remaining typecheck-clean:

```ts
const confusedIndex = '__proto__' as unknown as number;
const target: Record<string, unknown> = { harmless: true };
void target[confusedIndex];
```

At runtime this reads `target['__proto__']`, acquiring the prototype object. The auditor classifies it as a numeric read and emits zero findings. This undermines the constructor/prototype acquisition boundary. A type annotation or checker result is not a runtime containment proof in adversarially constructed arrangement-helper code.

Repair direction: the numeric exception must either be restricted to syntactically/runtime-proven numeric construction or accompanied by class-wide prohibition/detection of type-confusion channels in computed keys. If full runtime proof is not feasible for loop indices, the residual must be explicit and CTO-adjudicated rather than represented as zero constructible bypass.

### GM-B2 — registered-helper cross-file dynamic imports are not checked

The procedure claims a helper export/cross-file boundary: any import of one registered helper file from another is a finding. Static import declarations are checked, but dynamic imports are only classified as approved first-party versus unapproved. This typecheck-clean probe produced zero findings:

```ts
void import('./escrow-interest-concurrency.test');
```

Both files are registered arrangement-helper files. The dynamic import is treated as an approved static-local import witness, not a registered-helper cross-file boundary violation. Either dynamic imports resolving to registered files must fail closed, or the procedure's claimed cross-file boundary is overstated.

## Positive observations

1. Exact artifact hashes match Pluto's published values.
2. v2 closes the exact v1 globalThis/alias/object-prototype-write probes: repeat execution exited 1 with 5 findings.
3. Primitive dynamic writes remain classified as witnesses rather than blanket-failing, so the narrowed exception is nonvacuous.
4. The v2 repair direction for receiver-insensitive total-prohibition method names is correct as far as it goes.

## Required before reliance

1. Repair or explicitly scope/adjudicate GM-B1; do not call numeric TypeScript types runtime proof without compensating restrictions.
2. Repair GM-B2 dynamic cross-file resolution or narrow the documented claim.
3. Add positive controls for both probes.
4. Rerun dry-run/positive controls and publish exact v3 auditor hash if repaired.
5. Independent review again before any final exact-tree compensating audit reliance.

No product bytes were changed and no landing is requested.
