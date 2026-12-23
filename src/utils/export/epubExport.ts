import JSZip from 'jszip';
import type { Book, Chapter, TiptapNode } from '../../types';
import { downloadBlob, sanitizeFilename } from '../download';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInlineXhtml(nodes: TiptapNode[] | undefined): string {
  if (!nodes) return '';
  return nodes
    .map((node) => {
      if (node.type === 'hardBreak') return '<br />';
      if (node.type !== 'text') return '';
      let html = escapeXml(node.text ?? '');
      for (const m of node.marks ?? []) {
        if (m.type === 'bold') html = `<strong>${html}</strong>`;
        else if (m.type === 'italic') html = `<em>${html}</em>`;
        else if (m.type === 'underline') html = `<u>${html}</u>`;
        else if (m.type === 'strike') html = `<s>${html}</s>`;
        else if (m.type === 'superscript') html = `<sup>${html}</sup>`;
        else if (m.type === 'subscript') html = `<sub>${html}</sub>`;
        else if (m.type === 'link' && m.attrs?.href) {
          html = `<a href="${escapeXml(String(m.attrs.href))}">${html}</a>`;
        }
      }
      return html;
    })
    .join('');
}

function renderBlocksXhtml(nodes: TiptapNode[] | undefined): string {
  if (!nodes) return '';
  return nodes
    .map((node) => {
      if (node.type === 'pageBreak') {
        return '<div class="page-break"></div>';
      }
      if (node.type === 'sceneBreak') {
        return '<p class="scene-break">&#10022; &#10022; &#10022;</p>';
      }
      if (node.type === 'heading') {
        const lvl = Math.min(3, Math.max(1, Number(node.attrs?.level ?? 2)));
        return `<h${lvl}>${renderInlineXhtml(node.content)}</h${lvl}>`;
      }
      if (node.type === 'blockquote') {
        return `<blockquote>${renderBlocksXhtml(node.content)}</blockquote>`;
      }
      if (node.type === 'bulletList') {
        const items = (node.content ?? [])
          .map((i) => `<li>${renderInlineXhtml(i.content?.[0]?.content)}</li>`)
          .join('');
        return `<ul>${items}</ul>`;
      }
      if (node.type === 'orderedList') {
        const items = (node.content ?? [])
          .map((i) => `<li>${renderInlineXhtml(i.content?.[0]?.content)}</li>`)
          .join('');
        return `<ol>${items}</ol>`;
      }
      const align = node.attrs?.textAlign ? ` style="text-align:${escapeXml(String(node.attrs.textAlign))}"` : '';
      return `<p${align}>${renderInlineXhtml(node.content)}</p>`;
    })
    .join('\n');
}

export async function exportBookToEpub(book: Book, chapters: Chapter[]): Promise<void> {
  const zip = new JSZip();
  const sorted = [...chapters].sort((a, b) => a.order - b.order);
  const uid = `urn:uuid:${book.id}-${Date.now()}`;

  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  zip.file(
    'META-INF/container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  zip.file(
    'OEBPS/styles.css',
    `body { font-family: Georgia, serif; line-height: 1.6; margin: 1.2em; color: #1c1917; }
h1, h2, h3 { text-align: center; font-weight: 600; }
.ch-label { text-align: center; font-size: 0.8em; letter-spacing: 0.14em; text-transform: uppercase; color: #666; margin-top: 2em; margin-bottom: 0.3em; }
.scene-break { text-align: center; margin: 1.8em 0; letter-spacing: 0.3em; }
.page-break { page-break-before: always; break-before: page; }
blockquote { margin: 1.2em 2em; font-style: italic; color: #444; }
p { margin: 0 0 0.85em 0; }`
  );

  const manifestItems: string[] = [
    '<item id="css" href="styles.css" media-type="text/css"/>',
    '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
  ];
  const spineItems: string[] = [];
  const navLinks: string[] = [];
  const ncxPoints: string[] = [];

  sorted.forEach((ch, idx) => {
    const fileName = `chapter-${idx + 1}.xhtml`;
    const id = `ch${idx + 1}`;
    manifestItems.push(
      `<item id="${id}" href="${fileName}" media-type="application/xhtml+xml"/>`
    );
    spineItems.push(`<itemref idref="${id}"/>`);
    const labelText = ch.section === 'front' ? ch.title : `${ch.label}: ${ch.title}`;
    navLinks.push(`<li><a href="${fileName}">${escapeXml(labelText)}</a></li>`);
    ncxPoints.push(
      `<navPoint id="np-${idx + 1}" playOrder="${idx + 1}">
        <navLabel><text>${escapeXml(labelText)}</text></navLabel>
        <content src="${fileName}"/>
      </navPoint>`
    );

    const headerHtml =
      ch.section === 'front'
        ? ''
        : `<p class="ch-label">${escapeXml(ch.label)}</p><h1>${escapeXml(ch.title)}</h1>`;

    zip.file(
      `OEBPS/${fileName}`,
      `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en">
<head>
  <title>${escapeXml(labelText)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
${headerHtml}
${renderBlocksXhtml(ch.content?.content)}
</body>
</html>`
    );
  });

  zip.file(
    'OEBPS/nav.xhtml',
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en">
<head><title>Table of Contents</title><link rel="stylesheet" type="text/css" href="styles.css"/></head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Contents</h1>
    <ol>${navLinks.join('\n')}</ol>
  </nav>
</body>
</html>`
  );

  zip.file(
    'OEBPS/toc.ncx',
    `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="${escapeXml(uid)}"/>
  </head>
  <docTitle><text>${escapeXml(book.title)}</text></docTitle>
  <navMap>${ncxPoints.join('\n')}</navMap>
</ncx>`
  );

  zip.file(
    'OEBPS/content.opf',
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${escapeXml(uid)}</dc:identifier>
    <dc:title>${escapeXml(book.title)}</dc:title>
    <dc:creator>${escapeXml(book.author || 'Author')}</dc:creator>
    <dc:language>en</dc:language>
    <meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</meta>
  </metadata>
  <manifest>${manifestItems.join('\n')}</manifest>
  <spine toc="ncx">${spineItems.join('\n')}</spine>
</package>`
  );

  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
  downloadBlob(blob, `${sanitizeFilename(book.title)}.epub`);
}
