import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileSignature, LockKeyhole, ShieldAlert } from 'lucide-react';
import { requireContractorContext } from '@/lib/auth/guard';
import { completeSyntheticSigningAction, declineSyntheticSigningAction } from '@/lib/actions/legal-workflow';
import { signingOperatorMessage } from '@/lib/legal-workflow/signing-action-errors';
import { withDbContext } from '@/lib/db';
import { buttonClass, Card, inputClass, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { isUuid } from '@/lib/uuid';
import { PermissionRefusalBanner } from '@/components/permission-refusal-banner';

export default async function SyntheticSigningSessionPage({ params, searchParams }: { params: Promise<{ sessionId: string }>; searchParams: Promise<{ signing_error?: string; permission_error?: string }> }) {
  const [{ sessionId }, query] = await Promise.all([params, searchParams]);
  const signingErrorMessage = signingOperatorMessage(query.signing_error);
  const intentInvalid = query.signing_error === 'signature-intent-required';
  const inputInvalid = query.signing_error === 'signing-input-invalid';
  const errorAssociation = signingErrorMessage ? 'signing-error-feedback' : undefined;
  const context = await requireContractorContext('legal.workflow.read_self');
  if (!isUuid(sessionId)) notFound();
  const data = await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId: context.contractorId }, async (db) => {
    const session = await db.query<{ id: string; status: string; expires_at: string; signature_envelope_id: string; recipient_status: string; expired: boolean }>(
      `select ess.id,ess.status,ess.expires_at::text,ess.signature_envelope_id,ser.status recipient_status,(ess.expires_at<=now()) expired
         from embedded_signing_sessions ess
         join signature_envelope_recipients ser on ser.id=ess.signature_envelope_recipient_id and ser.organization_id=ess.organization_id
        where ess.organization_id=$1 and ess.id=$2 and ess.contractor_id=$3`,
      [context.organizationId, sessionId, context.contractorId]
    );
    if (!session.rows[0]) return null;
    const documents = await db.query<{ document_identifier: string; title: string; document_hash: string }>(
      `select me.document_identifier,me.title,sed.document_hash
         from signature_envelope_documents sed
         join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
         join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where sed.organization_id=$1 and sed.signature_envelope_id=$2
        order by me.document_identifier`,
      [context.organizationId, session.rows[0].signature_envelope_id]
    );
    const recipients = await db.query<{ recipient_role: string; full_name: string; status: string }>(
      `select recipient_role,full_name,status from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 order by signing_order,recipient_role`,
      [context.organizationId, session.rows[0].signature_envelope_id]
    );
    return { session: session.rows[0], documents: documents.rows, recipients: recipients.rows };
  });
  if (!data) notFound();
  const expired = data.session.expired;

  return <main className="min-h-screen p-4 md:p-8">
    <div className="mx-auto max-w-4xl space-y-6">
      <PermissionRefusalBanner errorKey={query.permission_error} className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><Pill tone="amber">synthetic nonbinding signing simulation</Pill><h1 className="mt-3 text-3xl font-bold">Review and sign package</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">This mobile-first ceremony validates lifecycle evidence only. It is not production execution, not provider evidence and not legal approval.</p></div>
        <Link href="/portal/agreements" className={secondaryButtonClass}><ArrowLeft className="h-4 w-4" />Back to agreements</Link>
      </div>

      {signingErrorMessage ? <p id="signing-error-feedback" role="alert" aria-live="assertive" className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{signingErrorMessage}</p> : null}

      <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
        <div className="flex items-start gap-3"><ShieldAlert className="mt-1 h-5 w-5 text-warning" /><div><h2 className="font-bold">Read before signing</h2><p className="mt-2 text-sm leading-6 text-muted">Your typed name and checkboxes are evidence only for this exact synthetic package. Login, account creation, unrelated clicks, stored signature images, management actions and AI output are not signatures. This simulation does not create real signed PDF bytes.</p></div></div>
      </section>

      <Card title="Documents in this exact package" subtitle="Hashes identify the immutable generated synthetic artifacts being acknowledged.">
        <div className="grid gap-3">
          {data.documents.map((document) => <div key={document.document_identifier} className="rounded-xl border border-border bg-panel/60 p-4">
            <div className="flex items-start gap-3"><FileSignature className="mt-1 h-5 w-5 text-primary" /><div className="min-w-0"><div className="font-bold">{document.document_identifier} — {document.title}</div><div className="mt-1 break-all font-mono text-xs text-muted">sha256 {document.document_hash}</div></div></div>
          </div>)}
        </div>
      </Card>

      <Card title="Required signers" subtitle="The package does not complete until every required recipient signs.">
        <div className="grid gap-2 sm:grid-cols-2">
          {data.recipients.map((recipient) => <div key={`${recipient.recipient_role}-${recipient.full_name}`} className="flex items-center justify-between rounded-xl border border-border bg-panel/60 p-3"><span><strong>{recipient.recipient_role.replaceAll('_', ' ')}</strong><br /><span className="text-xs text-muted">{recipient.full_name}</span></span><Pill tone={recipient.status === 'signed' ? 'green' : 'amber'}>{recipient.status}</Pill></div>)}
        </div>
      </Card>

      <Card title="Decline this package" subtitle="Declining is an explicit lifecycle outcome. It does not correct or waive any required document; management must review the reason and issue a corrected package if appropriate.">
        <form action={declineSyntheticSigningAction} className="grid gap-3">
          <input type="hidden" name="embeddedSigningSessionId" value={data.session.id} />
          <label className="grid gap-2 text-sm font-semibold">Reason for declining<textarea name="declineReason" required minLength={5} rows={3} className={inputClass} placeholder="Explain what is wrong or why you decline this synthetic package" aria-invalid={inputInvalid || undefined} aria-describedby={inputInvalid ? errorAssociation : undefined} /></label>
          <div><button type="submit" className={secondaryButtonClass}>Decline package</button></div>
        </form>
      </Card>

      <Card title="Final package-specific signature act" subtitle={`Session expires ${data.session.expires_at.slice(0, 19).replace('T', ' ')}.`}>
        {expired || !['created','opened'].includes(data.session.status) ? <div className="flex items-start gap-3 text-sm text-muted"><LockKeyhole className="mt-1 h-5 w-5 text-danger" />This signing session is expired or no longer active. Return to Agreements and request a corrected package if needed.</div> : <form action={completeSyntheticSigningAction} className="grid gap-4">
          <input type="hidden" name="embeddedSigningSessionId" value={data.session.id} />
          <label className="grid gap-2 text-sm font-semibold">Type your legal name exactly as in the package intent<input name="typedLegalName" required minLength={2} className={inputClass} autoComplete="name" aria-invalid={inputInvalid || undefined} aria-describedby={inputInvalid ? errorAssociation : undefined} /></label>
          <label className="flex items-start gap-3 text-sm leading-6"><input name="signatureIntent" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I affirmatively intend to sign every document listed in this exact synthetic package.</label>
          <label className="flex items-start gap-3 text-sm leading-6"><input name="identityAssertion" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I affirm that I am the authorized signer for this synthetic contractor profile.</label>
          <div><button type="submit" className={buttonClass}>Sign synthetic package</button></div>
        </form>}
      </Card>
    </div>
  </main>;
}
