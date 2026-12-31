
import { redirect } from 'next/navigation';

// Typed emission constructor — key-drift silence genus closure. Every signing_error
// emission must flow through this function: the type system then binds EMISSION to the
// same closed union the operator-message map is keyed over, making unmapped or unmapped-
// renamed keys uncompilable rather than silently null at the ceremony surface.
export function signingErrorRedirect(path: string, code: ControlledSigningErrorCode): never {
  redirect(`${path}?signing_error=${code}`);
}
export type ControlledSigningErrorCode = 'no-signature-ready-documents' | 'contractor-consent-required' | 'typed-name-mismatch' | 'signature-intent-required' | 'signing-input-invalid' | 'signing-readiness-blocked' | 'presentation-approval-decision-required' | 'presentation-approval-refused' | 'presentation-approval-input-invalid' | 'no-documents-awaiting-presentation-approval' | 'privileged-step-up-required' | 'step-up-invalid' | 'step-up-enrollment-missing';

const operatorMessages: Record<ControlledSigningErrorCode, string> = {
  'no-signature-ready-documents': 'Signing package was not prepared: generate the transaction-specific signature-ready documents first, then retry. No signing package was created.',
  'contractor-consent-required': 'Signing package was not prepared: the contractor must first grant current affirmative electronic signature consent and intent in the contractor portal. No signing package was created.',
  'typed-name-mismatch': 'Signature not completed: the typed legal name must exactly match the name affirmed for this package. Correct the typed name and try again; the signing session remains active.',
  'signature-intent-required': 'Signature not completed: both the signature-intent and identity-assertion acknowledgments are required evidence for this exact package. Check both boxes and try again; the signing session remains active and nothing was recorded.',
  'signing-input-invalid': 'The submitted information was incomplete or did not match the required format. Correct the entries and try again; the signing session remains active and nothing was recorded.',
  'signing-readiness-blocked': 'Signing package was not prepared: one or more generated documents still carry unresolved pre-signing material facts or legal/business decision blockers. Resolve the flagged fields through canonical transaction inputs and regenerate before retrying. No signing package was created.',
  'presentation-approval-decision-required': 'Presentation approval was not recorded: the affirmative review-and-approval acknowledgment is required evidence. No approval event or document transition was recorded.',
  'presentation-approval-refused': 'Presentation approval was refused: one or more documents still carry unresolved pre-signing material facts. Resolve the flagged fields through canonical transaction inputs and regenerate before approving. No approval event or document transition was recorded.',
  'presentation-approval-input-invalid': 'The submitted information was incomplete or did not match the required format. Correct the entries and try again; no approval event or document transition was recorded.',
  'no-documents-awaiting-presentation-approval': 'No generated documents are waiting for presentation approval in this workflow. The signature-ready documents may not have been generated yet — or they may already be approved; check the workflow state shown below before retrying. No approval event or document transition was recorded.',
  'privileged-step-up-required': 'This legal execution action requires fresh multifactor verification. Complete the verification below, then retry the action. Nothing was recorded.',
  'step-up-invalid': 'Multifactor verification failed: the code was invalid or already used. Nothing was recorded.',
  'step-up-enrollment-missing': 'Multifactor enrollment is required before privileged verification.'
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : '';
}

export function controlledPrepareSigningErrorCode(error: unknown): ControlledSigningErrorCode | null {
  const message = errorMessage(error);
  if (message.startsWith('no generated transaction-specific signature-ready documents exist for this workflow')) return 'no-signature-ready-documents';
  if (message === 'current affirmative electronic signature consent and intent are required before creating a signing envelope') return 'contractor-consent-required';
  if (message.startsWith('signing readiness blocked:')) return 'signing-readiness-blocked';
  if (message.startsWith('presentation approval refused:')) return 'presentation-approval-refused';
  if (message.startsWith('explicit affirmative presentation approval decision evidence is required')) return 'presentation-approval-decision-required';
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
