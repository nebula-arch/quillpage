import { DPI, getTrimPreset } from '../constants';
import type { BookSettings, Chapter, TiptapNode } from '../types';

export interface PageGeometry {
  pageWidthPx: number;
  pageHeightPx: number;
  marginTopPx: number;
  marginBottomPx: number;
  marginLeftPx: number;
  marginRightPx: number;
  usableHeightPx: number;
  usableWidthPx: number;
}

export function getPageGeometry(settings: BookSettings, scale = 1): PageGeometry {
  const trim = getTrimPreset(settings.trimSize);
  const editorScale = scale * (trim.widthIn <= 6.5 ? 1.18 : 1);
  const pageWidthPx = Math.round(trim.widthIn * DPI * editorScale);
  const pageHeightPx = Math.round(trim.heightIn * DPI * editorScale);
  const marginTopPx = Math.round(settings.marginTopIn * DPI * editorScale);
  const marginBottomPx = Math.round(settings.marginBottomIn * DPI * editorScale);
  const marginLeftPx = Math.round(settings.marginLeftIn * DPI * editorScale);
  const marginRightPx = Math.round(settings.marginRightIn * DPI * editorScale);
  const usableHeightPx = Math.max(240, pageHeightPx - marginTopPx - marginBottomPx);
  const usableWidthPx = Math.max(200, pageWidthPx - marginLeftPx - marginRightPx);

  return {
    pageWidthPx,
    pageHeightPx,
    marginTopPx,
    marginBottomPx,
    marginLeftPx,
    marginRightPx,
    usableHeightPx,
    usableWidthPx,
  };
}

export interface RenderedPage {
  pageNumber: number;
  chapterId?: string;
  chapterLabel?: string;
  chapterTitle?: string;
  isChapterStart?: boolean;
  isToc?: boolean;
  blocks: TiptapNode[];
  tocEntries?: Array<{ title: string; label: string; pageNumber: number }>;
}

function getNodeTextLength(node: TiptapNode): number {
  if (node.type === 'text') return (node.text ?? '').length;
  if (!node.content) return 0;
  return node.content.reduce((sum, child) => sum + getNodeTextLength(child), 0);
}

function getFontCharWidthFactor(fontFamily: string): number {
  switch (fontFamily) {
    case 'EB Garamond':
      return 0.405;
    case 'Lora':
      return 0.45;
    case 'Georgia':
      return 0.45;
    case 'Inter':
      return 0.45;
    case 'Merriweather':
      return 0.475;
    case 'JetBrains Mono':
      return 0.6;
    default:
      return 0.42;
  }
}

function estimateBlockHeightPx(
  node: TiptapNode,
  usableWidthPx: number,
  fontSizePx: number,
  lineHeight: number,
  charFactor: number
): number {
  const avgCharWidth = fontSizePx * charFactor;
  const charsPerLine = Math.max(24, Math.floor(usableWidthPx / avgCharWidth));
  const linePx = fontSizePx * lineHeight;
  const textLen = getNodeTextLength(node);

  if (node.type === 'sceneBreak') return linePx * 2.1;
  if (node.type === 'pageBreak') return 0;
  if (node.type === 'heading') {
    const level = Number(node.attrs?.level ?? 2);
    const scale = level === 1 ? 1.55 : level === 2 ? 1.18 : 1.04;
    const hLines = Math.max(1, Math.ceil(textLen / Math.max(14, charsPerLine / scale)));
    return hLines * (fontSizePx * scale * 1.25) + 22;
  }
  if (node.type === 'blockquote') {
    const bFont = fontSizePx * 0.94;
    const bChars = Math.max(20, Math.floor((usableWidthPx - 36) / (bFont * charFactor)));
    const bLines = Math.max(1, Math.ceil(textLen / bChars));
    // Quote paragraph + attribution line + top/bottom margin (12px + 12px)
    const extraPara = (node.content?.length ?? 1) > 1 ? bFont * 1.48 + 4 : 0;
    return Math.max(1, bLines - (extraPara ? 1 : 0)) * (bFont * 1.48) + extraPara + 24;
  }
  if (node.type === 'bulletList' || node.type === 'orderedList') {
    const items = node.content ?? [];
    const total = items.reduce((acc, item) => {
      const len = getNodeTextLength(item);
      const lines = Math.max(1, Math.ceil(len / Math.max(18, charsPerLine - 4)));
      return acc + lines * linePx + 4;
    }, 0);
    return total + 16;
  }
  if (node.type === 'horizontalRule') return fontSizePx * 1.6;
  if (textLen === 0) return linePx;

  const lines = Math.max(1, Math.ceil(textLen / charsPerLine));
  return lines * linePx + 1.5;
}

