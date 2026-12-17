import PDFDocument from 'pdfkit';
import JSZip from 'jszip';
import type { PoolClient } from 'pg';
import { pdfBoldFont, pdfRegularFont } from '@/lib/pdf-fonts';

export type LegalReportType = 'inventory' | 'dependency_matrix' | 'readiness' | 'audit';
export type LegalReportFormat = 'csv' | 'xlsx' | 'pdf';
export type LegalReportRow = Record<string, string | number | boolean | null>;

const reportTitles: Record<LegalReportType, string> = {
  inventory: 'Legal document inventory',
  dependency_matrix: 'Legal dependency matrix',
  readiness: 'Contractor legal readiness',
  audit: 'Legal lifecycle audit'
};

function csvEscape(value: unknown) {
  const raw = String(value ?? '');
  const text = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function xml(value: unknown) {
  return String(value ?? '').replace(/[<>&'"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char]!);
}

function columnName(index: number) {
  let value = index + 1;
  let output = '';
  while (value > 0) {
    const remainder = (value - 1) % 26;
    output = String.fromCharCode(65 + remainder) + output;
    value = Math.floor((value - 1) / 26);
  }
  return output;
}

export function legalRowsToCsv(rows: LegalReportRow[]) {
  const keys = Object.keys(rows[0] ?? { empty_export: '' });
  const header = keys.map(csvEscape).join(',');
  const body = rows.map((row) => keys.map((key) => csvEscape(row[key])).join(',')).join('\n');
  return `${header}\n${body}${body ? '\n' : ''}`;
}

export async function legalRowsToXlsx(rows: LegalReportRow[], sheetName: string) {
  const keys = Object.keys(rows[0] ?? { empty_export: '' });
  const matrix = [keys, ...rows.map((row) => keys.map((key) => row[key]))];
  const sheetRows = matrix.map((row, rowIndex) => `<row r="${rowIndex + 1}">${row.map((value, cellIndex) => {
    const reference = `${columnName(cellIndex)}${rowIndex + 1}`;
    return typeof value === 'number' ? `<c r="${reference}"><v>${value}</v></c>` : `<c r="${reference}" t="inlineStr"><is><t>${xml(value)}</t></is></c>`;
  }).join('')}</row>`).join('');
  const safeSheetName = sheetName.replace(/[\\/?*\[\]:]/g, ' ').slice(0, 31) || 'Legal export';
  const zip = new JSZip();
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(safeSheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  zip.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  zip.file('xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

export async function legalRowsToPdf(rows: LegalReportRow[], reportType: LegalReportType) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'letter', layout: 'landscape', font: pdfRegularFont, margins: { top: 42, bottom: 42, left: 42, right: 42 } });
    const chunks: Buffer[] = [];
    let outputBytes = 0;
    doc.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > 2 * 1024 * 1024) reject(new Error('legal export PDF exceeded output safety limit'));
      chunks.push(chunk);
    });
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.font(pdfBoldFont).fontSize(17).text(`Truck Provider Lease-Purchase OS — ${reportTitles[reportType]}`, { align: 'center' });
    doc.moveDown(0.7);
    doc.font(pdfRegularFont).fontSize(9).text('Synthetic compliance operations export only. This is not attorney approval, legal compliance certification, production signature evidence or authorization to execute/activate anything. Missing facts and missing documents remain blockers.');
    doc.moveDown();
    doc.font(pdfBoldFont).fontSize(11).text(`${rows.length} rows exported`);
    doc.moveDown();
    const keys = Object.keys(rows[0] ?? { empty_export: '' });
    for (const row of rows.slice(0, 32)) {
      const line = keys.slice(0, 7).map((key) => `${key}: ${row[key] ?? '—'}`).join(' · ');
      doc.font(pdfRegularFont).fontSize(7.5).text(line, { width: 700 });
      doc.moveDown(0.22);
    }
    if (rows.length > 32) doc.text('Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.');
    doc.end();
  });
}

