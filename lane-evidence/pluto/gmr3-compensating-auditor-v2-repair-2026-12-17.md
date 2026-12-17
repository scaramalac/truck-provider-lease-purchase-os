# PLUTO — GM-R3 compensating auditor v2 repair (2026-12-17)

Evidence-only preparation machinery repair in response to Noe independent FAIL canon `9eada2f3`. This is not final exact-tree audit execution, not batch certification, and not landing authorization.

## Artifact identity

```text
repaired auditor: lane-evidence/pluto/gmr3-arrangement-helper-compensating-audit-v2.mjs
repaired auditor sha256: 8111fd7fbea8ed16b3078c34905d297e11834e8ceb60e4d217e50f9a7d01109a
original auditor sha256 retained unchanged: a84077c6707e38a884a781c501ea2ddc486acf58d130c69e574ddf08feaa34f6
schema: gmr3-arrangement-helper-compensating-audit/v2
```

The original artifact bytes were not mutated; v2 is a new file beside them.

## GM-A1 repair — receiver-sensitive Object/process detection

v2 treats total-prohibition reflective/process method names as fail-closed regardless of receiver identity. Receiver resolution is intentionally unnecessary in registered arrangement-helper files: any member named `getPrototypeOf`, `getOwnPropertyDescriptor`, `getOwnPropertyDescriptors`, `defineProperty`, `defineProperties`, `__defineGetter__`, `__defineSetter__`, `getBuiltinModule`, `binding`, `_linkedBinding`, `dlopen`, `mainModule`, or `chdir` is a finding in the relevant class. This closes direct, `globalThis.*`, aliased, copied, destructured, and otherwise receiver-obscured forms class-wide; destructuring acquisition of these method names is also prohibited regardless of receiver.

## GM-A2 repair — dynamic-key write exception narrowed

The write-only simple-equals computed-element exception is no longer available merely because an element access is on the assignment left side. It is allowed only when the assigned value is syntactically literal primitive and non-null (`string`, `number`, `boolean`, or `bigint`). This preserves the existing fixture-write pattern while proving that a dynamic `__proto__` write cannot mutate the receiver prototype through that exception: JavaScript ignores primitive non-null values for prototype mutation. Object, array, null, identifier, cast/asserted, unknown/any/unproven, and other non-literal or nonprimitive right-hand values fail closed as `write-only-dynamic-key-nonprimitive-value`.

This does not certify arbitrary fixture mutation semantics; it is a narrow compensating-audit exception only. Compound assignments and acquisition/read positions remain prohibited or fail closed.

## Dry-run after repair

Exact reconstructed 12-patch composition, matrix sha256 `f79d3cd41e65731b989642aa516a574349879259ac117cb1b90f31f23ab522e7`:

```text
output: lane-evidence/pluto/gmr3-compensating-audit-v2-dry-run-2026-12-17.json
output sha256: 21a69fbe5b7c3e14e1da00e52f7b643c084c47be401ba8f9b0384577ddb4e87e
exit: 0
verdict: pass
findingCount: 0
matrix entries/files: 19 / 17
files: 17
source nodes: 42,496
element accesses: 427
computed property names: 1
numeric element reads: 426
write-only primitive exceptions: 1
object-literal data definitions: 1
helper references/direct calls: 96 / 76
witnesses: 431
```

## Positive controls after repair

Temporary probe appended to `tests/unit/admin-optimistic-concurrency.test.ts` in scratch and then restored:

```ts
globalThis.process.getBuiltinModule('module');
globalThis.Object.getPrototypeOf({});
const gmAuditAliasedProcess = process;
gmAuditAliasedProcess.getBuiltinModule('module');
const gmAuditAliasedObject = Object;
gmAuditAliasedObject.getPrototypeOf({});
const { getBuiltinModule: gmAuditDestructuredProcessCapability } = process;
const { getPrototypeOf: gmAuditDestructuredObjectCapability } = Object;
const gmAuditDynamicProtoKey = '__proto__';
const gmAuditDynamicTarget: Record<string, unknown> = {};
gmAuditDynamicTarget[gmAuditDynamicProtoKey] = { polluted: true };
gmAuditDynamicTarget[gmAuditDynamicProtoKey] = {} as unknown as string;
gmAuditDynamicTarget[gmAuditDynamicProtoKey] = 'primitive-write-remains-narrowly-allowed';
```

Observed output:

```text
output: lane-evidence/pluto/gmr3-compensating-audit-v2-positive-control-2026-12-17.json
output sha256: 2d41c27c008890bd2fc2182f76013266752e9f8c02b10dc620d3a3720554fdf2
exit: 1
verdict: fail
findingCount: 8
globalThis process capability: detected
globalThis Object reflective capability: detected
aliased process capability: detected
aliased Object reflective capability: detected
destructured process/Object capability acquisition: detected
dynamic __proto__ object write: detected as write-only-dynamic-key-nonprimitive-value
dynamic __proto__ object-through-type-assertion write: detected as write-only-dynamic-key-nonprimitive-value
primitive dynamic write witness count: increased 1 -> 2, proving the narrow legitimate write path remains nonvacuously classified rather than blanket-failing
```

The probe host file was byte-restored afterward (`HOST_RESTORED` verified by `cmp`).

## Remaining boundary

Independent review of v2 is required before any final-candidate reliance. Final exact-tree audit still cannot run until the authoritative assembled candidate exists. This repair supplies preparation machinery only and does not certify the scratch composition or any batch candidate.
