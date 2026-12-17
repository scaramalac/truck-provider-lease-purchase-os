import PDFDocument from 'pdfkit';
import JSZip from 'jszip';
import { pdfBoldFont, pdfRegularFont } from '@/lib/pdf-fonts';
import { formatCents } from '@/lib/lifecycle';
import type { PerformanceProfitabilityRow } from '@/lib/performance/financial-correlation';

function csvEscape(value: unknown) {
  const raw = String(value ?? '');
  const text = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function performanceRowsToCsv(rows: PerformanceProfitabilityRow[]) {
  const header = ['contractor','period_end','rolling_average_score','periods_included','grade','rating_status','coverage_percent','safety_score','productivity_score','compliance_score','violation_count','loaded_rpm','gross_linehaul_cents','net_settlement_cents','repair_cost_cents','overdue_cents','title_transfers','boundary'].map(csvEscape).join(',');
  const body = rows.map((row) => [
    row.legalName,row.periodEnd,row.finalScore ?? '',row.periodsIncluded,row.grade ?? '',row.ratingStatus,row.coveragePercent,row.safetyScore ?? '',row.productivityScore ?? '',row.complianceScore ?? '',row.violationCount,row.loadedRpm ?? '',row.grossLinehaulCents,row.netSettlementCents,row.repairCostCents,row.overdueCents,row.titleTransfers,'synthetic association only; no automated adverse action'
  ].map(csvEscape).join(',')).join('\n');
  return `${header}\n${body}${body ? '\n' : ''}`;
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

export async function performanceRowsToXlsx(rows: PerformanceProfitabilityRow[]) {
  const headers = ['Contractor','Period end','Rolling average score','Periods included','Grade','Rating status','Coverage %','Safety score','Productivity score','Compliance score','Violation count','Loaded RPM','Gross freight cents','Net settlement cents','Repair cost cents','Overdue cents','Title transfers','Boundary'];
  const matrix = [headers, ...rows.map((row) => [row.legalName,row.periodEnd,row.finalScore ?? '',row.periodsIncluded,row.grade ?? '',row.ratingStatus,row.coveragePercent,row.safetyScore ?? '',row.productivityScore ?? '',row.complianceScore ?? '',row.violationCount,row.loadedRpm ?? '',row.grossLinehaulCents,row.netSettlementCents,row.repairCostCents,row.overdueCents,row.titleTransfers,'synthetic association only; no automated adverse action'])];
  const sheetRows = matrix.map((row, rowIndex) => `<row r="${rowIndex + 1}">${row.map((value, cellIndex) => {
    const reference = `${columnName(cellIndex)}${rowIndex + 1}`;
    return typeof value === 'number' ? `<c r="${reference}"><v>${value}</v></c>` : `<c r="${reference}" t="inlineStr"><is><t>${xml(value)}</t></is></c>`;
  }).join('')}</row>`).join('');
  const zip = new JSZip();
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.file('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Performance analytics" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  zip.file('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  zip.file('xl/worksheets/sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheetRows}</sheetData></worksheet>`);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

export async function performanceRowsToPdf(rows: PerformanceProfitabilityRow[]) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'letter', layout: 'landscape', font: pdfRegularFont, margins: { top: 42, bottom: 42, left: 42, right: 42 } });
    const chunks: Buffer[] = [];
    let outputBytes = 0;
    doc.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > 2 * 1024 * 1024) reject(new Error('Performance PDF exceeded output safety limit'));
      chunks.push(chunk);
    });
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.font(pdfBoldFont).fontSize(17).text('Truck Provider Lease-Purchase OS — Synthetic Performance Profitability Report', { align: 'center' });
    doc.moveDown(0.7);
    doc.font(pdfRegularFont).fontSize(9).text('Synthetic development output only. These associations are not FMCSA/CSA/SMS/government/insurance ratings, causal proof, credit underwriting, legal advice, or authorization for termination, repossession, compensation withholding or any other automated adverse action.');
    doc.moveDown();
    const gross = rows.reduce((sum,row) => sum + row.grossLinehaulCents,0);
    const net = rows.reduce((sum,row) => sum + row.netSettlementCents,0);
    const repair = rows.reduce((sum,row) => sum + row.repairCostCents,0);
    doc.font(pdfBoldFont).fontSize(11).text(`Fleet evidence: ${rows.length} contractor-business subjects · gross ${formatCents(gross)} · net settlement ${formatCents(net)} · attributable repair cost ${formatCents(repair)}`);
    doc.moveDown();
    doc.font(pdfBoldFont).fontSize(10).text('Rolling 12-month contractor rows (first 24)');
    doc.moveDown(0.4);
    for (const row of rows.slice(0,24)) {
      doc.font(pdfRegularFont).fontSize(8).text(`${row.legalName} — rolling-average score ${row.finalScore?.toFixed(1) ?? 'insufficient'} (${row.grade ?? '—'}, ${row.ratingStatus}); coverage ${row.coveragePercent.toFixed(0)}%; gross ${formatCents(row.grossLinehaulCents)}; net ${formatCents(row.netSettlementCents)}; repairs ${formatCents(row.repairCostCents)}; violations ${row.violationCount}; loaded RPM ${row.loadedRpm?.toFixed(2) ?? 'insufficient'}; overdue ${formatCents(row.overdueCents)}.`, { width: 700 });
      doc.moveDown(0.25);
    }
    if (rows.length > 24) doc.text(`Additional rows omitted from PDF summary; use CSV/XLSX for the complete synthetic export.`);
    doc.moveDown();
    doc.font(pdfBoldFont).text('Mandatory boundary');
    doc.font(pdfRegularFont).text('Scores require human review, evidence validation and protected-process controls. Missing data is not clean performance. Revenue cannot offset safety ceilings. Disputes, deferrals, protected refusals and carrier/system-caused failures are excluded or reviewed before scoring.');
    doc.end();
  });
}
