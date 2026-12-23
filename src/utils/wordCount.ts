import type { TiptapNode } from '../types';

export function extractPlainText(node: TiptapNode | undefined | null): string {
  if (!node) return '';
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'hardBreak') return '\n';
  if (node.type === 'pageBreak') return '\n\n';
  if (node.type === 'sceneBreak') return '\n\n* * *\n\n';

  const children = node.content ?? [];
  const inner = children.map(extractPlainText).join('');

  if (
    node.type === 'paragraph' ||
    node.type === 'heading' ||
    node.type === 'blockquote' ||
    node.type === 'listItem'
  ) {
    return `${inner}\n`;
  }
  return inner;
}

export interface TextMetrics {
  words: number;
  chars: number;
  charsNoSpaces: number;
  pageBreaks: number;
  readingTimeMin: number;
}

export function countTextMetrics(node: TiptapNode | undefined | null): TextMetrics {
  if (!node) {
    return { words: 0, chars: 0, charsNoSpaces: 0, pageBreaks: 0, readingTimeMin: 0 };
  }

  let pageBreaks = 0;
  const walk = (n: TiptapNode): string => {
    if (n.type === 'pageBreak') {
      pageBreaks += 1;
      return ' ';
    }
    if (n.type === 'sceneBreak') {
      return ' ';
    }
    if (n.type === 'text') return n.text ?? '';
    if (n.type === 'hardBreak') return ' ';
    if (!n.content) return '';
    const joined = n.content.map(walk).join(
      n.type === 'doc' || n.type === 'bulletList' || n.type === 'orderedList' || n.type === 'blockquote'
        ? '\n'
        : ''
    );
    if (n.type === 'paragraph' || n.type === 'heading' || n.type === 'listItem') {
      return `${joined}\n`;
    }
    return joined;
  };

  const raw = walk(node);
  const trimmed = raw.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const chars = raw.replace(/\n$/g, '').length;
  const charsNoSpaces = raw.replace(/\s+/g, '').length;
  const readingTimeMin = Math.max(words > 0 ? 1 : 0, Math.ceil(words / 240));

  return { words, chars, charsNoSpaces, pageBreaks, readingTimeMin };
}

export function countWordsInString(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).filter(Boolean).length : 0;
}

export function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function estimatePagesFromWords(words: number, trimId: string): number {
  const wordsPerPage =
    trimId === 'a4' || trimId === 'letter'
      ? 420
      : trimId === '5.5x8.5'
        ? 250
        : trimId === 'a5'
          ? 270
          : 290;
  return Math.max(1, Math.ceil(words / wordsPerPage));
}
