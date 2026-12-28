import { redirect } from 'next/navigation';
import { withDbContext } from '@/lib/db';
import { isUuidString } from '@/lib/validation-guards';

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
  // permission-structural species (apw2-canon merge composition): the refusal names a missing
  // permission axis. the operator-recovery texture: this is not a transient failure -- the
  // acting principal's role genuinely does not carry the required permission, so retrying
  // identically refuses identically; the recovery path is a principal whose role holds the
  // named permission. server-minted fixed composition, never client-echoed interpolation.
  if (/lacks (the )?[a-z.]*permission/.test(rawMessage) || /requires the [a-z.]+ permission/.test(rawMessage)) {
    return `${rawMessage}. This is a structural permission boundary, not a transient failure: repeating the same action as the same principal will refuse identically. The recovery path is for a principal whose role carries the named permission to perform this step.`;
  }
  return rawMessage;
}

// Conversion at the action boundary: enforcement errors become the codebase's established
// graceful-error idiom (redirect rendered as an in-context banner by the surface). The control
// message is transported through the server-verified flash store (directive
// server-verified-flash-2026-12-28 + AMENDMENT 1): the message is inserted post-rollback in a
// fresh transaction via the exclusive security-definer write path — actor derived from the
// authenticated database context, never caller-supplied — and the redirect carries only the
// opaque flash id. Consumers verify uuid-shape + organization + actor + expiry + surface-match
// before rendering; rendering therefore requires the database to genuinely hold the row, and
// param fabrication yields nothing. If the flash insert itself fails (a control-plane fault under which any database-dependent
// rendering is unavailable), the redirect carries the keyed fault-independent literal
// enforcement-notice-unavailable — silence is not success: the operator must receive notice
// that a refusal occurred even when its detail cannot be recorded (D1 adjudication
// 2026-12-28). The key asserts nothing about success or object state, so param fabrication
// of it launders nothing. Keyed-literal error params are unaffected by this transport.
// Non-enforcement errors rethrow untouched — converting them would launder genuine defects
// into plausible-looking control messages. redirect() throws NEXT_REDIRECT, which propagates
// correctly out of the calling catch block because nothing downstream re-catches it.
export async function redirectOnEnforcementError(
  error: unknown,
  basePath: string,
  actorContext?: { actorType: 'management' | 'contractor'; organizationId: string; userId: string; contractorId?: string | null }
): Promise<never> {
  if (isDbEnforcementError(error)) {
    let flashId: string | null = null;
    if (actorContext) {
      try {
        flashId = await withDbContext(
          { actorType: actorContext.actorType, organizationId: actorContext.organizationId, contractorId: actorContext.contractorId ?? null, userId: actorContext.userId },
          async (db) => {
            const inserted = await db.query<{ id: string }>(`select public.record_enforcement_flash($1, $2, $3) as id`, [actorContext.organizationId, basePath, enforcementUserMessage(error.message as string)]);
            return inserted.rows[0]!.id;
          }
        );
      } catch {
        flashId = null;
      }
    }
    const sep = basePath.includes('?') ? '&' : '?';
    redirect(flashId ? `${basePath}${sep}flash=${encodeURIComponent(flashId)}` : `${basePath}${sep}error=enforcement-notice-unavailable`);
  }
  throw error;
}

// Consumer-side verification (A4 surface-match + actor binding + expiry): returns the verified
// control message only when the database genuinely holds a flash row minted for this actor, in
// this organization, on this surface, within the TTL. Anything else renders nothing.
export async function consumeEnforcementFlash(
  flashRef: string | null,
  surface: string,
  context: { actorType: 'management' | 'contractor'; organizationId: string; userId: string; contractorId?: string | null }
): Promise<string | null> {
  if (!flashRef || !isUuidString(flashRef)) return null;
  try {
    return await withDbContext(
      { actorType: context.actorType, organizationId: context.organizationId, contractorId: context.contractorId ?? null, userId: context.userId },
      async (db) => {
        const found = await db.query<{ control_message: string }>(
          `select control_message from enforcement_flashes where id=$1 and organization_id=$2 and actor_user_id=$3 and surface=$4 and created_at > now() - interval '5 minutes' limit 1`,
          [flashRef, context.organizationId, context.userId, surface]
        );
        return found.rows[0]?.control_message ?? null;
      }
    );
  } catch {
    return null;
  }
}
