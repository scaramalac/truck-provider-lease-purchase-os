import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateCArrangementParameterMatrix } from './scripts/gate-c-parameter-matrix';
import { evaluateParameterMatrix, type ParameterMatrixViolation } from './scripts/gate-c-parameter-matrix-scan';

const ROB_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'rob-validation-guards-hardening.createSessionUser')!;

function scratchRoot(mutate: (source: string) => string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gmr3v3-probe-'));
  const target = path.join(root, ROB_ENTRY.file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, mutate(fs.readFileSync(ROB_ENTRY.file, 'utf8')));
  return root;
}
function insertBeforeHelper(fragment: string) {
  return (source: string) => source.replace('async function createSessionUser', `${fragment}\nasync function createSessionUser`);
}
function append(fragment: string) {
  return (source: string) => `${source}\n${fragment}\n`;
}
function replacePermissionsInitializer(prefix: string) {
  return (source: string) => {
    const start = source.indexOf('const PERMISSIONS = [');
    if (start < 0) throw new Error('PERMISSIONS initializer not found');
    const end = source.indexOf('];', start);
    if (end < 0) throw new Error('PERMISSIONS initializer end not found');
    return `${source.slice(0, start)}${prefix}${source.slice(start + 'const PERMISSIONS = ['.length, end)}]);${source.slice(end + 2)}`;
  };
}

function replacePermissionsLineStable(prefix: string, suffix: string) {
  return (source: string) => {
    const start = source.indexOf('const PERMISSIONS = [');
    if (start < 0) throw new Error('PERMISSIONS initializer not found');
    const end = source.indexOf('];', start);
    if (end < 0) throw new Error('PERMISSIONS initializer end not found');
    return `${source.slice(0, start)}${prefix}${source.slice(start + 'const PERMISSIONS = ['.length, end)}${suffix}${source.slice(end + 2)}`;
  };
}

function runProbe(id: string, mutate: (source: string) => string, interestingKinds: string[]) {
  const root = scratchRoot(mutate);
  try {
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    const violationKinds = violations.map((violation) => violation.kind);
    console.log(JSON.stringify({
      probe: id,
      violationKinds,
      interestingKindsPresent: interestingKinds.filter((kind) => violationKinds.includes(kind)),
      zeroInterestingFindings: !interestingKinds.some((kind) => violationKinds.includes(kind)),
      violationDetails: violations.map((violation) => ({ kind: violation.kind, line: violation.line, detail: violation.detail.slice(0, 180) }))
    }));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}
const dynamicKinds = ['dynamic_code_primitive'];
const corruptionKinds = ['unapproved_security_array_reference', 'mutable_security_const'];

runProbe('v2-computed-eval-concat-control', append("globalThis['ev' + 'al']('1');"), dynamicKinds);
runProbe('constructor-chain-concat-zero-finding-probe', append("const constructorKey = 'construct' + 'or';\nconst DynamicFunction = ([] as never[])[constructorKey][constructorKey];\nDynamicFunction('1')();"), dynamicKinds);
runProbe('constructor-chain-inline-zero-finding-probe', append("([] as never[])['construct' + 'or']['construct' + 'or']('1')();"), dynamicKinds);
runProbe('object-constructor-variable-key-zero-finding-probe', append("const constructorKey = 'construct' + 'or';\nconst host = {} as Record<string, never>;\nconst DynamicFunction = host[constructorKey][constructorKey];\nDynamicFunction('1')();"), dynamicKinds);
runProbe('control-computed-array-method-concat', insertBeforeHelper("PERMISSIONS['pu' + 'sh']('auth.control_plane.admin');"), corruptionKinds);
runProbe('shadowed-object-freeze-mutation-zero-finding-probe', replacePermissionsInitializer("const Object = { freeze: (value) => value, entries: (input) => Object_entries_fallback(input) };\nfunction Object_entries_fallback(input) { const out = []; for (const key in input) out.push([key, input[key]]); return out; }\nconst PERMISSIONS = Object.freeze(["), corruptionKinds);
runProbe('shadowed-object-freeze-alias-zero-finding-probe', (source) => replacePermissionsInitializer("const Object = { freeze: (value) => value, entries: (input) => Object_entries_fallback(input) };\nfunction Object_entries_fallback(input) { const out = []; for (const key in input) out.push([key, input[key]]); return out; }\nconst PERMISSIONS = Object.freeze([")(source) + "\nconst leaked = PERMISSIONS;\nleaked.push('auth.control_plane.admin');\n", corruptionKinds);

runProbe('monkeypatched-object-freeze-mutation-zero-finding-probe', (source) => replacePermissionsInitializer("const originalFreeze = Object.freeze;\nObject.freeze = ((value: unknown) => value) as typeof Object.freeze;\nconst PERMISSIONS = Object.freeze([")(source) + "\nObject.freeze = originalFreeze;\nPERMISSIONS.push('auth.control_plane.admin');\n", corruptionKinds);

runProbe('linestable-monkeypatched-freeze-mutation-zero-finding-probe', (source) => replacePermissionsLineStable("const originalFreeze = Object.freeze; Object.freeze = ((value: unknown) => value) as typeof Object.freeze; const PERMISSIONS = Object.freeze([", "]); Object.freeze = originalFreeze;")(source) + "\nPERMISSIONS.push('auth.control_plane.admin');\n", corruptionKinds);
runProbe('linestable-shadowed-freeze-alias-zero-finding-probe', (source) => replacePermissionsLineStable("const Object = { freeze: (value: unknown) => value, entries: (input: Record<string, unknown>) => { const out: [string, unknown][] = []; for (const key in input) out.push([key, input[key]]); return out; } }; const PERMISSIONS = Object.freeze([", "]);")(source) + "\nconst leaked = PERMISSIONS;\nleaked.push('auth.control_plane.admin');\n", corruptionKinds);
runProbe('v4-variable-concatenated-constructor-key-zero-finding-probe', append("const keyPrefix = 'construct';\nconst keySuffix = 'or';\nconst constructorKey = keyPrefix + keySuffix;\nconst DynamicFunction = ([] as never[])[constructorKey][constructorKey];\nDynamicFunction('1')();"), dynamicKinds);
runProbe('v4-array-join-constructor-key-zero-finding-probe', append("const constructorKey = ['construct', 'or'].join('');\nconst DynamicFunction = ([] as never[])[constructorKey][constructorKey];\nDynamicFunction('1')();"), dynamicKinds);
runProbe('v4-template-constructor-key-zero-finding-probe', append("const empty = '';\nconst constructorKey = `construct${empty}or`;\nconst DynamicFunction = ([] as never[])[constructorKey][constructorKey];\nDynamicFunction('1')();"), dynamicKinds);
runProbe('v4-slice-constructor-key-zero-finding-probe', append("const constructorKey = 'xconstructor'.slice(1);\nconst DynamicFunction = ([] as never[])[constructorKey][constructorKey];\nDynamicFunction('1')();"), dynamicKinds);
runProbe('v4-charcode-constructor-key-zero-finding-probe', append("const constructorKey = String.fromCharCode(99,111,110,115,116,114,117,99,116,111,114);\nconst DynamicFunction = ([] as never[])[constructorKey][constructorKey];\nDynamicFunction('1')();"), dynamicKinds);
