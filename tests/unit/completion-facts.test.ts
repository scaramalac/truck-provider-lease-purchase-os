import { describe, expect, it } from 'vitest';
import { buildTransactionCompletionFacts, parseTransactionCompletionFactsJson, validateTransactionCompletionFacts } from '@/lib/contracts/completion-facts';
import { validateContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { baseCanonicalContractPayload, transactionCompletionFactsForTest } from './canonical-artifact-fixture';

describe('transaction completion facts', () => {
  it('canonicalizes deterministic evidence-bound content and verifies its hash', () => {
    const facts = transactionCompletionFactsForTest();
    expect(validateTransactionCompletionFacts(facts)).toEqual([]);
    const reparsed = parseTransactionCompletionFactsJson(JSON.stringify(facts));
    expect(reparsed.canonicalJsonSha256).toBe(facts.canonicalJsonSha256);
    expect(validateTransactionCompletionFacts(reparsed)).toEqual([]);
  });

  it('rejects unknown placeholders, contradictory mileage terms, and undocumented pass-through routing', () => {
    const facts = transactionCompletionFactsForTest();
    const contradictory = buildTransactionCompletionFacts({
      ...facts,
      mileageLimitation: { type: 'none', terms: 'contradictory terms' },
      paymentRouting: { ...facts.paymentRouting, equipmentPaymentMethod: 'authorized_settlement_pass_through', equipmentPassThroughEvidenceReference: null },
      equipmentCondition: { ...facts.equipmentCondition, knownDefectsOrDeferredMaintenance: 'unknown' }
    });
    const errors = validateTransactionCompletionFacts(contradictory).join('\n');
    expect(errors).toContain('must be null when type is none');
    expect(errors).toContain('equipmentPassThroughEvidenceReference is required');
    expect(errors).toContain('contains a placeholder, unknown, or uncontrolled completion token');
  });

  it('rejects pending dispute decisions and missing accelerated termination decisions', () => {
    const facts = transactionCompletionFactsForTest();
    const pending = transactionCompletionFactsForTest({
      terminationAndDisputeDecisions: {
        ...facts.terminationAndDisputeDecisions,
        disputeForumArbitrationFeeTerms: 'pending counsel review'
      }
    });
    expect(validateTransactionCompletionFacts(pending).join('\n')).toContain('must be a completed written legal/business decision');

    const missingTermination = transactionCompletionFactsForTest({
      terminationAndDisputeDecisions: {
        ...facts.terminationAndDisputeDecisions,
        acceleratedEarlyTerminationNoticeMonths: null
      }
    });
    expect(validateContractTransactionPayload(baseCanonicalContractPayload({ transactionCompletionFacts: missingTermination })).join('\n')).toContain('acceleratedEarlyTerminationNoticeMonths is required for accelerated lease-purchase generation');
    expect(validateContractTransactionPayload(baseCanonicalContractPayload({ jurisdiction: 'Indiana state courts' })).join('\n')).toContain('jurisdiction must exactly appear in the evidence-bound disputeForumArbitrationFeeTerms decision text');
  });

  it('rejects impossible driver-cost scenarios in the transaction payload', () => {
    const impossible = transactionCompletionFactsForTest({
      driverCostDisclosureScenario: {
        assumedEarlyExitWeek: 105,
        assumedReserveEscrowBalanceCents: 0,
        scenarioExplanation: 'illustrative signing-date model only with an impossible week for negative-path validation'
      }
    });
    const errors = validateContractTransactionPayload(baseCanonicalContractPayload({ transactionCompletionFacts: impossible })).join('\n');
    expect(errors).toContain('assumedEarlyExitWeek must not exceed the transaction maximum/payment week count');
  });
});
