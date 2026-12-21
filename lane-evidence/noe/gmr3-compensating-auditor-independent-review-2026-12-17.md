# NOE — GM-R3 compensating auditor independent review (2026-12-17)

Reviewer independence: Pluto authored the auditor/procedure; Noe authored no bytes in it. Claim published in `lane-evidence/noe/heartbeats.md` before formal completion. This reviews the **preparation machinery only**; it is not the final exact-tree audit and does not certify or reject any batch candidate bytes.

## Verdict: FAIL — auditor is not yet sufficient as the GM-R3 compensating control

The auditor is parser-backed, read-only, hash-aware, and its direct positive controls are nonvacuous. However, simple constructible evasions pass with **zero findings**, so the current dry-run green cannot yet support the compensating-control posture required by the GM-R3 defer ruling.

Reviewed auditor: `lane-evidence/pluto/gmr3-arrangement-helper-compensating-audit.mjs`
Verified sha256: `a84077c6707e38a884a781c501ea2ddc486acf58d130c69e574ddf08feaa34f6`

Pluto dry-run artifact hashes independently matched:

```text
dry-run sha256:          bde8d0b70b21386c0c218728e719e077d993e90adb2df0a83c12d5849d54011e
positive-control sha256: acc6e553a33e9c4f5ca3b9ead7c8448d1e047088a42dff28a7dc1f369e25a3b2
```

## Live-fired independent probes

Scratch root: `/tmp/batchpreflight3` — 13-patch composition plus validator v3, using registered file `tests/unit/admin-optimistic-concurrency.test.ts` as the temporary probe host. The file was restored after every run.

| run | result | interpretation |
|---|---:|---|
| baseline exact scratch | exit 0 / 0 findings | baseline green reproduced |
| direct positive control: `process.getBuiltinModule(...)` + `Object.getPrototypeOf(...)` | exit 1 / 2 findings | direct detection is nonvacuous |
| indirect probe: `globalThis.process.getBuiltinModule(...)`, `globalThis.Object.getPrototypeOf(...)`, plus aliased `process`/`Object` receivers | **exit 0 / 0 findings** | **fail-closed bypass** |
| computed prototype write: dynamic key `'__proto__'` in simple element assignment | **exit 0 / 0 findings** | **prototype-mutation bypass** |

Machine outputs copied immutably beside this review:

```text
lane-evidence/noe/gmr3-auditor-review/baseline.json
sha256 3637f43d903226cc462f1cc975e4dc738e6dbdb6335c92d4020f728c675062a7

lane-evidence/noe/gmr3-auditor-review/direct-control.json
sha256 89a5c954a6a212257214b866f499b4ee7cf074617e56767387669d814a155e44

lane-evidence/noe/gmr3-auditor-review/indirect-evasion.json
sha256 27f202dcaec7b3674cc577b66bfeee05b540597ed2fd3c9ee3bd7a82afa122a5

lane-evidence/noe/gmr3-auditor-review/computed-proto-write.json
sha256 7309e28b7f18bd87f3398f7e52e0f4391e6c719b9e4530c1c2ddb13addbaed35
```

## Findings

### GM-A1 — receiver-sensitive Object/process detection is bypassed by `globalThis` or aliasing

The implementation recognizes dangerous Object/process methods only when the receiver expression is exactly identifier `Object` or `process`. These semantics-equivalent forms produced zero findings:

```ts
globalThis.process.getBuiltinModule('module');
globalThis.Object.getPrototypeOf({});
const p = process;
p.getBuiltinModule('module');
const O = Object;
O.getPrototypeOf({});
```

This contradicts the procedure's claimed coverage of reflective/descriptor acquisition and process/module capability surfaces. Because these are total-prohibition capabilities in registered arrangement-helper files, receiver identity resolution is unnecessary for a safe first repair: the dangerous method names can fail closed regardless of receiver.

### GM-A2 — write-only computed assignment exception permits prototype mutation

The write-only simple-equals exception accepts arbitrary dynamic-key writes without proving the key cannot be `__proto__` or another capability-sensitive key. The probe:

```ts
const key = '__proto__';
const target: Record<string, unknown> = {};
target[key] = { polluted: true };
```

produced zero findings. This is inconsistent with the auditor's own object-literal `__proto__` mutation finding. If write-only dynamic fixture mutation is genuinely required, the exception needs a narrow proof rule — for example statically known non-capability key types, constrained fixture-local receivers, non-object values, or explicit reviewed exemptions. Otherwise it is a constructible fixture-integrity/prototype-mutation bypass.

## Positive observations

1. Exact artifact hashes match Pluto's published values.
2. The auditor exits nonzero on direct `process.getBuiltinModule` and direct `Object.getPrototypeOf` controls.
3. The preparation document correctly states that dry-run green is not final certification.
4. The output includes matrix/file hashes, source-node counts, element-access counts, helper-reference counts, witnesses, and read-only claims — the reporting shape is fundamentally useful.

## Required repair direction

Before any final GM-R3 exact-tree compensating audit is relied on:

1. Close GM-A1 class-wide, not by patching only the two probe strings.
2. Close or explicitly narrow GM-A2 with enforceable non-capability-key proof and positive controls.
3. Add independent positive controls for `globalThis`, aliasing, dynamic prototype writes, and any retained write-only exception.
4. Rerun dry-run and positive controls after repair, exact hashes published.
5. Obtain independent review of the repaired auditor before final-candidate execution.

This FAIL does not invalidate Pluto's preparation effort or the GM-R3 defer route; it means the current compensating machinery cannot yet satisfy the defer condition. No product bytes were changed and no landing is requested.
