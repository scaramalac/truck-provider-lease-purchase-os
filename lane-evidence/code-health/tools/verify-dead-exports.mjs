/**
 * verify-dead-exports.mjs — refines export-refcounts.tsv zero-ref runtime exports by counting
 * in-module uses. Distinguishes truly dead symbols (0 external refs, 0 internal uses) from
 * redundant exports (0 external refs but used internally).
 *
 * Usage: node lane-evidence/code-health/tools/verify-dead-exports.mjs   (from repo root)
 */
import fs from 'node:fs';

const rows = fs.readFileSync('lane-evidence/code-health/raw/export-refcounts-postpin-input.tsv', 'utf8')
  .split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split('\t'));
const zero = rows.filter((r) => r[3] === '0' && r[2] !== 'type' && r[2] !== 'interface');
const out = [];
for (const [file, sym, kind] of zero) {
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  const reSource = '\\b' + sym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b';
  const reGlobal = new RegExp(reSource, 'g');
  let uses = 0;
  for (const line of text.split(/\r?\n/)) {
    const matches = line.match(reGlobal);
    if (!matches) continue;
    let count = matches.length;
    if (/^export\s/.test(line) && (
      line.includes('function ' + sym) || line.includes('const ' + sym) || line.includes('class ' + sym) ||
      line.includes('enum ' + sym) || line.includes('let ' + sym) || line.includes('var ' + sym)
    )) {
      count -= 1; // the declaration occurrence itself
    }
    if (count > 0) uses += count;
  }
  out.push(`${file}\t${sym}\t${kind}\t${uses}`);
}
fs.writeFileSync(
  'lane-evidence/code-health/raw/dead-export-internal-uses-postpin.tsv',
  'file\tsymbol\tkind\tinternal_use_lines\n' + out.join('\n') + '\n'
);
const trulyDead = out.filter((r) => r.endsWith('\t0'));
console.log('runtime zero-external-ref exports:', zero.length, '| zero internal uses too:', trulyDead.length);
