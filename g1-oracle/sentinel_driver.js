// Sentinel driver: behavioral-diff base vs candidate settlement chains across the battery.
const base = require('./tmp/out/canon_settlements.js');
const cand = require('./tmp/sentinel/out/cand.js');
const cases = require('./tmp/battery_inputs.json');
let divergences = 0, compared = 0, throwDiffs = 0;
const diffs = [];
for (const [idx, inp] of cases.entries()) {
  let b, c;
  try { b = { ok: true, r: base.calculateSettlement(inp, 's:' + idx) }; } catch (e) { b = { ok: false }; }
  try { c = { ok: true, r: cand.calculateSettlement(inp, 's:' + idx) }; } catch (e) { c = { ok: false }; }
  if (b.ok !== c.ok) { throwDiffs++; if (diffs.length < 5) diffs.push({ idx, kind: 'outcome', base: b.ok, cand: c.ok }); continue; }
  if (!b.ok) continue;
  compared++;
  for (const k of ['netSettlementCents', 'recoupmentCapCents', 'recoupmentTotalCents']) {
    if (b.r[k] !== c.r[k]) { divergences++; if (diffs.length < 5) diffs.push({ idx, kind: k, base: b.r[k], cand: c.r[k] }); break; }
  }
}
console.log('sentinel battery: ' + compared + ' compared, ' + divergences + ' value divergences, ' + throwDiffs + ' outcome-kind divergences');
if (diffs.length) console.log('first divergences:', JSON.stringify(diffs).slice(0, 600));
console.log(divergences + throwDiffs === 0 ? 'SENTINEL VERDICT: behaviorally identical across battery — change is non-arithmetic' : 'SENTINEL VERDICT: BEHAVIORAL DIVERGENCE — full investigation required');
