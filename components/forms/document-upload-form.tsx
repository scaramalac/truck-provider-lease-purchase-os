import { uploadDocumentAction } from '@/lib/actions/documents';
import { buttonClass, Field, inputClass } from '@/components/ui/primitives';

export function DocumentUploadForm({ contractors }: { contractors: { id: string; legal_name: string }[] }) {
  return <form action={uploadDocumentAction} className="space-y-4">
    <div className="grid gap-4 md:grid-cols-3">
      <Field label="Document file"><input className={inputClass} type="file" name="file" accept=".pdf,.png,.jpg,.jpeg,.txt" required /></Field>
      <Field label="Contractor"><select className={inputClass} name="contractorId"><option value="">Organization document</option>{contractors.map((contractor) => <option key={contractor.id} value={contractor.id}>{contractor.legal_name}</option>)}</select></Field>
      <Field label="Classification"><select className={inputClass} name="classification"><option value="internal">Internal</option><option value="confidential">Confidential</option><option value="restricted">Restricted</option><option value="public">Approved public blank copy</option></select></Field>
    </div>
    <button className={buttonClass} type="submit">Upload private document</button>
    <p className="text-xs text-muted">Maximum 20 MB. Local development stores encrypted-at-rest only if the host volume is encrypted; production object storage and malware quarantine are not yet configured.</p>
  </form>;
}