async function inventoryRows(db: Pick<PoolClient, 'query'>, organizationId: string): Promise<LegalReportRow[]> {
  const result = await db.query<LegalReportRow>(
    `select document_identifier,title,category,lifecycle_stage,required_status,signature_requirement,electronic_signature_eligibility,execution_blocking_effect,
      dependencies::text dependencies,blocking_exceptions::text blocking_exceptions,approval_status::text approval_status,
      'synthetic nonproduction export; no legal approval represented' boundary
       from legal_document_manifest_entries where organization_id=$1 order by document_identifier`,
    [organizationId]
  );
  return result.rows;
}

async function dependencyRows(db: Pick<PoolClient, 'query'>, organizationId: string): Promise<LegalReportRow[]> {
  const result = await db.query<LegalReportRow>(
    `select me.document_identifier,coalesce(dep.document_identifier,'') depends_on_document_identifier,coalesce(dr.external_reference,'') external_reference,dr.dependency_type,dr.required,
      'synthetic nonproduction export; dependency presence does not prove execution readiness' boundary
       from legal_document_dependency_rules dr
       join legal_document_manifest_entries me on me.id=dr.manifest_entry_id and me.organization_id=dr.organization_id
       left join legal_document_manifest_entries dep on dep.id=dr.depends_on_manifest_entry_id and dep.organization_id=dr.organization_id
      where dr.organization_id=$1 order by me.document_identifier,dep.document_identifier,dr.external_reference`,
    [organizationId]
  );
  return result.rows;
}

async function readinessRows(db: Pick<PoolClient, 'query'>, organizationId: string): Promise<LegalReportRow[]> {
  const result = await db.query<LegalReportRow>(
    `select c.legal_name contractor,wi.id::text workflow_instance_id,wi.status workflow_status,wi.current_stage,me.document_identifier,me.title,rdi.requirement_status,rdi.state,rdi.execution_blocked,
      rdi.blocking_exceptions::text blocking_exceptions,coalesce(rdi.not_applicable_reason,'') not_applicable_reason,rdi.updated_at::text updated_at,
      'synthetic nonproduction export; execution remains blocked unless separately approved by counsel/management/provider controls' boundary
       from legal_required_document_instances rdi
       join legal_workflow_instances wi on wi.id=rdi.workflow_instance_id and wi.organization_id=rdi.organization_id
       join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id
       join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
      where rdi.organization_id=$1 order by c.legal_name,me.document_identifier`,
    [organizationId]
  );
  return result.rows;
}

async function auditRows(db: Pick<PoolClient, 'query'>, organizationId: string): Promise<LegalReportRow[]> {
  const result = await db.query<LegalReportRow>(
    `with scoped_events as materialized (
       select e.id,e.workflow_instance_id,e.organization_id,e.event_type,e.actor_type,e.created_at,e.event_payload
         from legal_workflow_events e
        where e.organization_id=$1
        order by e.created_at desc,e.id desc
        limit 5000
     )
     select c.legal_name contractor,wi.id::text workflow_instance_id,e.event_type,e.actor_type,e.created_at::text,left(e.event_payload::text,1000) event_payload_excerpt,
      'synthetic nonproduction audit export; event presence does not prove legal approval' boundary
       from scoped_events e
       join legal_workflow_instances wi on wi.id=e.workflow_instance_id and wi.organization_id=e.organization_id
       join contractors c on c.id=wi.contractor_id and c.organization_id=wi.organization_id
      order by e.created_at desc,e.id desc`,
    [organizationId]
  );
  return result.rows;
}

export async function getLegalReportRows(db: Pick<PoolClient, 'query'>, organizationId: string, reportType: LegalReportType) {
  if (reportType === 'inventory') return inventoryRows(db, organizationId);
  if (reportType === 'dependency_matrix') return dependencyRows(db, organizationId);
  if (reportType === 'readiness') return readinessRows(db, organizationId);
  return auditRows(db, organizationId);
}

export function legalReportTitle(reportType: LegalReportType) {
  return reportTitles[reportType];
}
