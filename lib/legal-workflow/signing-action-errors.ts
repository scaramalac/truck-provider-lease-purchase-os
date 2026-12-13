export type ControlledSigningErrorCode = 'no-signature-ready-documents' | 'contractor-consent-required' | 'typed-name-mismatch';

const operatorMessages: Record<ControlledSigningErrorCode, string> = {
  'no-signature-ready-documents': 'Signing package was not prepared: generate the transaction-specific signature-ready documents first, then retry. No signing package was created.',
  'contractor-consent-required': 'Signing package was not prepared: the contractor must first grant current affirmative electronic signature consent and intent in the contractor portal. No signing package was created.',
  'typed-name-mismatch': 'Signature not completed: the typed legal name must exactly match the name affirmed for this package. Correct the typed name and try again; the signing session remains active.'
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : '';
}

export function controlledPrepareSigningErrorCode(error: unknown): ControlledSigningErrorCode | null {
  const message = errorMessage(error);
  if (message === 'no generated transaction-specific signature-ready documents exist for this workflow') return 'no-signature-ready-documents';
  if (message === 'current affirmative electronic signature consent and intent are required before creating a signing envelope') return 'contractor-consent-required';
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
