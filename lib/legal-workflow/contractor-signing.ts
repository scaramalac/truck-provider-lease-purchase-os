import type { PoolClient } from 'pg';
import { sha256Hex, SyntheticSignatureProviderAdapter } from './signature-provider';

type Db = Pick<PoolClient, 'query'>;

function userAgentHash(userAgent?: string | null) {
  return userAgent ? sha256Hex(userAgent) : null;
}

export async function recordContractorElectronicConsent(db: Db, input: {
  consentDocumentVersion: string;
  typedLegalName: string;
  affirmativeConsent: boolean;
  affirmativeIntent: boolean;
  identityAssertion: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const result = await db.query<{ id: string }>(
    `select public.legal_record_contractor_consent($1,$2,$3,$4,$5,$6,$7) as id`,
    [
      input.typedLegalName,
      input.consentDocumentVersion,
      input.affirmativeConsent,
      input.affirmativeIntent,
      input.identityAssertion,
      Boolean(input.ipAddress),
      userAgentHash(input.userAgent)
    ]
  );
  return result.rows[0]!.id;
}

export async function withdrawContractorElectronicConsent(db: Db, input: {
  consentDocumentVersion: string;
  typedLegalName: string;
  affirmativeWithdrawal: boolean;
  identityAssertion: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const result = await db.query<{ id: string }>(
    `select public.legal_withdraw_contractor_consent($1,$2,$3,$4,$5,$6) as id`,
    [
      input.typedLegalName,
      input.consentDocumentVersion,
      input.affirmativeWithdrawal,
      input.identityAssertion,
      Boolean(input.ipAddress),
      userAgentHash(input.userAgent)
    ]
  );
  return result.rows[0]!.id;
}

export async function beginContractorEmbeddedSigning(db: Db, input: {
  signatureEnvelopeRecipientId: string;
  typedLegalName: string;
  affirmativePackageIntent: boolean;
  identityAssertion: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresMinutes?: number;
}) {
  const result = await db.query<{ result: { embeddedSigningSessionId: string; expiresAt: string; syntheticPath: string } }>(
    `select public.legal_begin_contractor_embedded_signing($1,$2,$3,$4,$5,$6,$7) as result`,
    [
      input.signatureEnvelopeRecipientId,
      input.typedLegalName,
      input.affirmativePackageIntent,
      input.identityAssertion,
      Boolean(input.ipAddress),
      userAgentHash(input.userAgent),
      input.expiresMinutes ?? 20
    ]
  );
  return result.rows[0]!.result;
}

export async function completeContractorEmbeddedSigning(db: Db, input: {
  embeddedSigningSessionId: string;
  typedLegalName: string;
  affirmativeSignatureIntent: boolean;
  identityAssertion: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const result = await db.query<{ result: { completed: boolean; signatureEnvelopeId: string; providerEnvelopeId: string | null } }>(
    `select public.legal_complete_contractor_embedded_signing($1,$2,$3,$4,$5,$6) as result`,
    [
      input.embeddedSigningSessionId,
      input.typedLegalName,
      input.affirmativeSignatureIntent,
      input.identityAssertion,
      Boolean(input.ipAddress),
      userAgentHash(input.userAgent)
    ]
  );
  const completion = result.rows[0]!.result;
  if (completion.completed && completion.providerEnvelopeId) {
    new SyntheticSignatureProviderAdapter().markSyntheticEnvelopeCompleted(completion.providerEnvelopeId);
  }
  return completion;
}

export async function declineContractorEmbeddedSigning(db: Db, input: {
  embeddedSigningSessionId: string;
  declineReason: string;
}) {
  const result = await db.query<{ result: { declined: boolean } }>(
    `select public.legal_decline_contractor_embedded_signing($1,$2) as result`,
    [input.embeddedSigningSessionId, input.declineReason]
  );
  return result.rows[0]!.result;
}
