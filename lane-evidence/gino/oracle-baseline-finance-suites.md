# Finance-Suite Oracle Baseline Census — pre-sweep byte-pinning (BLIND)

**Lane**: gino · **Date**: 2026-12-27 · **Purpose**: the fixture-coherence sweep (CTO directive, unmasking cascade) will modify finance-plane test fixtures. Legitimate repairs change ARRANGEMENT texture (roles, permissions, actor setup); oracle cent-expectations must NEVER drift as sweep side-effect — that species is oracle laundering (F02-gen2 in the repair direction). This census byte-pins every numeric oracle line in the 12 finance-plane suites BEFORE sweep bytes land. Post-sweep verification: any diff in these lines requires independent re-derivation evidence in the commit's evidence chain, else automatic escalation.

**Total oracle lines pinned: 50**

## tests/unit/ancillary-settlement-cycle.test.ts — sha256:7494ab98c6db2c4a — 0 oracle lines


## tests/unit/ancillary-database-controls.test.ts — sha256:b1e9acda317f92cc — 0 oracle lines


## tests/unit/database-foundation.test.ts — sha256:ae986a417f6d64a6 — 4 oracle lines
L213: expect(result.principal).toBe('1000000');
L805: expect(row.rows[0]!.version).toBe('1.0.4-supplemental-modeling-input-2026-12-10');
L810: expect(terms.additional_terms.supplemental_programs_modeling_only.ifta.proposed_administration_charge_monthly_cents).toBe(4000);
L813: expect(terms.contract_package_version_reference).toBe('1.0.0-final-form-pending-counsel-2026-12-09');

## tests/unit/settlement-escrow.test.ts — sha256:149d9b60851c654c — 5 oracle lines
L56: expect(result.lines.find((line) => line.lineType === 'ifta_administration_charge')?.amountCents).toBe(-923);
L57: expect(result.lines.find((line) => line.lineType === 'supplemental_insurance_charge')?.amountCents).toBe(-7958);
L58: expect(result.totalDeductionsCents).toBe(129_600 + 923 + 7958);
L85: expect(year.length).toBe(365);
L168: expect(result.rows[0]).toEqual({ principal: '1000000', interest: '0', paid: '10000' });

