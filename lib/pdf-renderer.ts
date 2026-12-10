import PDFDocument from 'pdfkit';

type Section = { heading: string; body: string };

export function renderSectionsPdf(title: string, sections: Section[]) {
  return new Promise<Buffer>((resolve, reject) => {
    const document = new PDFDocument({ size: 'letter', margins: { top: 54, bottom: 54, left: 54, right: 54 }, info: { Title: title, Author: 'Truck Provider LLC' } });
    const chunks: Buffer[] = [];
    document.on('data', (chunk: Buffer) => chunks.push(chunk));
    document.on('error', reject);
    document.on('end', () => resolve(Buffer.concat(chunks)));
    document.font('Helvetica-Bold').fontSize(16).text(title, { align: 'center' });
    document.moveDown();
    for (const section of sections) {
      document.font('Helvetica-Bold').fontSize(12).text(section.heading, { continued: false });
      document.moveDown(0.35);
      document.font('Helvetica').fontSize(9.5).text(section.body.replace(/\r/g, ''), { align: 'left', lineGap: 1.4 });
      document.moveDown();
    }
    document.end();
  });
}
