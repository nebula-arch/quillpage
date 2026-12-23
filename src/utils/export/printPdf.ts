import { getFontCss, getTrimPreset } from '../../constants';
import type { Book, Chapter, TiptapNode } from '../../types';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInlineHtml(nodes: TiptapNode[] | undefined): string {
  if (!nodes) return '';
  return nodes
    .map((node) => {
      if (node.type === 'hardBreak') return '<br>';
      if (node.type !== 'text') return '';
      let html = esc(node.text ?? '');
      for (const m of node.marks ?? []) {
        if (m.type === 'bold') html = `<strong>${html}</strong>`;
        else if (m.type === 'italic') html = `<em>${html}</em>`;
        else if (m.type === 'underline') html = `<u>${html}</u>`;
        else if (m.type === 'strike') html = `<s>${html}</s>`;
        else if (m.type === 'superscript') html = `<sup>${html}</sup>`;
        else if (m.type === 'subscript') html = `<sub>${html}</sub>`;
        else if (m.type === 'highlight') {
          html = `<mark style="background:${esc(String(m.attrs?.color ?? '#fde68a'))}">${html}</mark>`;
        } else if (m.type === 'textStyle' && m.attrs?.color) {
          html = `<span style="color:${esc(String(m.attrs.color))}">${html}</span>`;
        }
      }
      return html;
    })
    .join('');
}

function renderBlocksHtml(nodes: TiptapNode[] | undefined, dropCap: boolean): string {
  if (!nodes) return '';
  let usedDrop = false;
  return nodes
    .map((node) => {
      if (node.type === 'pageBreak') return '<div class="page-break"></div>';
      if (node.type === 'sceneBreak') return '<div class="scene-break">✦ &nbsp; ✦ &nbsp; ✦</div>';
      if (node.type === 'horizontalRule') return '<hr>';
      if (node.type === 'heading') {
        const lvl = Math.min(3, Math.max(1, Number(node.attrs?.level ?? 2)));
        const align = node.attrs?.textAlign ? ` style="text-align:${esc(String(node.attrs.textAlign))}"` : '';
        return `<h${lvl}${align}>${renderInlineHtml(node.content)}</h${lvl}>`;
      }
      if (node.type === 'blockquote') {
        return `<blockquote>${renderBlocksHtml(node.content, false)}</blockquote>`;
      }
      if (node.type === 'bulletList') {
        return `<ul>${(node.content ?? []).map((i) => `<li>${renderInlineHtml(i.content?.[0]?.content)}</li>`).join('')}</ul>`;
      }
      if (node.type === 'orderedList') {
        return `<ol>${(node.content ?? []).map((i) => `<li>${renderInlineHtml(i.content?.[0]?.content)}</li>`).join('')}</ol>`;
      }
      const isDrop = dropCap && !usedDrop && (node.content?.length ?? 0) > 0;
      if (isDrop) usedDrop = true;
      const align = node.attrs?.textAlign ? ` style="text-align:${esc(String(node.attrs.textAlign))}"` : '';
      return `<p class="${isDrop ? 'drop-cap' : ''}"${align}>${renderInlineHtml(node.content)}</p>`;
    })
    .join('\n');
}

