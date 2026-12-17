export type ControlledSigningErrorCode = 'no-signature-ready-documents' | 'contractor-consent-required' | 'typed-name-mismatch' | 'material-unresolved-fields' | 'canonical-artifact-verification-failed' | 'template-approval-required' | 'presentation-approval-required';

const operatorMessages: Record<ControlledSigningErrorCode, string> = {
  'no-signature-ready-documents': 'Signing package was not prepared: generate the transaction-specific signature-ready documents first, then retry. No signing package was created.',
  'contractor-consent-required': 'Signing package was not prepared: the contractor must first grant current affirmative electronic signature consent and intent in the contractor portal. No signing package was created.',
  'typed-name-mismatch': 'Signature not completed: the typed legal name must exactly match the name affirmed for this package. Correct the typed name and try again; the signing session remains active.',
  'material-unresolved-fields': 'Signing package was not prepared: material unresolved generated-document fields hard-block signing. Resolve the transaction/legal inputs or regenerate the package; only future signature/event blanks may remain. No signing package was created.',
  'canonical-artifact-verification-failed': 'Signing package was not prepared: the canonical financing-election, related-party matrix, applicability, or transaction payload evidence did not verify exactly. Correct and re-approve the canonical artifacts before retrying. No signing package was created.',
  'template-approval-required': 'Signing package was not prepared: exact template/version attorney approval evidence is missing or rejected. Record the required approval on the immutable template version before retrying; synthetic acknowledgement is not counsel approval. No signing package was created.',
  'presentation-approval-required': 'Signing package was not prepared: artifact-hash-bound business/counsel presentation approval evidence is missing for at least one generated document. Re-approve the exact generated artifact hash and template snapshot before retrying. No signing package was created.'
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : '';
}

export function controlledPrepareSigningErrorCode(error: unknown): ControlledSigningErrorCode | null {
  const message = errorMessage(error);
  if (message === 'no generated transaction-specific signature-ready documents exist for this workflow') return 'no-signature-ready-documents';
  if (message === 'current affirmative electronic signature consent and intent are required before creating a signing envelope') return 'contractor-consent-required';
  if (message.startsWith('material unresolved generated-document fields hard-block signing preparation')) return 'material-unresolved-fields';
  if (message.startsWith('artifact-hash-bound presentation approval evidence is required before signing readiness')) return 'presentation-approval-required';
  if (message.startsWith('canonical transaction payload fails signing-readiness validation') || message.includes('financing election') || message.includes('related-party matrix') || message.includes('artifact') || message.includes('package assembly') || message.includes('manifest canonical evidence') || message === 'locked canonical transaction input is required before signing readiness' || message === 'generated transaction-specific signature readiness requires a contract instance') return 'canonical-artifact-verification-failed';
  if (message.startsWith('template/version attorney approval evidence is required before signing readiness')) return 'template-approval-required';
  return null;
}

export function controlledContractorCompletionErrorCode(error: unknown): ControlledSigningErrorCode | null {
  if (errorMessage(error) === 'typed legal name does not match the package-specific intent evidence') return 'typed-name-mismatch';
  return null;
}

export function signingOperatorMessage(code: string | undefined) {
  if (!code || !Object.prototype.hasOwnProperty.call(operatorMessages, code)) return null;
  return operatorMessages[code as ControlledSigningErrorCode];
}
