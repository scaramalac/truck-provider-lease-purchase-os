import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileSignature, LockKeyhole, ShieldAlert } from 'lucide-react';
import { requirePermission } from '@/lib/auth/guard';
import { completeManagementSyntheticSigningAction } from '@/lib/actions/legal-workflow';
import { signingOperatorMessage } from '@/lib/legal-workflow/signing-action-errors';
import { withDbContext } from '@/lib/db';
import { buttonClass, Card, inputClass, Pill, secondaryButtonClass } from '@/components/ui/primitives';
import { isUuid } from '@/lib/uuid';

export default async function ManagementSyntheticSigningPage({ params, searchParams }: { params: Promise<{ sessionId: string }>; searchParams: Promise<{ signing_error?: string }> }) {
  const [{ sessionId }, query] = await Promise.all([params, searchParams]);
  const signingErrorMessage = signingOperatorMessage(query.signing_error);
  const intentInvalid = query.signing_error === 'signature-intent-required';
  const inputInvalid = query.signing_error === 'signing-input-invalid';
  const errorAssociation = signingErrorMessage ? 'signing-error-feedback' : undefined;
  const context = await requirePermission('legal.signature.manage');
  if (!isUuid(sessionId)) notFound();
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const session = await db.query<{ id: string; status: string; expires_at: string; expired: boolean; signature_envelope_id: string; workflow_instance_id: string; recipient_status: string; recipient_role: string }>(
      `select ess.id,ess.status,ess.expires_at::text,(ess.expires_at<=now()) expired,ess.signature_envelope_id,se.workflow_instance_id,ser.status recipient_status,ser.recipient_role
         from embedded_signing_sessions ess
         join signature_envelope_recipients ser on ser.id=ess.signature_envelope_recipient_id and ser.organization_id=ess.organization_id
         join signature_envelopes se on se.id=ess.signature_envelope_id and se.organization_id=ess.organization_id
        where ess.organization_id=$1 and ess.id=$2 and ess.authenticated_user_id=$3`,
      [context.organizationId, sessionId, context.session.userId]
    );
    if (!session.rows[0]) return null;
    const documents = await db.query<{ document_identifier: string; title: string; document_hash: string }>(
      `select me.document_identifier,me.title,sed.document_hash
         from signature_envelope_documents sed
         join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
         join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
        where sed.organization_id=$1 and sed.signature_envelope_id=$2 order by me.document_identifier`,
      [context.organizationId, session.rows[0].signature_envelope_id]
    );
    return { session: session.rows[0], documents: documents.rows };
  });
  if (!data || data.session.recipient_role !== 'carrier') notFound();
  return <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><Pill tone="amber">synthetic management countersignature</Pill><h1 className="mt-3 text-3xl font-bold">Carrier countersignature review</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Nonbinding lifecycle validation only. This is not production execution, provider evidence or legal approval.</p></div>
      <Link href={`/legal-workflows/${data.session.workflow_instance_id}`} className={secondaryButtonClass}><ArrowLeft className="h-4 w-4" />Workflow detail</Link>
    </div>
    {signingErrorMessage ? <p id="signing-error-feedback" role="alert" aria-live="assertive" className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">{signingErrorMessage}</p> : null}
    <section className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5"><div className="flex items-start gap-3"><ShieldAlert className="mt-1 h-5 w-5 text-warning" /><p className="text-sm leading-6 text-muted">Review every listed artifact hash. Your countersignature act is package-specific, typed and identity-bound; it is valid only for the synthetic simulation.</p></div></section>
    <Card title="Package artifacts" subtitle="Immutable generated synthetic artifacts included in this exact package.">
      <div className="grid gap-3">{data.documents.map((document) => <div key={document.document_identifier} className="rounded-xl border border-border bg-panel/60 p-4"><div className="flex items-start gap-3"><FileSignature className="mt-1 h-5 w-5 text-primary" /><div className="min-w-0"><div className="font-bold">{document.document_identifier} — {document.title}</div><div className="mt-1 break-all font-mono text-xs text-muted">sha256 {document.document_hash}</div></div></div></div>)}</div>
    </Card>
    <Card title="Countersign synthetic package" subtitle={`Session expires ${data.session.expires_at.slice(0, 19).replace('T', ' ')}.`}>
      {data.session.expired || !['created','opened'].includes(data.session.status) ? <div className="flex items-start gap-3 text-sm text-muted"><LockKeyhole className="mt-1 h-5 w-5 text-danger" />This countersignature session is expired or no longer active.</div> : <form action={completeManagementSyntheticSigningAction} className="grid gap-4">
        <input type="hidden" name="embeddedSigningSessionId" value={data.session.id} />
        <input type="hidden" name="workflowInstanceId" value={data.session.workflow_instance_id} />
        <label className="grid gap-2 text-sm font-semibold">Type your legal name exactly as in the package intent<input name="typedLegalName" required minLength={2} className={inputClass} autoComplete="name" aria-invalid={inputInvalid || undefined} aria-describedby={inputInvalid ? errorAssociation : undefined} /></label>
        <label className="flex items-start gap-3 text-sm leading-6"><input name="signatureIntent" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I affirmatively intend to countersign every document in this exact synthetic package.</label>
        <label className="flex items-start gap-3 text-sm leading-6"><input name="identityAssertion" type="checkbox" required className="mt-1 h-4 w-4" aria-invalid={intentInvalid || undefined} aria-describedby={intentInvalid ? errorAssociation : undefined} />I affirm my identity and synthetic signatory authority.</label>
        <div><button type="submit" className={buttonClass}>Countersign synthetic package</button></div>
      </form>}
    </Card>
  </div>;
}
