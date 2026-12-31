import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SettlementStatementDocument } from '@/components/settlement-statement';

const SENTENCE = 'pre-dates the recovery machinery';

function renderStatement(overrides: Record<string, unknown>, originatedNegativeBalances: Array<Record<string, unknown>> = []) {
  const statement = {
    id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
    status: 'posted',
    negative_handling: 'deduct_future_settlement',
    net_settlement_cents: 50000,
    gross_linehaul_cents: 100000,
    accessorial_pass_through_cents: 0,
    contractor_compensation_cents: 75000,
    protected_floor_cents: null,
    total_deductions_cents: 25000,
    payment_due_date: '2027-01-15',
    ...overrides
  } as never;
  return renderToStaticMarkup(createElement(SettlementStatementDocument, {
    statement,
    lines: [],
    freight: [],
    originatedNegativeBalances: originatedNegativeBalances as never
  }));
}

describe('settlement statement negative-handling narration discipline', () => {
  it('positive-net posted statements never render the not-operative non-sequitur', () => {
    const html = renderStatement({ net_settlement_cents: 50000 });
    expect(html).not.toContain(SENTENCE);
  });

  it('negative-net posted statements without obligation rows render the pre-dates narration', () => {
    const html = renderStatement({ net_settlement_cents: -50000 });
    expect(html).toContain(SENTENCE);
  });

  it('statements carrying operative obligation rows render neither the empty-state nor the non-sequitur', () => {
    const html = renderStatement({ net_settlement_cents: -50000 }, [{
      negative_balance_id: 'bbbbbbbb-1111-2222-3333-444444444444',
      negative_handling: 'deduct_future_settlement',
      original_amount_cents: 50000,
      recovered_cents: 0,
      written_off_cents: 0,
      amount_outstanding_cents: 50000,
      chain_state: 'open'
    }]);
    expect(html).not.toContain(SENTENCE);
    expect(html).not.toContain('No negative-balance obligation originated');
  });

  it('non-posted negative statements never render the narration', () => {
    const html = renderStatement({ net_settlement_cents: -50000, status: 'draft' });
    expect(html).not.toContain(SENTENCE);
  });
});
