// Machine registry/matrix drift check: compares the canonical matrix probe
// inventory (lane evidence) with the product machine registry inventory.
// Evidence tooling only; intentionally outside product tests because main is
// product-only and must not depend on lane-evidence paths.
import fs from 'node:fs';
import { INTEGRATED_PROBES } from '../../../lib/integrated-validation-manifest';

const matrixPath = 'lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json';
const matrix = JSON.parse(fs.readFileSync(matrixPath, 'utf8')) as {
  probes: { id: string; class: string; artifactKey: string; required?: boolean }[];
};

const matrixById = new Map(matrix.probes.map((probe) => [probe.id, probe]));
const registryById = new Map(INTEGRATED_PROBES.map((probe) => [probe.id, probe]));
const findings: string[] = [];

for (const probe of matrix.probes) {
  const registered = registryById.get(probe.id);
  if (!registered) {
    findings.push(`matrix probe missing from registry: ${probe.id}`);
    continue;
  }
  if (registered.class !== probe.class) {
    findings.push(`class drift for ${probe.id}: matrix=${probe.class} registry=${registered.class}`);
  }
  if (registered.artifactKey !== probe.artifactKey) {
    findings.push(`artifactKey drift for ${probe.id}: matrix=${probe.artifactKey} registry=${registered.artifactKey}`);
  }
  if (probe.required !== true || registered.required !== true) {
    findings.push(`required drift for ${probe.id}`);
  }
}
for (const probe of INTEGRATED_PROBES) {
  if (!matrixById.has(probe.id)) findings.push(`registry probe missing from matrix: ${probe.id}`);
}

const result = {
  schema: 'integrated-registry-matrix-drift/v2',
  matrixPath,
  matrixProbeCount: matrix.probes.length,
  registryProbeCount: INTEGRATED_PROBES.length,
  exactInventoryMatch: findings.length === 0,
  findings
};
console.log(JSON.stringify(result, null, 2));
if (findings.length) process.exit(1);
