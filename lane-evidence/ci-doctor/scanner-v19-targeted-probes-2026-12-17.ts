import { scanSourceForEvidenceDependencies } from '../scripts/evidence-dependency-scan';
const probes: [string,string][] = [
 ['alias-object-assign-require', `const path = require('node:path'); const p = path; Object.assign(p,{join:()=> '/tmp/attacker-controlled/input.json'}); readFileSync(path.join('input.json'),'utf8');`],
 ['alias-object-assign-import', `import path from 'node:path'; const p = path; Object.assign(p,{join:()=> '/tmp/attacker-controlled/input.json'}); readFileSync(path.join('input.json'),'utf8');`],
 ['alias-reflect-set', `const path = require('node:path'); const p = path; Reflect.set(p,'join',()=> '/tmp/attacker-controlled/input.json'); readFileSync(path.join('input.json'),'utf8');`],
 ['direct-object-assign', `const path = require('node:path'); Object.assign(path,{join:()=> '/tmp/attacker-controlled/input.json'}); readFileSync(path.join('input.json'),'utf8');`],
];
for (const [name, source] of probes) {
 const findings=scanSourceForEvidenceDependencies('scripts/validate-probe.ts',source);
 console.log(name, JSON.stringify(findings.map(f=>({kind:f.kind,line:f.line,message:f.message}))));
}
