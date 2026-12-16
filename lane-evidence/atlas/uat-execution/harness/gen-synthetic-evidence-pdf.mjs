// Deterministic synthetic-evidence.pdf generator for UAT-G11 manual-execution intake.
// Produces a minimal valid single-page PDF with synthetic/nonproduction markings.
// Output is byte-identical across runs - safe for hash-pinned fixture references.
//   node lane-evidence/atlas/uat-execution/harness/gen-synthetic-evidence-pdf.mjs [outputPath]
import fs from 'node:fs';

const text = 'SYNTHETIC UAT EVIDENCE DOCUMENT - nonproduction fixture, not a real execution scan';
const stream = `BT /F1 12 Tf 50 750 Td (${text}) Tj ET`;
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
  `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
];
let pdf = '%PDF-1.4\n';
const offsets = [];
objects.forEach((body, i) => {
  offsets.push(pdf.length);
  pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
});
const xrefPos = pdf.length;
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (const off of offsets) pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
const out = process.argv[2] || 'lane-evidence/atlas/uat-execution/harness/synthetic-evidence.pdf';
fs.writeFileSync(out, pdf, 'latin1');
console.log('written', out, pdf.length, 'bytes');
