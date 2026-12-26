/**
 * git-output-scale-witness — utilization witness required by the ENOBUFS
 * repair directive (option b: buffering carries a witness alerting at 50%
 * utilization of the generous maxBuffer cap).
 *
 * Measures the byte size of `git ls-files` output — the canon-growth-coupled
 * output that killed the validate pipeline at the 1MiB default cap — and
 * hard-fails when utilization reaches 50% of the explicit 512MiB cap carried
 * by the repaired consumers. The witness converts the next threshold crossing
 * from a discovered-in-failure event into an announced-in-advance event.
 */
import { execFileSync } from 'node:child_process';

const CAP_BYTES = 512 * 1024 * 1024;
const ALERT_UTILIZATION = 0.5;

const output = execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: CAP_BYTES });
const bytes = Buffer.byteLength(output, 'utf8');
const utilization = bytes / CAP_BYTES;
const fileCount = output.split('\n').filter(Boolean).length;

console.log(`git-output-scale-witness: ls-files emits ${bytes} bytes across ${fileCount} files — utilization ${(utilization * 100).toFixed(4)}% of the ${CAP_BYTES}-byte cap`);

if (utilization >= ALERT_UTILIZATION) {
  console.error(`git-output-scale-witness FAIL: utilization ${(utilization * 100).toFixed(2)}% >= 50% of the maxBuffer cap — the buffered-consumption genus is approaching its ceiling; convert consumers to streaming enumeration before the cap is reached`);
  process.exit(1);
}
console.log('git-output-scale-witness PASS: utilization below the 50% alert threshold');
