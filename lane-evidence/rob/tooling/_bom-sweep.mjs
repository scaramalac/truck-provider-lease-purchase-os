import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
const hits = [];
for (const f of files) {
  const buf = readFileSync(f);
  let idx = buf.indexOf(0xef);
  while (idx !== -1) {
    if (buf[idx + 1] === 0xbb && buf[idx + 2] === 0xbf) hits.push(`${f} @${idx}`);
    idx = buf.indexOf(0xef, idx + 1);
  }
}
console.log(hits.length ? hits.join('\n') : 'CLEAN: no U+FEFF bytes in any tracked file');
console.log(`scanned ${files.length} files`);
