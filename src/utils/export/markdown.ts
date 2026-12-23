import type { Book, Chapter, TiptapNode } from '../../types';
import { downloadBlob, sanitizeFilename } from '../download';
import { extractPlainText } from '../wordCount';

function renderInlineMarkdown(nodes: TiptapNode[] | undefined): string {
  if (!nodes) return '';
  return nodes
    .map((node) => {
      if (node.type === 'hardBreak') return '  \n';
      if (node.type !== 'text') return '';
      let text = node.text ?? '';
      const marks = node.marks ?? [];
      for (const m of marks) {
        if (m.type === 'bold') text = `**${text}**`;
        else if (m.type === 'italic') text = `*${text}*`;
        else if (m.type === 'strike') text = `~~${text}~~`;
        else if (m.type === 'underline') text = `<u>${text}</u>`;
        else if (m.type === 'code') text = `\`${text}\``;
        else if (m.type === 'link') {
          const href = String(m.attrs?.href ?? '');
          if (href) text = `[${text}](${href})`;
        }
      }
      return text;
    })
    .join('');
}

function renderBlockMarkdown(node: TiptapNode): string {
  switch (node.type) {
    case 'paragraph':
      return `${renderInlineMarkdown(node.content)}\n\n`;
    case 'heading': {
      const level = Math.min(6, Math.max(1, Number(node.attrs?.level ?? 2)));
      return `${'#'.repeat(level)} ${renderInlineMarkdown(node.content)}\n\n`;
    }
    case 'blockquote':
      return (node.content ?? [])
        .map((child) => `> ${renderBlockMarkdown(child).trim()}`)
        .join('\n')
        .concat('\n\n');
    case 'bulletList':
      return (node.content ?? [])
        .map((item) => `- ${renderBlockMarkdown(item.content?.[0] ?? {}).trim()}`)
        .join('\n')
        .concat('\n\n');
    case 'orderedList':
      return (node.content ?? [])
        .map((item, i) => `${i + 1}. ${renderBlockMarkdown(item.content?.[0] ?? {}).trim()}`)
        .join('\n')
        .concat('\n\n');
    case 'sceneBreak':
      return '\n* * *\n\n';
    case 'horizontalRule':
      return '\n---\n\n';
    case 'pageBreak':
      return '\n<!-- page-break -->\n\\pagebreak\n\n';
    default:
      return node.content ? node.content.map(renderBlockMarkdown).join('') : '';
  }
}

export function exportBookToMarkdown(book: Book, chapters: Chapter[]): void {
  const sorted = [...chapters].sort((a, b) => a.order - b.order);
  const parts: string[] = [
    `# ${book.title}`,
    book.subtitle ? `*${book.subtitle}*` : '',
    book.author ? `**By ${book.author}**` : '',
    '\n---\n',
  ].filter(Boolean);

  for (const ch of sorted) {
    if (ch.section !== 'front') {
      parts.push(`\n## ${ch.label}: ${ch.title}\n`);
    }
    const body = (ch.content?.content ?? []).map(renderBlockMarkdown).join('');
    parts.push(body);
    if (book.settings.startChaptersOnNewPage) {
      parts.push('\n\\pagebreak\n');
    }
  }

  const blob = new Blob([parts.join('\n')], { type: 'text/markdown;charset=utf-8' });
  downloadBlob(blob, `${sanitizeFilename(book.title)}.md`);
}

export function exportBookToPlainText(book: Book, chapters: Chapter[]): void {
  const sorted = [...chapters].sort((a, b) => a.order - b.order);
  const lines: string[] = [
    book.title.toUpperCase(),
    book.subtitle || '',
    book.author ? `by ${book.author}` : '',
    '='.repeat(48),
    '',
  ];

  for (const ch of sorted) {
    if (ch.section !== 'front') {
      lines.push(`\n${ch.label.toUpperCase()}`);
      lines.push(ch.title);
      lines.push('-'.repeat(Math.max(12, ch.title.length)));
      lines.push('');
    }
    lines.push(extractPlainText(ch.content).trim());
    lines.push('\n');
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  downloadBlob(blob, `${sanitizeFilename(book.title)}.txt`);
}