## tests/unit/escrow-disbursement-reversal.test.ts — sha256:5074d22deeb28201 — 8 oracle lines
L239: expect(afterCreated).toMatchObject({ transaction_count: '1', principal_balance: '75000', journal_count: '1', audit_count: '1' });
L279: expect(audit.rows[0]?.before_hash).toBe(objectHash({ principal: 100000 }));
L280: expect(audit.rows[0]?.after_hash).toBe(objectHash({ principal: 75000, amountCents: 25000, disbursementDate: '2026-02-10', supportingDocumentId: fixtur
L323: expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toMatchObject({ transaction_count: '1', principal_balance: '30000', journ
L340: expect(await maintenanceSnapshot(fixture.organizationId, fixture.accountId)).toMatchObject({ transaction_count: '1', principal_balance: '75000', journ
L362: expect(reversalTransaction.rows[0]!.principal_effect_cents).toBe('25000');
L402: expect(reversalTransaction.rows[0]!.principal_effect_cents).toBe('10000');
L461: expect(reversalTransaction.rows[0]!.interest_effect_cents).toBe('-5000');

## tests/unit/escrow-interest-concurrency.test.ts — sha256:9b2f5718748bba84 — 2 oracle lines
L221: expect(balance.rows[0]!.interest).toBe('3000');
L258: expect(totals.rows[0]!.paid).toBe('3000');

## tests/unit/escrow-posting-batch-source-unique-binding.test.ts — sha256:69dbf82583be836d — 0 oracle lines


## tests/unit/purchase-payment-allocation.test.ts — sha256:cb0af4d2137fc46f — 1 oracle lines
L403: expect(allocation).toEqual({ appliedCents: 6_000, principalCents: 4_000, financingChargeCents: 1_500, feeCents: 500 });

## tests/unit/purchase-payment-idempotency.test.ts — sha256:b36b9a1970e19eaa — 0 oracle lines


## tests/unit/ancillary-accounting-lifecycle.test.ts — sha256:62e587dc348b75de — 1 oracle lines
L94: expect(validation.rows[0]).toMatchObject({ status: 'reversed', refund: '750', net: '3150', events: '4', entity: row.entityId });

## tests/unit/accounting-journal-export-reconciliation.test.ts — sha256:2a60a0f48460e3ef — 4 oracle lines
L103: expect(result.differences.some((diff) => diff.includes('not double-entry balanced') && diff.includes('125000') && diff.includes('124999'))).toBe(true)
L148: expect(hashOnly.differences.some((diff) => diff === 'journal batch acct-phase14-batch-001 amount hash differs')).toBe(true);
L194: expect(duplicate.differences.some((diff) => diff === 'journal entry acct-phase14-batch-001/acct-phase14-entry-001 has duplicate projection rows')).toB
L212: expect(result.differences.some((diff) => diff === 'provider journal entry acct-phase14-batch-001/acct-phase14-entry-001 has no projection row')).toBe(

## tests/unit/purchase-credit-rr061.test.ts — sha256:3fb6a2e27e266ff8 — 25 oracle lines
L264: expect(accrual.rows[0]).toMatchObject({ count: '12', total: '900000', financing: '0', grain_count: '12', open_balance: '900000' });
L275: expect(weeklyArithmetic.rows).toEqual(Array.from({ length: 12 }, (_, index) => ({ week_index: String(index + 1), amount: '75000', principal: '75000', 
L283: expect(fullScheduleArithmetic.rows).toEqual(Array.from({ length: 78 }, (_, index) => ({ week_index: String(index + 1), amount: '75000', principal: '75
L293: expect(machineTotals.rows[0]).toEqual({ scheduled_principal: '5850000', scheduled_financing: '0', scheduled_fees: '0', remaining_after_twelve: '495000
L377: expect(resolution.rows[0]).toMatchObject({ amount: '900000', count: '1' });
L379: expect(accounts.get('2320')).toEqual({ debit: 900000, credit: 0 });
L380: expect(accounts.get('4320')).toEqual({ debit: 0, credit: 900000 });
L381: expect(accounts.has('2100')).toBe(false);
L382: expect(accounts.has('2120')).toBe(false);
L383: expect(accounts.has('2130')).toBe(false);
L409: expect(carrierAccounts.get('2120')).toEqual({ debit: 0, credit: 5000 });
L410: expect(carrierAccounts.has('2320')).toBe(false);
L411: expect(carrierAccounts.has('4320')).toBe(false);
L474: expect(correction.rows[0]).toMatchObject({ reversal_count: '1', resolution_count: '2', open: '900000' });
L502: expect(result.rows[0]).toEqual({ forfeiture_count: '0', open: '900000', resolution_count: '0' });
L529: expect(result.rows[0]).toEqual({ amount: '-900000', count: '1' });
L604: expect(completion).toMatchObject({ status: 'created', amountCents: 5850000 });
L606: expect(completionAccounts.get('2320')).toEqual({ debit: 5850000, credit: 0 });
L607: expect(completionAccounts.get('1310')).toEqual({ debit: 0, credit: 5850000 });
L608: expect(completionAccounts.has('4320')).toBe(false);
L619: expect(duplicate).toMatchObject({ status: 'duplicate', amountCents: 5850000 });
L629: expect(reversal).toMatchObject({ status: 'created', amountCents: 5850000 });
L631: expect(restored.rows[0]!.open).toBe('5850000');
L642: expect(repost).toMatchObject({ status: 'created', amountCents: 5850000 });
L659: expect(completionProjection.rows[0]).toEqual({ applied: '5850000', forfeited: '0' });

---

# ADDENDUM — round-2 follow-on suites (pinned before transport-primary repair diffs land)

CTO round-2 distribution assigns these settlement suites to transport-primary follow-on; both pinned pre-repair. purchase-credit-rr061 was already in the primary census.

## tests/unit/settlement-floor-lifecycle-actions.test.ts — sha256:476bceb174fb2e95 — 2 oracle lines
L689: expect(determined.rows[0]?.amount_outstanding_cents).toBe('5000');
L723: expect(cancellation.rows[0]?.total).toBe('5000');

## tests/unit/settlement-tractor-payment-linkage.test.ts — sha256:d07e4e854748dd5f — 9 oracle lines
L397: expect(carrierAccounts.get('2310')?.credit).toBe(fixture.weeklyPaymentCents);
L408: expect(equipmentAccounts.get('1200')?.debit).toBe(fixture.weeklyPaymentCents);
L409: expect(equipmentAccounts.get('1000')?.debit ?? 0).toBe(0);
L410: expect(equipmentAccounts.get('2320')?.credit).toBe(Number(facts.payment_principal));
L411: expect(equipmentAccounts.get('4310')?.credit).toBe(Number(facts.payment_interest) + Number(facts.payment_fee));
L531: expect(reversalAccounts.get('1200')?.credit).toBe(Number(payments.rows[1]!.amount_cents));
L532: expect(reversalAccounts.get('2320')?.debit).toBe(Number(payments.rows[1]!.principal_cents));
L533: expect(reversalAccounts.get('4310')?.debit).toBe(Number(payments.rows[1]!.interest_cents) + Number(payments.rows[1]!.fee_cents));
L775: expect(carrierAccounts.get('2310')?.credit).toBe(fixture.weeklyPaymentCents);
