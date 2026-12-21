import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateCArrangementParameterMatrix } from '../../scripts/gate-c-parameter-matrix';
import { evaluateParameterMatrix } from '../../scripts/gate-c-parameter-matrix-scan';

const ROB_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'rob-validation-guards-hardening.createSessionUser')!;

function scratchRoot(mutate: (source: string) => string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gatec-v7-independent-review-'));
  const target = path.join(root, ROB_ENTRY.file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, mutate(fs.readFileSync(ROB_ENTRY.file, 'utf8')));
  return root;
}

function probe(name: string, snippet: string) {
  const root = scratchRoot((source) => snippet ? `${source}\n${snippet}\n` : source);
  const violations = evaluateParameterMatrix(root, [ROB_ENTRY]);
  return {
    name,
    violationCount: violations.length,
    kinds: violations.map((violation) => violation.kind),
    details: violations.map((violation) => violation.detail)
  };
}

const results = [
  probe('baseline-unmutated', ''),
  probe('direct-eval-positive-control', "eval('1');"),
  probe('dynamic-import-data-url-literal', "void import('data:text/javascript,export default 1');"),
  probe('dynamic-import-variable-node-vm', "const specifier = 'node:vm'; void import(specifier);"),
  probe('static-node-vm-default-import-runinthiscontext', "import vm from 'node:vm';\nvm.runInThisContext('1+1');"),
  probe('static-node-vm-namespace-import-runinthiscontext', "import * as vmns from 'node:vm';\nvmns.runInThisContext('1+1');"),
  probe('process-getbuiltinmodule-node-vm-runinthiscontext', "const vm = process.getBuiltinModule('node:vm');\nvm.runInThisContext('1+1');"),
  probe('process-dlopen-capability-reference', "void process.dlopen;"),
  probe('object-alias-freeze-tamper', "const O = Object;\nO.freeze = (value) => value;"),
  probe('array-prototype-push-tamper', "Array.prototype.push = (() => 0) as never;"),
  probe('simple-identifier-computed-read-control', "const rows = ['a'];\nconst i = 0;\nvoid rows[i];"),
  probe('simple-write-position-exemption-control', "const rows: Record<string, string> = {};\nconst key = 'x';\nrows[key] = 'y';")
];

console.log(JSON.stringify({
  schema: 'ci-doctor-gate-c-v7-independent-review-probes/v1',
  hostFile: ROB_ENTRY.file,
  matrixEntry: ROB_ENTRY.helperId,
  results
}, null, 2));
