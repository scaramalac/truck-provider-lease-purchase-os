// CI Doctor targeted probes for matrix-gmr3-v2.
// Synthetic lane-evidence review tooling only; writes only temporary copies of pinned test files.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateCArrangementParameterMatrix } from '../../scripts/gate-c-parameter-matrix';
import { evaluateParameterMatrix, type ParameterMatrixViolation } from '../../scripts/gate-c-parameter-matrix-scan';

const ROB_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'rob-validation-guards-hardening.createSessionUser')!;

function scratchRoot(mutate: (source: string) => string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gmr3v2-probe-'));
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

function kinds(violations: ParameterMatrixViolation[]) {
  return violations.map((violation) => violation.kind);
}

function runProbe(id: string, mutate: (source: string) => string, interestingKinds: string[]) {
  const root = scratchRoot(mutate);
  try {
    const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
    const violationKinds = kinds(violations);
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
const corruptionKinds = ['unapproved_security_array_alias', 'mutable_security_const'];

runProbe('control-computed-eval-literal', append("globalThis['eval']('1');"), dynamicKinds);
runProbe('computed-eval-concat-zero-finding-probe', append("globalThis['ev' + 'al']('1');"), dynamicKinds);
runProbe('computed-eval-variable-key-zero-finding-probe', append("const evalKey = 'eval';\nglobalThis[evalKey]('1');"), dynamicKinds);
runProbe('reflect-get-eval-zero-finding-probe', append("const reflectedEval = Reflect.get(globalThis, 'eval');\nreflectedEval('1');"), dynamicKinds);
runProbe('control-computed-array-method-literal', insertBeforeHelper("PERMISSIONS['push']('auth.control_plane.admin');"), corruptionKinds);
runProbe('computed-array-method-concat-zero-finding-probe', insertBeforeHelper("PERMISSIONS['pu' + 'sh']('auth.control_plane.admin');"), corruptionKinds);
runProbe('computed-array-method-variable-zero-finding-probe', insertBeforeHelper("const mutationMethod = 'push';\nPERMISSIONS[mutationMethod]('auth.control_plane.admin');"), corruptionKinds);
runProbe('control-assignment-alias', insertBeforeHelper("let alias;\nalias = PERMISSIONS;\nalias.push('auth.control_plane.admin');"), corruptionKinds);
runProbe('arrow-return-alias-zero-finding-probe', insertBeforeHelper("const leakPermissions = () => PERMISSIONS;\nleakPermissions().push('auth.control_plane.admin');"), corruptionKinds);
runProbe('function-return-alias-zero-finding-probe', insertBeforeHelper("function leakPermissions() {\n  return PERMISSIONS;\n}\nleakPermissions().push('auth.control_plane.admin');"), corruptionKinds);
runProbe('getter-return-alias-zero-finding-probe', insertBeforeHelper("const permissionBox = { get value() { return PERMISSIONS; } };\npermissionBox.value.push('auth.control_plane.admin');"), corruptionKinds);
