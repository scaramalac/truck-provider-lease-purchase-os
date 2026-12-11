import PDFDocument from 'pdfkit';
import { pdfBoldFont, pdfRegularFont } from '@/lib/pdf-fonts';

type Section = { heading: string; body: string };

export function renderSectionsPdf(title: string, sections: Section[]) {
  return new Promise<Buffer>((resolve, reject) => {
    const document = new PDFDocument({ size: 'letter', font: pdfRegularFont, margins: { top: 54, bottom: 54, left: 54, right: 54 }, info: { Title: title, Author: 'Truck Provider LLC' } });
    const chunks: Buffer[] = [];
    document.on('data', (chunk: Buffer) => chunks.push(chunk));
    document.on('error', reject);
    document.on('end', () => resolve(Buffer.concat(chunks)));
    document.font(pdfBoldFont).fontSize(16).text(title, { align: 'center' });
    document.moveDown();
    for (const section of sections) {
      document.font(pdfBoldFont).fontSize(12).text(section.heading, { continued: false });
      document.moveDown(0.35);
      document.font(pdfRegularFont).fontSize(9.5).text(section.body.replace(/\r/g, ''), { align: 'left', lineGap: 1.4 });
      document.moveDown();
    }
    document.end();
  });
}
