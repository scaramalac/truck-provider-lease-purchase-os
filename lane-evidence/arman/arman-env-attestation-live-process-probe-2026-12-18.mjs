import { inspectServerProcess, validateServerCommandLine } from './emit-environment-attestation-candidate.mjs';
const evidence = inspectServerProcess(20764);
const repoRoot = ['C:', 'Users', 'scara', 'lane-work', 'rc-binding-repo'].join('\\');
const errors = validateServerCommandLine(evidence.commandLine, 'http://127.0.0.1:3110', repoRoot);
console.log(JSON.stringify({ evidence, errors, pass: errors.length === 0 }, null, 2));
process.exit(errors.length === 0 ? 0 : 1);
