import { redirect } from 'next/navigation';

// Database-raised enforcement errors (RAISE EXCEPTION in triggers and functions) surface
// from node-pg with error code P0001 — the user-defined raise_exception SQLSTATE. That single
// discriminant covers the entire enforcement genus (578 distinct control messages schema-wide)
// while excluding constraint violations (23xxx), internal errors, and application-thrown
// Error objects, which are not enforcement controls and must not be rendered as if they were.
type PgErrorShape = { code?: string; message?: string };

export function isDbEnforcementError(error: unknown): error is PgErrorShape {
  if (!error || typeof error !== 'object') return false;
  const code = (error as PgErrorShape).code;
  const message = (error as PgErrorShape).message;
  return code === 'P0001' && typeof message === 'string' && message.length > 0;
}

// The control's own message is the honest payload — it already names why the action is
// forbidden in control language. The user-facing composition adds the operational recovery
// path for the separation-of-duties species (the routine operational mistake class: a
// preparer attempting their own approval/post), which is the genus where WHY is not
// self-evident from the message alone. Everything else renders the control message verbatim —
// paraphrasing enforcement language risks diluting compliance-grade precision.
export function enforcementUserMessage(rawMessage: string): string {
  if (rawMessage.startsWith('separation of duties violation:')) {
    return `${rawMessage}. This control protects the integrity of the financial record: the person who prepared or approved this work cannot also complete the next step. Ask a different authorized principal to perform this action.`;
  }
  return rawMessage;
}

// Conversion at the action boundary: enforcement errors become the codebase's established
// graceful-error idiom (redirect with error param, rendered as an in-context banner by the
// surface). Non-enforcement errors rethrow untouched — converting them would launder genuine
// defects into plausible-looking control messages. redirect() throws NEXT_REDIRECT, which
// propagates correctly out of the calling catch block because nothing downstream re-catches it.
export function redirectOnEnforcementError(error: unknown, basePath: string): never {
  if (isDbEnforcementError(error)) {
    redirect(`${basePath}${basePath.includes('?') ? '&' : '?'}error=${encodeURIComponent(enforcementUserMessage(error.message as string))}`);
  }
  throw error;
}
