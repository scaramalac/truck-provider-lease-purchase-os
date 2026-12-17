import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { actualVsProjected } from '../../lib/finance/engine';

const missingProjected = actualVsProjected(undefined, 100);
const missingActual = actualVsProjected(100, undefined);
const missingBoth = actualVsProjected(undefined, undefined);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  positiveControls: {
    actualVsProjectedMissingDataNegativeControl: {
      missingProjected,
      missingActual,
      missingBoth,
      pass: [missingProjected, missingActual, missingBoth].every((row) => row.status === 'insufficient_data' && row.control === 'missing actual or projected data is never treated as zero')
    }
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-financial-tranche2-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-financial-tranche2-positive.json', pass: result.positiveControls.actualVsProjectedMissingDataNegativeControl.pass }));
