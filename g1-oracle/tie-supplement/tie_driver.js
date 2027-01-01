// Tie-injection sensitivity: canon vs mutant on tie-dense inputs.
const canon = require('./out/canon_settlements.js');
const mutant = require('./mutation/out/mutant.js');
const cases = require('./tie_inputs.json');
let divergences = 0, compared = 0;
const diffs = [];
for (const [idx, inp] of cases.entries()) {
  let b, c;
  try { b = { ok: true, r: canon.calculateSettlement(inp, 't:' + idx) }; } catch (e) { b = { ok: false, err: String(e).slice(0,80) }; }
  try { c = { ok: true, r: mutant.calculateSettlement(inp, 't:' + idx) }; } catch (e) { c = { ok: false, err: String(e).slice(0,80) }; }
  if (b.ok !== c.ok) { divergences++; diffs.push({ idx, type: 'throw-diff' }); continue; }
  if (!b.ok) continue;
  compared++;
  const bc = b.r.contractorCompensationCents ?? b.r.netSettlementCents;
  const cc = c.r.contractorCompensationCents ?? c.r.netSettlementCents;
  if (JSON.stringify(b.r) !== JSON.stringify(c.r)) {
    divergences++;
    diffs.push({ idx, comp: [String(bc), String(cc)] });
  }
}
console.log('tie-battery: compared', compared, 'divergences', divergences, '/', cases.length);
console.log('density:', (100*divergences/cases.length).toFixed(1) + '%');
if (diffs.length) console.log('sample:', JSON.stringify(diffs.slice(0,4)));
