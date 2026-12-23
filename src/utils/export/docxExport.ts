import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  PageBreak as DocxPageBreak,
  PageNumber,
  Paragraph,
  TextRun,
  Footer,
  Header,
  convertInchesToTwip,
} from 'docx';
import { getTrimPreset } from '../../constants';
import type { Book, Chapter, TiptapNode } from '../../types';
import { downloadBlob, sanitizeFilename } from '../download';

function mapAlign(align: unknown) {
  switch (align) {
    case 'center':
      return AlignmentType.CENTER;
    case 'right':
      return AlignmentType.RIGHT;
    case 'justify':
      return AlignmentType.JUSTIFIED;
    default:
      return AlignmentType.LEFT;
  }
}

function buildTextRuns(nodes: TiptapNode[] | undefined, font: string, sizeHalfPt: number): TextRun[] {
  if (!nodes) return [];
  const runs: TextRun[] = [];
  for (const node of nodes) {
    if (node.type === 'hardBreak') {
      runs.push(new TextRun({ break: 1 }));
      continue;
    }
    if (node.type !== 'text') continue;
    const marks = node.marks ?? [];
    const bold = marks.some((m) => m.type === 'bold');
    const italics = marks.some((m) => m.type === 'italic');
    const strike = marks.some((m) => m.type === 'strike');
    const underline = marks.some((m) => m.type === 'underline') ? {} : undefined;
    const colorMark = marks.find((m) => m.type === 'textStyle' && m.attrs?.color);
    const color = colorMark ? String(colorMark.attrs?.color).replace('#', '') : undefined;

    runs.push(
      new TextRun({
        text: node.text ?? '',
        font,
        size: sizeHalfPt,
        bold,
        italics,
        strike,
        underline,
        color,
      })
    );
  }
  return runs;
}

function convertBlocks(
  nodes: TiptapNode[] | undefined,
  font: string,
  sizeHalfPt: number,
  firstLineIndent: boolean
): Paragraph[] {
  if (!nodes) return [];
  const result: Paragraph[] = [];

  for (const node of nodes) {
    if (node.type === 'pageBreak') {
      result.push(new Paragraph({ children: [new DocxPageBreak()] }));
      continue;
    }
    if (node.type === 'sceneBreak') {
      result.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 240, after: 240 },
          children: [new TextRun({ text: '✦   ✦   ✦', font, size: sizeHalfPt })],
        })
      );
      continue;
    }
    if (node.type === 'heading') {
      const lvl = Number(node.attrs?.level ?? 2);
      result.push(
        new Paragraph({
          heading:
            lvl === 1
              ? HeadingLevel.HEADING_1
              : lvl === 2
                ? HeadingLevel.HEADING_2
                : HeadingLevel.HEADING_3,
          alignment: mapAlign(node.attrs?.textAlign),
          spacing: { before: 240, after: 140 },
          children: buildTextRuns(node.content, font, lvl === 1 ? sizeHalfPt + 12 : sizeHalfPt + 6),
        })
      );
      continue;
    }
    if (node.type === 'blockquote') {
      const children = node.content ?? [];
      for (const child of children) {
        result.push(
          new Paragraph({
            indent: { left: convertInchesToTwip(0.45) },
            spacing: { before: 120, after: 120, line: 300 },
            children: buildTextRuns(child.content, font, sizeHalfPt),
          })
        );
      }
      continue;
    }
    if (node.type === 'bulletList' || node.type === 'orderedList') {
      const items = node.content ?? [];
      items.forEach((item, idx) => {
        const prefix = node.type === 'orderedList' ? `${idx + 1}. ` : '• ';
        const firstPara = item.content?.[0];
        result.push(
          new Paragraph({
            indent: { left: convertInchesToTwip(0.35) },
            spacing: { after: 80, line: 280 },
            children: [
              new TextRun({ text: prefix, font, size: sizeHalfPt }),
              ...buildTextRuns(firstPara?.content, font, sizeHalfPt),
            ],
          })
        );
      });
      continue;
    }

    result.push(
      new Paragraph({
        alignment: mapAlign(node.attrs?.textAlign),
        indent: firstLineIndent ? { firstLine: convertInchesToTwip(0.28) } : undefined,
        spacing: { after: 140, line: 310 },
        children: buildTextRuns(node.content, font, sizeHalfPt),
      })
    );
  }

  return result;
}

export async function exportBookToDocx(book: Book, chapters: Chapter[]): Promise<void> {
  const sorted = [...chapters].sort((a, b) => a.order - b.order);
  const trim = getTrimPreset(book.settings.trimSize);
  const font = book.settings.fontFamily;
  const sizeHalfPt = Math.max(20, Math.round(book.settings.fontSize * 0.68 * 2));

  const children: Paragraph[] = [];

  sorted.forEach((ch, idx) => {
    if (idx > 0 && (book.settings.startChaptersOnNewPage || ch.section === 'front')) {
      children.push(new Paragraph({ children: [new DocxPageBreak()] }));
    }
    if (ch.section !== 'front') {
      children.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 480, after: 80 },
          children: [new TextRun({ text: ch.label.toUpperCase(), font, size: 20, color: '666666' })],
        })
      );
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 360 },
          children: [new TextRun({ text: ch.title, font, size: 36, bold: true })],
        })
      );
    }
    children.push(...convertBlocks(ch.content?.content, font, sizeHalfPt, book.settings.firstLineIndent));
  });

  const doc = new Document({
    creator: book.author,
    title: book.title,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertInchesToTwip(trim.widthIn),
              height: convertInchesToTwip(trim.heightIn),
            },
            margin: {
              top: convertInchesToTwip(book.settings.marginTopIn),
              bottom: convertInchesToTwip(book.settings.marginBottomIn),
              left: convertInchesToTwip(book.settings.marginLeftIn),
              right: convertInchesToTwip(book.settings.marginRightIn),
            },
          },
        },
        headers: book.settings.showRunningHeaders
          ? {
              default: new Header({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: book.title.toUpperCase(),
                        font,
                        size: 16,
                        color: '888888',
                      }),
                    ],
                  }),
                ],
              }),
            }
          : undefined,
        footers: book.settings.showPageNumbers
          ? {
              default: new Footer({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        children: [PageNumber.CURRENT],
                        font,
                        size: 18,
                        color: '666666',
                      }),
                    ],
                  }),
                ],
              }),
            }
          : undefined,
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, `${sanitizeFilename(book.title)}.docx`);
}
