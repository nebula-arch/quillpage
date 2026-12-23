import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileCode2,
  FileText,
  FileType2,
  Loader2,
  Minus,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { DPI, FONT_OPTIONS, getFontCss, getTrimPreset, TRIM_SIZES } from '../constants';
import { useIsMobile } from '../hooks/useIsMobile';
import type { Book, BookSettings, Chapter, ExportFormat, FontFamilyId, TiptapNode, TrimSizeId } from '../types';
import { paginateBookForPrint, type RenderedPage } from '../utils/pagination';
import { exportBookToMarkdown, exportBookToPlainText } from '../utils/export/markdown';
import { exportBookToPdfPrint } from '../utils/export/printPdf';

interface PrintPreviewModalProps {
  open: boolean;
  book: Book;
  chapters: Chapter[];
  totalWords: number;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<BookSettings>) => void;
}

const renderInline = (nodes: TiptapNode[] | undefined): React.ReactNode => {
  if (!nodes) return null;
  return nodes.map((n, i) => {
    if (n.type === 'hardBreak') return <br key={i} />;
    if (n.type !== 'text') return null;
    let el: React.ReactNode = n.text ?? '';
    for (const m of n.marks ?? []) {
      if (m.type === 'bold') el = <strong key={`${i}-b`}>{el}</strong>;
      else if (m.type === 'italic') el = <em key={`${i}-i`}>{el}</em>;
      else if (m.type === 'underline') el = <u key={`${i}-u`}>{el}</u>;
      else if (m.type === 'strike') el = <s key={`${i}-s`}>{el}</s>;
      else if (m.type === 'superscript') el = <sup key={`${i}-sup`}>{el}</sup>;
      else if (m.type === 'subscript') el = <sub key={`${i}-sub`}>{el}</sub>;
      else if (m.type === 'highlight') {
        el = (
          <mark
            key={`${i}-hl`}
            style={{ background: String(m.attrs?.color ?? '#fde68a') }}
          >
            {el}
          </mark>
        );
      }
    }
    return <React.Fragment key={i}>{el}</React.Fragment>;
  });
};

const renderBlocks = (
  blocks: TiptapNode[],
  dropCapFirst: boolean,
  firstLineIndent: boolean,
  scale = 1
) => {
  let dropped = false;
  // Classical typesetting: never indent the first paragraph, or any paragraph right after a heading/blockquote/break/list
  let suppressNextIndent = true;

  return blocks.map((block, i) => {
    if (block.type === 'sceneBreak') {
      suppressNextIndent = true;
      return (
        <div
          key={i}
          className="text-center text-stone-500"
          style={{
            margin: `${Math.round(14 * scale)}px 0`,
            fontSize: '0.78em',
            letterSpacing: '0.35em',
          }}
        >
          ✦ ✦ ✦
        </div>
      );
    }
    if (block.type === 'heading') {
      suppressNextIndent = true;
      const lvl = Number(block.attrs?.level ?? 2);
      const cls =
        lvl === 1
          ? 'text-[1.55em] font-medium'
          : lvl === 2
            ? 'text-[1.18em] font-medium tracking-[0.01em]'
            : 'text-[1.04em] font-semibold';
      return (
        <div
          key={i}
          className={cls}
          style={{
            marginTop: `${Math.round((lvl === 1 ? 10 : 16) * scale)}px`,
            marginBottom: `${Math.round(6 * scale)}px`,
            lineHeight: 1.25,
            textAlign: (block.attrs?.textAlign as 'left' | 'center' | 'right') ?? undefined,
          }}
        >
          {renderInline(block.content)}
        </div>
      );
    }
    if (block.type === 'blockquote') {
      suppressNextIndent = true;
      return (
        <blockquote
          key={i}
          className="italic text-stone-700"
          style={{
            margin: `${Math.round(12 * scale)}px ${Math.round(18 * scale)}px`,
            paddingLeft: 0,
            textAlign: 'left',
            hyphens: 'none',
            fontSize: '0.94em',
            lineHeight: 1.48,
          }}
        >
          {renderBlocks(block.content ?? [], false, false, scale)}
        </blockquote>
      );
    }
    if (block.type === 'bulletList') {
      suppressNextIndent = true;
      return (
        <ul
          key={i}
          className="list-disc pl-5 space-y-1"
          style={{ margin: `${Math.round(8 * scale)}px 0`, textAlign: 'left' }}
        >
          {(block.content ?? []).map((item, j) => (
            <li key={j}>{renderInline(item.content?.[0]?.content)}</li>
          ))}
        </ul>
      );
    }
    if (block.type === 'orderedList') {
      suppressNextIndent = true;
      return (
        <ol
          key={i}
          className="list-decimal pl-5 space-y-1"
          style={{ margin: `${Math.round(8 * scale)}px 0`, textAlign: 'left' }}
        >
          {(block.content ?? []).map((item, j) => (
            <li key={j}>{renderInline(item.content?.[0]?.content)}</li>
          ))}
        </ol>
      );
    }

    const isDrop =
      dropCapFirst && !dropped && !block.attrs?.isContinuation && (block.content?.length ?? 0) > 0;
    if (isDrop) dropped = true;
    const explicitAlign = block.attrs?.textAlign as 'left' | 'center' | 'right' | 'justify' | undefined;
    const shouldIndent =
      firstLineIndent &&
      !isDrop &&
      !suppressNextIndent &&
      !block.attrs?.isContinuation &&
      explicitAlign !== 'center' &&
      explicitAlign !== 'right';
    suppressNextIndent = false;

    return (
      <p
        key={i}
        className={isDrop ? 'qp-print-drop-cap' : ''}
        style={{
          margin: 0,
          marginBottom: firstLineIndent ? `${Math.round(1.5 * scale)}px` : `${Math.round(6 * scale)}px`,
          textIndent: shouldIndent ? '1.45em' : 0,
          textAlign: explicitAlign ?? (firstLineIndent ? 'justify' : 'left'),
          hyphens: explicitAlign === 'center' ? 'none' : 'auto',
          WebkitHyphens: explicitAlign === 'center' ? 'none' : 'auto',
          orphans: 2,
          widows: 2,
        }}
      >
        {renderInline(block.content)}
      </p>
    );
  });
};