export function exportBookToPdfPrint(book: Book, chapters: Chapter[]): void {
  const win = window.open('', '_blank', 'width=900,height=720');
  if (!win) {
    window.print();
    return;
  }

  const trim = getTrimPreset(book.settings.trimSize);
  const fontCss = getFontCss(book.settings.fontFamily);
  const sorted = [...chapters].sort((a, b) => a.order - b.order);

  const tocHtml = book.settings.includeToc
    ? `<section class="toc-page">
        <h2>Contents</h2>
        <div class="toc-list">
          ${sorted
            .map(
              (ch) =>
                `<div class="toc-item"><span>${esc(ch.section === 'front' ? ch.title : `${ch.label}: ${ch.title}`)}</span></div>`
            )
            .join('')}
        </div>
      </section>`
    : '';

  const chaptersHtml = sorted
    .map((ch, idx) => {
      const cls = idx > 0 && (book.settings.startChaptersOnNewPage || ch.section === 'front') ? 'chapter new-page' : 'chapter';
      const header =
        ch.section === 'front'
          ? ''
          : `<div class="ch-label">${esc(ch.label)}</div><h1 class="ch-title">${esc(ch.title)}</h1>`;
      return `<section class="${cls}">${header}${renderBlocksHtml(ch.content?.content, ch.section !== 'front' && book.settings.dropCap)}</section>`;
    })
    .join('\n');

  const symLR = Number(((book.settings.marginLeftIn + book.settings.marginRightIn) / 2).toFixed(2));
  const symTB = Number(((book.settings.marginTopIn + book.settings.marginBottomIn) / 2).toFixed(2));
  // Guarantee extra vertical breathing room around running header/footer so browsers never slice a line across page breaks
  const printMarginTop = Number((symTB + (book.settings.showRunningHeaders ? 0.14 : 0)).toFixed(2));
  const printMarginBottom = Number((symTB + (book.settings.showPageNumbers ? 0.16 : 0)).toFixed(2));

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${esc(book.title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..700;1,400..700&family=Inter:wght@400;500;600&family=Lora:ital,wght@0,400..700;1,400..700&family=Merriweather:ital,wght@0,300;0,400;0,700&display=swap" rel="stylesheet">
  <style>
    @page {
      size: ${trim.widthIn}in ${trim.heightIn}in;
      margin: ${printMarginTop}in ${symLR}in ${printMarginBottom}in ${symLR}in;
      ${book.settings.showRunningHeaders ? `@top-center { content: "${esc(book.title.toUpperCase())}"; font-family: ${fontCss}; font-size: 7pt; letter-spacing: 0.16em; color: #78716c; vertical-align: bottom; padding-bottom: 0.14in; }` : ''}
      ${book.settings.showPageNumbers ? `@bottom-center { content: counter(page); font-family: ${fontCss}; font-size: 8.5pt; color: #57534e; vertical-align: top; padding-top: 0.14in; }` : ''}
    }
    @page :first {
      @top-center { content: none; }
      @bottom-center { content: none; }
    }
    * { box-sizing: border-box; }
    html, body {
      overflow: visible !important;
      height: auto !important;
    }
    body {
      font-family: ${fontCss};
      font-size: ${Math.max(10.5, Math.min(12, book.settings.fontSize * 0.65))}pt;
      line-height: ${Math.max(1.42, Math.min(1.56, book.settings.lineHeight * 0.9))};
      color: #1f1b16;
      margin: 0;
      padding: 0;
    }
    .toc-page { page-break-after: always; break-after: page; padding-top: 0; }
    .toc-page h2 { text-align: center; font-weight: 500; font-size: 13pt; margin: 0 0 0.35in; letter-spacing: 0.14em; text-transform: uppercase; }
    .toc-item { padding: 0.08in 0; border-bottom: 1px dotted #d6d3d1; font-size: 10pt; break-inside: avoid; page-break-inside: avoid; }
    .new-page { page-break-before: always; break-before: page; }
    .page-break { page-break-before: always; break-before: page; }
    .ch-label { text-align: center; font-size: 8pt; letter-spacing: 0.2em; text-transform: uppercase; color: #78716c; margin-top: 0; break-after: avoid; page-break-after: avoid; }
    .ch-title { text-align: center; font-size: 19pt; font-weight: 500; margin: 0.08in 0 0.28in; padding-bottom: 0.14in; position: relative; break-after: avoid; page-break-after: avoid; }
    .ch-title::after { content: ""; display: block; width: 0.5in; height: 1px; background: #c7c0b5; margin: 0.14in auto 0; }
    p {
      margin: 0 0 ${book.settings.firstLineIndent ? '0.08em' : '0.68em'};
      ${book.settings.firstLineIndent ? 'text-indent: 0.24in; text-align: justify; hyphens: auto; -webkit-hyphens: auto;' : ''}
      orphans: 3;
      widows: 3;
    }
    .ch-title + p, h1 + p, h2 + p, h3 + p, blockquote + p, ul + p, ol + p, .scene-break + p, .page-break + p, p.drop-cap {
      text-indent: 0;
    }
    p.drop-cap::first-letter { font-size: 1.42em; line-height: 1; font-weight: 500; margin-right: 0.02em; }
    .scene-break { text-align: center; margin: 1.4em 0; color: #57534e; font-size: 8.5pt; letter-spacing: 0.35em; break-inside: avoid; page-break-inside: avoid; }
    blockquote { margin: 1.2em 0.42in; padding-left: 0; border-left: none; font-style: italic; color: #44403c; break-inside: avoid; page-break-inside: avoid; }
    blockquote p { text-indent: 0; text-align: left; hyphens: none; margin-bottom: 0.3em; }
    li { break-inside: avoid; page-break-inside: avoid; }
    h1, h2, h3 { page-break-after: avoid; break-after: avoid; break-inside: avoid; page-break-inside: avoid; }
    h2 { font-size: 13pt; font-weight: 500; margin: 1.25em 0 0.4em; }
  </style>
</head>
<body>
  ${tocHtml}
  ${chaptersHtml}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 450);
    };
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
