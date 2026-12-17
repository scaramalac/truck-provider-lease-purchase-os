import { randomUUID } from 'node:crypto';
import { uploadDocumentAction } from '@/lib/actions/documents';
import { buttonClass, Field, inputClass } from '@/components/ui/primitives';

export function DocumentUploadForm({ contractors }: { contractors: { id: string; legal_name: string }[] }) {
  return <form action={uploadDocumentAction} className="space-y-4">
    <input type="hidden" name="idempotencyKey" value={randomUUID()} />
    <div className="grid gap-4 md:grid-cols-3">
      <Field label="Document file"><input className={inputClass} type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.txt" required /></Field>
      <Field label="Contractor"><select className={inputClass} name="contractorId"><option value="">Organization document</option>{contractors.map((contractor) => <option key={contractor.id} value={contractor.id}>{contractor.legal_name}</option>)}</select></Field>
      <Field label="Classification"><select className={inputClass} name="classification"><option value="internal">Internal</option><option value="confidential">Confidential</option><option value="restricted">Restricted</option><option value="public">Approved public blank copy</option></select></Field>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <label className="flex items-start gap-2 rounded-xl border border-border p-3 text-sm"><input className="mt-1" type="checkbox" name="contractorVisible" value="true" /><span><span className="font-semibold">Share with selected contractor</span><span className="block text-xs text-muted">Contractors cannot see contractor-linked internal, confidential, restricted, or legal-hold material unless this explicit sharing control is selected.</span></span></label>
      <Field label="Shared purpose required when visible"><input className={inputClass} name="contractorSharedPurpose" maxLength={500} placeholder="Example: contractor copy of received evidence" /></Field>
    </div>
    <button className={buttonClass} type="submit">Upload private document</button>
    <p className="text-xs text-muted">Maximum 20 MB. Local development stores encrypted-at-rest only if the host volume is encrypted; production object storage and malware quarantine are not yet configured. Scanning is a synthetic development heuristic, not production malware validation. If submission is uncertain, retry with the browser retry/back action so the original one-time request key is reused; exact retries do not create a second document record.</p>
  </form>;
}