/**
 * Splits a paragraph cleanly at a word boundary while preserving inline bold/italic/etc. marks,
 * so every interior page fills right down to the bottom margin instead of leaving giant gaps.
 */
function splitParagraphAtChar(
  node: TiptapNode,
  targetChars: number
): [TiptapNode, TiptapNode] | null {
  const inline = node.content ?? [];
  const totalLen = getNodeTextLength(node);
  if (targetChars < 60 || totalLen - targetChars < 60) return null;

  // Flatten to plain string solely to pick a clean whitespace break point near targetChars
  const plain = inline.map((c) => (c.type === 'text' ? c.text ?? '' : ' ')).join('');
  let breakIdx = plain.lastIndexOf(' ', targetChars);
  if (breakIdx < 40) breakIdx = plain.indexOf(' ', targetChars);
  if (breakIdx <= 30 || breakIdx >= plain.length - 30) return null;

  const firstContent: TiptapNode[] = [];
  const secondContent: TiptapNode[] = [];
  let cursor = 0;

  for (const child of inline) {
    if (child.type !== 'text') {
      if (cursor < breakIdx) firstContent.push(child);
      else secondContent.push(child);
      cursor += 1;
      continue;
    }
    const text = child.text ?? '';
    const end = cursor + text.length;
    if (end <= breakIdx) {
      firstContent.push(child);
    } else if (cursor >= breakIdx) {
      const trimmed = secondContent.length === 0 ? text.replace(/^\s+/, '') : text;
      if (trimmed) secondContent.push({ ...child, text: trimmed });
    } else {
      const cut = breakIdx - cursor;
      const leftPart = text.slice(0, cut).replace(/\s+$/, '');
      const rightPart = text.slice(cut).replace(/^\s+/, '');
      if (leftPart) firstContent.push({ ...child, text: leftPart });
      if (rightPart) secondContent.push({ ...child, text: rightPart });
    }
    cursor = end;
  }

  if (firstContent.length === 0 || secondContent.length === 0) return null;

  return [
    { ...node, content: firstContent },
    { ...node, attrs: { ...(node.attrs ?? {}), isContinuation: true }, content: secondContent },
  ];
}

/**
 * Paginates an entire book symmetrically:
 * - Every page starts cleanly right at the top margin (no blank top sink)
 * - Every interior page fills completely down to the bottom margin
 * - Only chapter endings leave intentional whitespace before the next chapter starts fresh
 */
