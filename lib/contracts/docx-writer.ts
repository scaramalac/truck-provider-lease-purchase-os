import JSZip from 'jszip';

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function paragraphXml(text: string, style?: 'title' | 'heading') {
  const properties = style === 'title'
    ? '<w:pPr><w:spacing w:after="240"/><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:pPr>'
    : style === 'heading'
      ? '<w:pPr><w:spacing w:before="280" w:after="120"/><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:pPr>'
      : '<w:pPr><w:spacing w:after="120"/></w:pPr>';
  return `<w:p>${properties}<w:r><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

export async function createSimpleDocx(title: string, sections: { heading: string; body: string }[]) {
  const paragraphs = [paragraphXml(title, 'title')];
  for (const section of sections) {
    paragraphs.push(paragraphXml(section.heading, 'heading'));
    for (const paragraph of section.body.split(/\n+/).map((line) => line.trim()).filter(Boolean)) {
      paragraphs.push(paragraphXml(paragraph));
    }
  }
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paragraphs.join('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>`;
  const zip = new JSZip();
  const deterministicDocumentDate = new Date(Date.UTC(2026, 0, 1));
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`, { date: deterministicDocumentDate, createFolders: false });
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`, { date: deterministicDocumentDate, createFolders: false });
  zip.file('word/document.xml', documentXml, { date: deterministicDocumentDate, createFolders: false });
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
