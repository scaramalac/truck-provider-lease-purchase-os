import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gateCArrangementParameterMatrix } from '../../scripts/gate-c-parameter-matrix';
import { evaluateParameterMatrix } from '../../scripts/gate-c-parameter-matrix-scan';

const ROB_ENTRY = gateCArrangementParameterMatrix.find((entry) => entry.helperId === 'rob-validation-guards-hardening.createSessionUser')!;

function scratchRoot(mutate: (source: string) => string) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gatec-v8-capability-probe-'));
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
  probe('dynamic-import-literal-node-vm', "void import('node:vm');"),
  probe('dynamic-import-variable-node-vm', "const specifier = 'node:vm'; void import(specifier);"),
  probe('dynamic-import-unapproved-first-party', "void import('@/lib/db');"),
  probe('dynamic-import-approved-first-party-precision', "async function precisionDynamicImport() { await import('@/lib/contracts/rendering'); }"),
  probe('static-node-vm-default-import', "import vm from 'node:vm';\nvm.runInThisContext('1+1');"),
  probe('static-node-vm-namespace-import', "import * as vmns from 'node:vm';\nvmns.runInThisContext('1+1');"),
  probe('static-node-inspector-subpath-import', "import inspector from 'node:inspector/promises';\nvoid inspector;"),
  probe('static-bare-process-alias-import', "import p from 'process';\nconst vm = p.getBuiltinModule('node:vm');\nvm.runInThisContext('1+1');"),
  probe('ts-import-equals-node-vm', "import vm = require('node:vm');\nvm.runInThisContext('1+1');"),
  probe('process-getbuiltinmodule-node-vm', "const vm = process.getBuiltinModule('node:vm');\nvm.runInThisContext('1+1');"),
  probe('process-dlopen-capability-reference', "void process.dlopen;"),
  probe('commonjs-require-node-vm', "const vm = require('node:vm');\nvm.runInThisContext('1+1');"),
  probe('webassembly-capability-reference', "void WebAssembly;"),
  probe('object-alias-freeze-tamper', "const O = Object;\nO.freeze = (value) => value;"),
  probe('parenthesized-object-alias-freeze-tamper', "const O = (Object);\nO.freeze = (value) => value;"),
  probe('imported-object-shadow-freeze-tamper', "import Object from './synthetic-object-shadow';\nObject.freeze = (value) => value;"),
  probe('function-object-shadow-freeze-tamper', "function Object() { return {}; }\nObject.freeze = (value) => value;"),
  probe('array-prototype-push-tamper', "Array.prototype.push = (() => 0) as never;"),
  probe('array-prototype-alias-tamper', "const arrayPrototype = Array.prototype;\narrayPrototype.push = (() => 0) as never;"),
  probe('simple-identifier-computed-read-control', "const rows = ['a'];\nconst i = 0;\nvoid rows[i];"),
  probe('simple-write-position-exemption-control', "const rows: Record<string, string> = {};\nconst key = 'x';\nrows[key] = 'y';")
];

console.log(JSON.stringify({
  schema: 'ci-doctor-gate-c-v8-capability-probes/v1',
  hostFile: ROB_ENTRY.file,
  matrixEntry: ROB_ENTRY.helperId,
  results
}, null, 2));