export function paginateBookForPrint(
  chapters: Chapter[],
  settings: BookSettings
): RenderedPage[] {
  const trim = getTrimPreset(settings.trimSize);
  const pageWidthPx = trim.widthIn * DPI;
  const pageHeightPx = trim.heightIn * DPI;
  const symLR = (settings.marginLeftIn + settings.marginRightIn) / 2;
  const symTB = (settings.marginTopIn + settings.marginBottomIn) / 2;
  const marginTopPx = Math.round(symTB * DPI);
  const marginBottomPx = Math.round(symTB * DPI);
  const marginLRPx = Math.round(symLR * DPI);

  // In PrintPreviewModal, header lives INSIDE marginTopPx and footer lives INSIDE marginBottomPx!
  // So the exact rendered [data-page-body] height is simply pageHeightPx - marginTopPx - marginBottomPx.
  const usableWidthPx = Math.max(180, pageWidthPx - marginLRPx * 2);
  const printFontSize = Math.max(10.5, Math.min(12.5, settings.fontSize * 0.68));
  const lineHeight = Math.max(1.42, Math.min(1.56, settings.lineHeight * 0.9));
  const linePx = printFontSize * lineHeight;
  const charFactor = getFontCharWidthFactor(settings.fontFamily);
  // Keep a small 20px rounding tolerance so bottom text fills symmetrically right to the margin with 0/32 pages overlapping the footer
  const usableHeightPx = Math.max(220, pageHeightPx - marginTopPx - marginBottomPx - 20);
  const charsPerLine = Math.max(24, Math.floor(usableWidthPx / (printFontSize * charFactor)));

  const sorted = [...chapters].sort((a, b) => a.order - b.order);
  const pages: RenderedPage[] = [];
  const tocEntries: Array<{ title: string; label: string; pageNumber: number }> = [];

  if (settings.includeToc && sorted.length > 0) {
    pages.push({
      pageNumber: 1,
      isToc: true,
      blocks: [],
      tocEntries: [],
    });
  }

  let currentPage: RenderedPage | null = null;
  let usedHeight = 0;

  const pushNewPage = (meta: Partial<RenderedPage>) => {
    const nextNum = pages.length + 1;
    const p: RenderedPage = {
      pageNumber: nextNum,
      blocks: [],
      ...meta,
    };
    pages.push(p);
    currentPage = p;
    usedHeight = 0;
    return p;
  };

  for (let idx = 0; idx < sorted.length; idx++) {
    const chapter = sorted[idx];
    const shouldStartFresh =
      !currentPage || settings.startChaptersOnNewPage || chapter.section === 'front';

    if (shouldStartFresh) {
      pushNewPage({
        chapterId: chapter.id,
        chapterLabel: chapter.label,
        chapterTitle: chapter.title,
        isChapterStart: true,
      });
      // Match exact chapter heading DOM height (label + title + rule + 18px bottom gap) so text fills symmetrically to bottom
      usedHeight = chapter.section === 'front' ? 0 : 68;
    } else if (currentPage) {
      usedHeight += 52;
    }

    if (currentPage) {
      tocEntries.push({
        label: chapter.label,
        title: chapter.title,
        pageNumber: (currentPage as RenderedPage).pageNumber,
      });
    }

    const queue: TiptapNode[] = [...(chapter.content?.content ?? [])];
    while (queue.length > 0) {
      const block = queue.shift()!;
      if (block.type === 'pageBreak') {
        pushNewPage({
          chapterId: chapter.id,
          chapterLabel: chapter.label,
          chapterTitle: chapter.title,
          isChapterStart: false,
        });
        continue;
      }

      const h = estimateBlockHeightPx(block, usableWidthPx, printFontSize, lineHeight, charFactor);
      if (
        currentPage &&
        (currentPage as RenderedPage).blocks.length > 0 &&
        usedHeight + h > usableHeightPx
      ) {
        const remainingPx = usableHeightPx - usedHeight;
        const linesFit = Math.floor(remainingPx / linePx);

        // Cleanly split long paragraphs when >= 2 lines fit so every interior page fills right to the bottom margin!
        if (block.type === 'paragraph' && linesFit >= 2 && !block.attrs?.textAlign) {
          const split = splitParagraphAtChar(block, Math.floor(linesFit * charsPerLine));
          if (split) {
            (currentPage as RenderedPage).blocks.push(split[0]);
            pushNewPage({
              chapterId: chapter.id,
              chapterLabel: chapter.label,
              chapterTitle: chapter.title,
              isChapterStart: false,
            });
            queue.unshift(split[1]);
            continue;
          }
        }

        // Keep headings attached to their following paragraph (never orphan a heading at page bottom)
        const prevBlocks = (currentPage as RenderedPage).blocks;
        const lastPrev = prevBlocks[prevBlocks.length - 1];
        const carryHeading = lastPrev?.type === 'heading' ? prevBlocks.pop() : undefined;

        pushNewPage({
          chapterId: chapter.id,
          chapterLabel: chapter.label,
          chapterTitle: chapter.title,
          isChapterStart: false,
        });

        if (carryHeading && currentPage) {
          const chH = estimateBlockHeightPx(carryHeading, usableWidthPx, printFontSize, lineHeight, charFactor);
          (currentPage as RenderedPage).blocks.push(carryHeading);
          usedHeight += chH;
        }
      }

      if (currentPage) {
        (currentPage as RenderedPage).blocks.push(block);
        usedHeight += h;
      }
    }
  }

  if (pages.length === 0) {
    pages.push({ pageNumber: 1, blocks: [] });
  }

  if (settings.includeToc && pages[0]?.isToc) {
    pages[0].tocEntries = tocEntries;
  }

  return pages;
}
