const cand = require('./sentinel/out/cand.js');
const cases = require('./recovery_inputs.json');
const out = [];
for (const [idx, inp] of cases.entries()) {
  try {
    const r = cand.calculateSettlement(inp, 'r:' + idx);
    out.push({ idx, ok: true, net: String(r.netSettlementCents),
      recap: String(r.recoupmentCapCents), retotal: String(r.recoupmentTotalCents),
      nbr: (r.negativeBalanceRecoveries||[]).map(x=>[x.balanceId, String(x.amountCents)]),
      digest: r.waterfallProof.filter(p=>Number(p.originalAmountCents)>0).map(p=>[p.lineType, String(p.collectedAmountCents), String(p.deferredAmountCents), String(p.skippedAmountCents)]) });
  } catch (e) { out.push({ idx, ok: false, err: String(e).slice(0, 100) }); }
}
require('fs').writeFileSync('recovery_canon_results.json', JSON.stringify(out));
console.log('canon recovery execution:', out.filter(x=>x.ok).length, 'ok /', out.length);