export const PrintPreviewModal: React.FC<PrintPreviewModalProps> = ({
  open,
  book,
  chapters,
  totalWords,
  onClose,
  onUpdateSettings,
}) => {
  const isMobile = useIsMobile();
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [viewMode, setViewMode] = useState<'spread' | 'single'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'single' : 'spread'
  );
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(70);
  const [pageIdx, setPageIdx] = useState(0);
  const [exporting, setExporting] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const s = book.settings;
  const trim = getTrimPreset(s.trimSize);

  // Switch cleanly to single page when moving to mobile viewport
  useEffect(() => {
    if (isMobile) setViewMode('single');
  }, [isMobile]);

  // Auto-fit preview zoom to the actual stage container whenever opened, resized, or viewMode/trim changes
  useEffect(() => {
    if (!open || !stageRef.current) return;
    const fit = () => {
      const el = stageRef.current;
      if (!el) return;
      const horizReserve = isMobile ? 28 : 136;
      const vertReserve = isMobile ? 24 : 48;
      const availW = Math.max(240, el.clientWidth - horizReserve);
      const availH = Math.max(280, el.clientHeight - vertReserve);
      const pagesAcross = viewMode === 'spread' && !isMobile ? 2 : 1;
      const baseW = pagesAcross * trim.widthIn * DPI * 0.88;
      const baseH = trim.heightIn * DPI * 0.88;
      const pct = Math.floor(Math.min(availW / baseW, availH / baseH) * 100);
      setPreviewZoom(Math.max(40, Math.min(95, pct)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [open, viewMode, trim.widthIn, trim.heightIn, isMobile]);

  const pages = useMemo(() => {
    if (!open) return [];
    return paginateBookForPrint(chapters, s);
  }, [open, chapters, s]);

  if (!open) return null;

  const safeIdx = Math.min(pageIdx, Math.max(0, pages.length - 1));
  const step = viewMode === 'spread' ? 2 : 1;
  const leftPage = pages[safeIdx];
  const rightPage = viewMode === 'spread' ? pages[safeIdx + 1] : undefined;

  // Render every page at exact 1:1 logical print pixels (96 DPI), then zoom optically via transform: scale()
  // so browser minimum font-size floors can NEVER distort line breaks or slice bottom text at any zoom!
  const visualScale = 0.88 * (previewZoom / 100);
  const rawPageW = trim.widthIn * DPI;
  const rawPageH = trim.heightIn * DPI;
  const symLR = (s.marginLeftIn + s.marginRightIn) / 2;
  const symTB = (s.marginTopIn + s.marginBottomIn) / 2;
  const rawPadTop = Math.round(symTB * DPI);
  const rawPadBottom = Math.round(symTB * DPI);
  const rawPadLR = Math.round(symLR * DPI);
  const rawFontPx = Math.max(10.5, Math.min(12.5, s.fontSize * 0.68));
  const scaledW = Math.round(rawPageW * visualScale);
  const scaledH = Math.round(rawPageH * visualScale);
  const fontCss = getFontCss(s.fontFamily);

  const renderPageCard = (page: RenderedPage, side: 'left' | 'right' | 'single') => {
    const showHeader =
      s.showRunningHeaders &&
      !page.isChapterStart &&
      !page.isToc &&
      page.chapterLabel !== 'Front Matter';
    const headerText =
      side === 'right' && page.chapterTitle ? page.chapterTitle : book.title;

    return (
      <div
        key={page.pageNumber}
        className="relative shrink-0 overflow-hidden"
        style={{ width: `${scaledW}px`, height: `${scaledH}px` }}
      >
        <div
          className={`qp-book-paper relative overflow-hidden flex flex-col origin-top-left ${
            side === 'left'
              ? 'qp-book-spread-left rounded-l-sm border-y border-l border-stone-200/80'
              : side === 'right'
                ? 'qp-book-spread-right rounded-r-sm border-y border-r border-stone-200/80'
                : 'shadow-xl rounded-sm border border-stone-200/80'
          }`}
          style={{
            width: `${rawPageW}px`,
            height: `${rawPageH}px`,
            transform: `scale(${visualScale})`,
            paddingTop: `${Math.round(rawPadTop * 0.52)}px`,
            paddingBottom: `${Math.round(rawPadBottom * 0.48)}px`,
            paddingLeft: `${rawPadLR}px`,
            paddingRight: `${rawPadLR}px`,
            fontFamily: fontCss,
            fontSize: `${rawFontPx}px`,
            lineHeight: Math.max(1.42, Math.min(1.56, s.lineHeight * 0.9)),
          }}
        >
          {/* Running Header (consistent top band so text starts symmetrically at top of every page) */}
          <div
            className="text-center tracking-[0.18em] uppercase text-stone-500 shrink-0 truncate"
            style={{
              height: `${Math.round(rawPadTop * 0.48)}px`,
              fontSize: `${Math.round(rawFontPx * 0.62)}px`,
              opacity: showHeader ? 0.85 : 0,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'center',
            }}
          >
            {showHeader ? headerText : '\u00A0'}
          </div>

          {/* Body */}
          <div
            data-page-body={page.pageNumber}
            className="flex-1 overflow-visible"
            style={{ minHeight: 0 }}
          >
            {page.isToc ? (
              <div>
                <h2
                  className="text-center font-medium tracking-[0.08em] uppercase text-stone-800"
                  style={{
                    fontSize: `${rawFontPx * 1.15}px`,
                    marginBottom: '16px',
                  }}
                >
                  Contents
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {(page.tocEntries ?? []).map((entry, idx) => (
                    <div
                      key={idx}
                      className="flex items-baseline justify-between gap-2 border-b border-dotted border-stone-300/90"
                      style={{
                        fontSize: `${rawFontPx * 0.88}px`,
                        lineHeight: 1.3,
                        paddingBottom: '2px',
                      }}
                    >
                      <span className="truncate">
                        {entry.label === 'Front Matter' ? entry.title : `${entry.label}: ${entry.title}`}
                      </span>
                      <span className="tabular-nums text-stone-500 shrink-0">{entry.pageNumber}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {page.isChapterStart && page.chapterLabel !== 'Front Matter' && (
                  <div
                    className="text-center"
                    style={{
                      paddingTop: 0,
                      marginBottom: '18px',
                    }}
                  >
                    <div
                      className="uppercase tracking-[0.2em] text-stone-500"
                      style={{ fontSize: `${rawFontPx * 0.68}px` }}
                    >
                      {page.chapterLabel}
                    </div>
                    <div
                      className="font-medium text-stone-900"
                      style={{
                        fontSize: `${rawFontPx * 1.56}px`,
                        lineHeight: 1.18,
                        marginTop: '4px',
                      }}
                    >
                      {page.chapterTitle}
                    </div>
                    <div
                      className="mx-auto bg-stone-300"
                      style={{
                        width: '40px',
                        height: '1px',
                        marginTop: '10px',
                      }}
                    />
                  </div>
                )}
                {renderBlocks(
                  page.blocks,
                  Boolean(page.isChapterStart && page.chapterLabel !== 'Front Matter' && s.dropCap),
                  s.firstLineIndent,
                  1
                )}
              </>
            )}
          </div>

          {/* Page Number Footer (symmetrically centered inside bottom margin) */}
          <div
            className="text-center text-stone-500 shrink-0 tabular-nums"
            style={{
              height: `${Math.round(rawPadBottom * 0.52)}px`,
              fontSize: `${Math.round(rawFontPx * 0.74)}px`,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              opacity: s.showPageNumbers && !page.isToc && page.chapterLabel !== 'Front Matter' ? 0.9 : 0,
            }}
          >
            {page.pageNumber}
          </div>
        </div>
      </div>
    );
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      if (format === 'pdf') {
        exportBookToPdfPrint(book, chapters);
      } else if (format === 'docx') {
        const { exportBookToDocx } = await import('../utils/export/docxExport');
        await exportBookToDocx(book, chapters);
      } else if (format === 'epub') {
        const { exportBookToEpub } = await import('../utils/export/epubExport');
        await exportBookToEpub(book, chapters);
      } else if (format === 'markdown') {
        exportBookToMarkdown(book, chapters);
      } else {
        exportBookToPlainText(book, chapters);
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: '#efece6', color: '#1c1917' }}
    >
      {/* Top Bar */}
      <div
        className="h-14 px-3 md:px-5 bg-white border-b border-stone-200 flex items-center justify-between gap-2 shrink-0"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="flex items-center gap-2.5 md:gap-4 min-w-0">
          <button
            onClick={onClose}
            className="h-8 px-2.5 md:px-3 rounded-lg border border-stone-300 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-stone-100 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Editor</span>
            <span className="sm:hidden">Back</span>
          </button>
          <div className="leading-tight min-w-0">
            <div className="text-xs md:text-sm font-semibold text-stone-900 truncate">{book.title}</div>
            <div className="text-[10.5px] md:text-[11px] text-stone-500 truncate">
              {totalWords.toLocaleString()} words • {pages.length} pages
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:block text-xs text-stone-600 tabular-nums font-medium">
            {trim.label} • {pages.length} pages
          </div>
          <button
            onClick={() => setMobileSettingsOpen(true)}
            className="md:hidden h-8 px-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Book Preview Stage */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <button
            disabled={safeIdx === 0}
            onClick={() => setPageIdx((i) => Math.max(0, i - step))}
            className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 border border-stone-300 shadow-md flex items-center justify-center hover:bg-white disabled:opacity-30 cursor-pointer"
            title="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            disabled={safeIdx + step >= pages.length}
            onClick={() => setPageIdx((i) => Math.min(pages.length - 1, i + step))}
            className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 border border-stone-300 shadow-md flex items-center justify-center hover:bg-white disabled:opacity-30 cursor-pointer"
            title="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div ref={stageRef} className="flex-1 overflow-auto flex items-center justify-center px-3 md:px-16 py-4 md:py-6">
            <div className="flex items-center justify-center shrink-0">
              {viewMode === 'spread' && !isMobile ? (
                <div className="flex items-stretch">
                  {leftPage && renderPageCard(leftPage, 'left')}
                  {rightPage && renderPageCard(rightPage, 'right')}
                </div>
              ) : (
                leftPage && renderPageCard(leftPage, 'single')
              )}
            </div>
          </div>

          {/* Bottom Preview Controls */}
          <div
            className="pb-4 md:pb-5 flex justify-center shrink-0 px-3"
            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="bg-white rounded-xl border border-stone-200 shadow-sm px-2 py-1.5 flex items-center gap-1.5 md:gap-2 text-xs">
              <button
                onClick={() => setPreviewZoom((z) => Math.max(40, z - 10))}
                className="w-7 h-7 rounded hover:bg-stone-100 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center tabular-nums font-medium">{previewZoom}%</span>
              <button
                onClick={() => setPreviewZoom((z) => Math.min(125, z + 10))}
                className="w-7 h-7 rounded hover:bg-stone-100 flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>

              <div className="hidden md:block w-px h-5 bg-stone-200 mx-1" />

              <button
                onClick={() => setViewMode('spread')}
                className={`hidden md:inline-flex px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors ${
                  viewMode === 'spread' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Spread View
              </button>
              <button
                onClick={() => setViewMode('single')}
                className={`hidden md:inline-flex px-3 py-1.5 rounded-lg font-medium cursor-pointer transition-colors ${
                  viewMode === 'single' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                Single Page
              </button>

              <span className="md:hidden text-[11px] text-stone-500 pl-2 pr-1 tabular-nums border-l border-stone-200">
                Page {safeIdx + 1} / {pages.length}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Backdrop for Export Settings Drawer */}
        {mobileSettingsOpen && (
          <div
            onClick={() => setMobileSettingsOpen(false)}
            className="fixed inset-0 bg-black/40 z-30 md:hidden"
          />
        )}

        {/* Right Export Settings Panel (fixed slide-over drawer on mobile, static panel on desktop) */}
        <aside
          className={`${
            mobileSettingsOpen ? 'translate-y-0' : 'translate-y-full md:translate-y-0'
          } fixed inset-x-0 w-full bottom-0 max-h-[88dvh] rounded-t-2xl md:rounded-none md:static md:max-h-none md:w-80 bg-white border-t md:border-t-0 md:border-l border-stone-200 p-5 flex flex-col justify-between overflow-y-auto shrink-0 z-40 transition-transform duration-200 shadow-2xl md:shadow-none`}
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-stone-900">Export & Print Settings</h2>
                <p className="text-[11.5px] text-stone-500 mt-0.5">
                  Ready for publishing, printing, or editing in Word.
                </p>
              </div>
              <button
                onClick={() => setMobileSettingsOpen(false)}
                className="md:hidden p-1.5 rounded-lg hover:bg-stone-100 text-stone-600 cursor-pointer"
                aria-label="Close export settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Format Grid */}
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'pdf', label: 'PDF', sub: 'Print-ready', icon: FileType2 },
                  { id: 'epub', label: 'EPUB', sub: 'E-book', icon: BookOpen },
                  { id: 'docx', label: 'DOCX', sub: 'Word', icon: FileText },
                  { id: 'markdown', label: 'Markdown', sub: '.md file', icon: FileCode2 },
                ] as const
              ).map((f) => {
                const Icon = f.icon;
                const active = format === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFormat(f.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-slate-800 bg-slate-50 ring-1 ring-slate-800'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-700" />
                      <div>
                        <div className="text-xs font-semibold text-stone-900">{f.label}</div>
                        <div className="text-[10.5px] text-stone-500">{f.sub}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Trim Size */}
            <label className="block space-y-1.5 text-xs">
              <span className="font-medium text-stone-700">Trim Size</span>
              <select
                value={s.trimSize}
                onChange={(e) => {
                  onUpdateSettings({ trimSize: e.target.value as TrimSizeId });
                  setPageIdx(0);
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-stone-900"
              >
                {TRIM_SIZES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label} ({t.description})
                  </option>
                ))}
              </select>
            </label>

            {/* Font */}
            <label className="block space-y-1.5 text-xs">
              <span className="font-medium text-stone-700">Font Family</span>
              <select
                value={s.fontFamily}
                onChange={(e) => onUpdateSettings({ fontFamily: e.target.value as FontFamilyId })}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-stone-900"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Margins */}
            <div className="space-y-2.5 text-xs">
              <div className="font-medium text-stone-700">Page Margins (Symmetric)</div>
              <label className="block space-y-1">
                <div className="flex justify-between text-stone-500">
                  <span>Top / Bottom</span>
                  <span className="tabular-nums">{s.marginTopIn.toFixed(2)}″</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.2}
                  step={0.04}
                  value={s.marginTopIn}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    onUpdateSettings({ marginTopIn: v, marginBottomIn: v });
                  }}
                  className="w-full accent-slate-800"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-stone-500">
                  <span>Left / Right</span>
                  <span className="tabular-nums">{s.marginLeftIn.toFixed(2)}″</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.2}
                  step={0.04}
                  value={s.marginLeftIn}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    onUpdateSettings({ marginLeftIn: v, marginRightIn: v });
                  }}
                  className="w-full accent-slate-800"
                />
              </label>
            </div>

            {/* Toggles */}
            <div className="space-y-2 pt-2 border-t border-stone-200 text-xs">
              {[
                { key: 'includeToc', label: 'Include Table of Contents' },
                { key: 'showPageNumbers', label: 'Auto Page Numbers' },
                { key: 'showRunningHeaders', label: 'Running Headers' },
                { key: 'startChaptersOnNewPage', label: 'Start Chapters on New Page' },
              ].map((item) => (
                <label key={item.key} className="flex items-center justify-between py-1 cursor-pointer">
                  <span className="text-stone-700 font-medium">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(s[item.key as keyof BookSettings])}
                    onChange={(e) => {
                      onUpdateSettings({ [item.key]: e.target.checked });
                      setPageIdx(0);
                    }}
                    className="w-4 h-4 accent-slate-800"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="pt-5 space-y-2">
            <button
              disabled={exporting}
              onClick={handleExport}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
            >
              {exporting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Download {format.toUpperCase()} ({pages.length} pages)
            </button>
            <button
              onClick={() => exportBookToPlainText(book, chapters)}
              className="w-full py-1.5 text-[11px] text-stone-500 hover:text-stone-800 cursor-pointer"
            >
              Or download plain text (.txt)
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
