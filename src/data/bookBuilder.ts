import type { TiptapNode } from '../types';

/**
 * Parses inline ***bold italic***, **bold**, and *italic* markers into clean Tiptap text nodes.
 * Ensures zero malformed markers leak into the rendered manuscript.
 */
export function parseInline(text: string): TiptapNode[] {
  const nodes: TiptapNode[] = [];
  const regex = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push({ type: 'text', text: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('***') && token.endsWith('***')) {
      nodes.push({
        type: 'text',
        text: token.slice(3, -3),
        marks: [{ type: 'bold' }, { type: 'italic' }],
      });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push({
        type: 'text',
        text: token.slice(2, -2),
        marks: [{ type: 'bold' }],
      });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push({
        type: 'text',
        text: token.slice(1, -1),
        marks: [{ type: 'italic' }],
      });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push({ type: 'text', text: text.slice(lastIndex) });
  }
  return nodes.length > 0 ? nodes : [{ type: 'text', text: '' }];
}

export function p(text: string, align?: 'left' | 'center' | 'right' | 'justify'): TiptapNode {
  return align
    ? { type: 'paragraph', attrs: { textAlign: align }, content: parseInline(text) }
    : { type: 'paragraph', content: parseInline(text) };
}

export function h1(text: string, align?: 'left' | 'center' | 'right'): TiptapNode {
  return {
    type: 'heading',
    attrs: align ? { level: 1, textAlign: align } : { level: 1 },
    content: parseInline(text),
  };
}

export function h2(text: string): TiptapNode {
  return { type: 'heading', attrs: { level: 2 }, content: parseInline(text) };
}

export function h3(text: string): TiptapNode {
  return { type: 'heading', attrs: { level: 3 }, content: parseInline(text) };
}

export function quote(text: string, attribution?: string): TiptapNode {
  const content: TiptapNode[] = [p(`*${text}*`)];
  if (attribution) {
    content.push(p(`**${attribution}**`));
  }
  return { type: 'blockquote', content };
}

export function ul(items: string[]): TiptapNode {
  return {
    type: 'bulletList',
    content: items.map((item) => ({
      type: 'listItem',
      content: [p(item)],
    })),
  };
}

export function ol(items: string[]): TiptapNode {
  return {
    type: 'orderedList',
    content: items.map((item) => ({
      type: 'listItem',
      content: [p(item)],
    })),
  };
}

export function scene(): TiptapNode {
  return { type: 'sceneBreak' };
}

export function pb(): TiptapNode {
  return { type: 'pageBreak' };
}

export function doc(blocks: TiptapNode[]): TiptapNode {
  return { type: 'doc', content: blocks };
}
