import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

export interface AutoPaginationOptions {
  enabled: boolean;
  usableHeightPx: number;
  marginTopPx: number;
  marginBottomPx: number;
  gapPx: number;
  startingPageNumber: number;
  headerOffsetPx: number;
  bookTitle: string;
  chapterTitle: string;
  showRunningHeaders: boolean;
  showPageNumbers: boolean;
  isMobile: boolean;
  onPageStats?: (stats: { chapterPages: number; currentPage: number }) => void;
}

export interface AutoPaginationState {
  decorations: DecorationSet;
  signature: string;
  recomputeSeq: number;
}

export const autoPaginationPluginKey = new PluginKey<AutoPaginationState>('autoPagination');

interface ComputedBreak {
  pos: number;
  spacerHeight: number;
  nextPage: number;
  isManual: boolean;
}

/**
 * Computes visual page breaks between top-level ProseMirror blocks
 * purely using Decorations (never modifies the document JSON).
 */
export function createAutoPaginationExtension(
  getOptions: () => AutoPaginationOptions
) {
  return Extension.create({
    name: 'autoPagination',

    addProseMirrorPlugins() {
      let rafId: number | null = null;
      let lastReportedKey = '';

      return [
        new Plugin<AutoPaginationState>({
          key: autoPaginationPluginKey,

          state: {
            init() {
              return { decorations: DecorationSet.empty, signature: '', recomputeSeq: 0 };
            },
            apply(tr, value) {
              const meta = tr.getMeta(autoPaginationPluginKey) as
                | { decorations: DecorationSet; signature: string }
                | undefined;
              if (meta) return { ...meta, recomputeSeq: value.recomputeSeq };
              const recompute = tr.getMeta('recomputePages');
              if (recompute) {
                return { ...value, recomputeSeq: value.recomputeSeq + 1 };
              }
              if (tr.docChanged) {
                return {
                  decorations: value.decorations.map(tr.mapping, tr.doc),
                  signature: value.signature,
                  recomputeSeq: value.recomputeSeq,
                };
              }
              return value;
            },
          },

          props: {
            decorations(state) {
              return autoPaginationPluginKey.getState(state)?.decorations ?? DecorationSet.empty;
            },
          },

          view(editorView) {
            const scheduleMeasure = () => {
              if (rafId !== null) cancelAnimationFrame(rafId);
              rafId = requestAnimationFrame(() => {
                rafId = null;
                measure();
              });
            };

            const measure = () => {
              if (editorView.isDestroyed) return;
              const opts = getOptions();
              const { state } = editorView;

              if (!opts.enabled) {
                const prev = autoPaginationPluginKey.getState(state);
                if (prev && prev.signature !== 'disabled') {
                  editorView.dispatch(
                    state.tr.setMeta(autoPaginationPluginKey, {
                      decorations: DecorationSet.empty,
                      signature: 'disabled',
                    })
                  );
                }
                // Count manual breaks only
                let manualCount = 0;
                state.doc.forEach((node) => {
                  if (node.type.name === 'pageBreak') manualCount += 1;
                });
                const chapterPages = manualCount + 1;
                const key = `off:${chapterPages}:${opts.startingPageNumber}`;
                if (key !== lastReportedKey) {
                  lastReportedKey = key;
                  opts.onPageStats?.({
                    chapterPages,
                    currentPage: opts.startingPageNumber,
                  });
                }
                return;
              }

              const usable = Math.max(240, opts.usableHeightPx);
              const breaks: ComputedBreak[] = [];
              let usedY = Math.max(0, opts.headerOffsetPx);
              let pageOffset = 0; // 0-indexed page inside this chapter
              let cursorPage = 1;
              let prevNodeInfo: { pos: number; height: number; isHeading: boolean; usedBefore: number } | null = null;
              const selFrom = state.selection.from;

              state.doc.forEach((node, pos) => {
                const isManual = node.type.name === 'pageBreak';
                const dom = editorView.nodeDOM(pos);
                let blockH = 28;
                if (dom instanceof HTMLElement) {
                  const rect = dom.getBoundingClientRect();
                  const style = window.getComputedStyle(dom);
                  const mt = parseFloat(style.marginTop) || 0;
                  const mb = parseFloat(style.marginBottom) || 0;
                  blockH = isManual ? 0 : Math.max(0, rect.height + mt + mb);
                }

                if (pos <= selFrom) {
                  cursorPage = pageOffset + 1;
                }

                if (isManual) {
                  const remaining = Math.max(0, usable - usedY);
                  pageOffset += 1;
                  breaks.push({
                    pos,
                    spacerHeight: remaining,
                    nextPage: opts.startingPageNumber + pageOffset,
                    isManual: true,
                  });
                  usedY = 0;
                  prevNodeInfo = null;
                  return;
                }

                const isHeading = node.type.name === 'heading';
                // If adding this block exceeds current page usable height and we already placed content on this page
                if (usedY > 12 && usedY + blockH > usable) {
                  // Classical keep-with-next: if the previous block on this page was a heading, carry it onto the next page with its body block!
                  if (prevNodeInfo && prevNodeInfo.isHeading && prevNodeInfo.usedBefore > 12) {
                    const remaining = Math.max(0, usable - prevNodeInfo.usedBefore);
                    pageOffset += 1;
                    breaks.push({
                      pos: prevNodeInfo.pos,
                      spacerHeight: remaining,
                      nextPage: opts.startingPageNumber + pageOffset,
                      isManual: false,
                    });
                    usedY = prevNodeInfo.height + blockH;
                    if (prevNodeInfo.pos <= selFrom) {
                      cursorPage = pageOffset + 1;
                    }
                  } else {
                    const remaining = Math.max(0, usable - usedY);
                    pageOffset += 1;
                    breaks.push({
                      pos,
                      spacerHeight: remaining,
                      nextPage: opts.startingPageNumber + pageOffset,
                      isManual: false,
                    });
                    usedY = blockH;
                  }
                  prevNodeInfo = { pos, height: blockH, isHeading, usedBefore: usedY - blockH };
                } else {
                  const usedBefore = usedY;
                  usedY += blockH;
                  prevNodeInfo = { pos, height: blockH, isHeading, usedBefore };
                }

                if (pos <= selFrom) {
                  cursorPage = pageOffset + 1;
                }
              });

              const chapterPages = pageOffset + 1;
              const currentPage = opts.startingPageNumber + Math.max(0, cursorPage - 1);
              const reportKey = `${chapterPages}:${currentPage}:${opts.startingPageNumber}`;
              if (reportKey !== lastReportedKey) {
                lastReportedKey = reportKey;
                opts.onPageStats?.({ chapterPages, currentPage });
              }

              const signature =
                breaks
                  .map(
                    (b) =>
                      `${b.pos}:${Math.round(b.spacerHeight)}:${b.nextPage}:${b.isManual ? 1 : 0}`
                  )
                  .join('|') +
                `#${opts.showRunningHeaders ? 1 : 0}${opts.showPageNumbers ? 1 : 0}${opts.isMobile ? 1 : 0}#${opts.bookTitle}#${opts.chapterTitle}`;

              const prev = autoPaginationPluginKey.getState(state);
              if (prev && prev.signature === signature) return;

              const widgets: Decoration[] = breaks.map((b) =>
                Decoration.widget(
                  b.pos,
                  () => {
                    const prevPageNum = b.nextPage - 1;
                    const wrap = document.createElement('div');
                    wrap.className = b.isManual
                      ? 'qp-page-break-spacer qp-page-break-spacer--manual'
                      : 'qp-page-break-spacer qp-page-break-spacer--auto';
                    wrap.contentEditable = 'false';
                    wrap.setAttribute('aria-hidden', 'true');

                    // 1) Remaining blank bottom area + real centered page number (folio) of previous page
                    const prevBottom = document.createElement('div');
                    prevBottom.className = 'qp-page-break-fill';
                    const fillH = Math.max(0, Math.round(b.spacerHeight));
                    const bottomMarginH = Math.max(38, Math.round(opts.marginBottomPx));
                    prevBottom.style.height = `${fillH + bottomMarginH}px`;

                    if (opts.showPageNumbers) {
                      const folio = document.createElement('div');
                      folio.className = 'qp-live-folio';
                      folio.textContent = String(prevPageNum);
                      prevBottom.appendChild(folio);
                    }
                    wrap.appendChild(prevBottom);

                    // 2) Desk gap separating two real physical paper sheets
                    const gap = document.createElement('div');
                    gap.className = 'qp-page-break-gap';
                    gap.style.height = `${opts.gapPx}px`;

                    if (b.isManual) {
                      const label = document.createElement('span');
                      label.className = 'qp-page-break-badge';
                      label.textContent = `Manual Page Break  •  Page ${b.nextPage}`;
                      gap.appendChild(label);
                    } else if (opts.isMobile) {
                      const label = document.createElement('span');
                      label.className = 'qp-page-break-badge';
                      label.textContent = `Page ${b.nextPage}`;
                      gap.appendChild(label);
                    }
                    wrap.appendChild(gap);

                    // 3) Top margin + real alternating running header of the new page
                    const nextTop = document.createElement('div');
                    nextTop.className = 'qp-page-break-next-top';
                    nextTop.style.height = `${Math.max(40, Math.round(opts.marginTopPx))}px`;

                    if (opts.showRunningHeaders && !opts.isMobile) {
                      const header = document.createElement('div');
                      header.className = 'qp-live-running-header';
                      // Alternating: even (left) pages show Book Title, odd (right) pages show Chapter Title
                      const isRightOdd = b.nextPage % 2 === 1;
                      header.textContent = (
                        isRightOdd && opts.chapterTitle ? opts.chapterTitle : opts.bookTitle
                      ).toUpperCase();
                      nextTop.appendChild(header);
                    }
                    wrap.appendChild(nextTop);

                    return wrap;
                  },
                  { side: -1, ignoreSelection: true }
                )
              );

              const decorations = DecorationSet.create(state.doc, widgets);
              editorView.dispatch(
                state.tr.setMeta(autoPaginationPluginKey, { decorations, signature })
              );
            };

            const ro = new ResizeObserver(() => scheduleMeasure());
            ro.observe(editorView.dom);

            scheduleMeasure();

            return {
              update(view, prevState) {
                const currMeta = autoPaginationPluginKey.getState(view.state);
                const prevMeta = autoPaginationPluginKey.getState(prevState);
                if (
                  view.state.doc !== prevState.doc ||
                  view.state.selection !== prevState.selection ||
                  currMeta?.recomputeSeq !== prevMeta?.recomputeSeq
                ) {
                  scheduleMeasure();
                }
              },
              destroy() {
                if (rafId !== null) cancelAnimationFrame(rafId);
                ro.disconnect();
              },
            };
          },
        }),
      ];
    },
  });
}
