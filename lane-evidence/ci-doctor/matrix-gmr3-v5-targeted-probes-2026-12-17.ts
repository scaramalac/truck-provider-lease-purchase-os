import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateCArrangementParameterMatrix } from '../../scripts/gate-c-parameter-matrix';
import { evaluateParameterMatrix } from '../../scripts/gate-c-parameter-matrix-scan';

const ROB_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'rob-validation-guards-hardening.createSessionUser')!;

function scratchRoot(mutate: (source: string) => string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gmr3v5-probe-'));
  const target = path.join(root, ROB_ENTRY.file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, mutate(fs.readFileSync(ROB_ENTRY.file, 'utf8')));
  return root;
}
function append(fragment: string) {
  return (source: string) => `${source}\n${fragment}\n`;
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
      violationDetails: violations.map((violation) => ({ kind: violation.kind, line: violation.line, detail: violation.detail.slice(0, 220) }))
    }));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

const dynamicKinds = ['dynamic_code_primitive'];
const constructorChain = "const DynamicFunction = ([] as never[])[constructorKey][constructorKey];\nDynamicFunction('1')();";

runProbe('v5-baseline-unmodified', (source) => source, dynamicKinds);
runProbe('v5-template-capability-positive-control', append("const empty = '';\nconst constructorKey = `construct${empty}or`;\n" + constructorChain), dynamicKinds);
runProbe('v5-exact-literal-capability-positive-control', append("const constructorKey = 'constructor';\n" + constructorChain), dynamicKinds);
runProbe('v5-string-literal-computed-key-positive-control', append("const DynamicFunction = ([] as never[])['constructor']['constructor'];\nDynamicFunction('1')();"), dynamicKinds);
runProbe('v5-mixed-concat-constructor-key-zero-finding-probe', append("const keyPrefix = 'construct';\nconst keySuffix = 'or';\nconst constructorKey = keyPrefix + keySuffix;\n" + constructorChain), dynamicKinds);
runProbe('v5-array-join-constructor-key-zero-finding-probe', append("const constructorKey = ['construct', 'or'].join('');\n" + constructorChain), dynamicKinds);
runProbe('v5-slice-constructor-key-zero-finding-probe', append("const constructorKey = 'xconstructor'.slice(1);\n" + constructorChain), dynamicKinds);
runProbe('v5-charcode-constructor-key-zero-finding-probe', append("const constructorKey = String.fromCharCode(99,111,110,115,116,114,117,99,116,111,114);\n" + constructorChain), dynamicKinds);
runProbe('v5-replace-constructor-key-zero-finding-probe', append("const constructorKey = 'xconstructorx'.replace(/^x|x$/g, '');\n" + constructorChain), dynamicKinds);
runProbe('v5-destructured-constructor-zero-finding-probe', append("const { constructor: arrayConstructor } = [] as never[];\nconst { constructor: DynamicFunction } = arrayConstructor;\nDynamicFunction('1')();"), dynamicKinds);
