import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import FontFamily from '@tiptap/extension-font-family';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Typography from '@tiptap/extension-typography';
import {
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  SeparatorHorizontal,
  Sparkles,
} from 'lucide-react';
import { getFontCss, VISUAL_PAGE_GAP_PX } from '../constants';
import { useIsMobile } from '../hooks/useIsMobile';
import { createAutoPaginationExtension } from '../extensions/AutoPagination';
import { PageBreak } from '../extensions/PageBreak';
import { SceneBreak } from '../extensions/SceneBreak';
import type { BookSettings, Chapter, TiptapNode } from '../types';
import { getPageGeometry } from '../utils/pagination';
import { estimatePagesFromWords } from '../utils/wordCount';
import { FloatingToolbar } from './FloatingToolbar';
import { ChapterReadSection } from './ChapterReadSection';

interface EditorCanvasProps {
  bookId: string;
  bookTitle: string;
  chapters: Chapter[];
  activeChapter: Chapter;
  settings: BookSettings;
  startingPageNumber: number;
  focusMode: boolean;
  scrollRequest: { chapterId: string; nonce: number } | null;
  onEditorReady: (editor: Editor | null) => void;
  onContentChange: (chapterId: string, content: TiptapNode) => void;
  onUpdateChapterMeta: (chapterId: string, patch: Partial<Pick<Chapter, 'label' | 'title'>>) => void;
  onPageStats: (stats: { chapterPages: number; currentPage: number }) => void;
  onAddComment: (excerpt: string) => void;
  onSelectChapterInline: (chapterId: string) => void;
  onVisibleChapterChange: (chapterId: string) => void;
}

interface SlashItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  run: (editor: Editor) => void;
}

const SLASH_ITEMS: SlashItem[] = [
  {
    id: 'page',
    label: 'Page Break',
    description: 'Start a new page (Ctrl+Enter)',
    icon: <SeparatorHorizontal className="w-4 h-4" />,
    run: (e) => e.chain().focus().setPageBreak().run(),
  },
  {
    id: 'scene',
    label: 'Scene Break',
    description: 'Insert ornamental ✦ ✦ ✦ divider',
    icon: <Sparkles className="w-4 h-4" />,
    run: (e) => e.chain().focus().setSceneBreak().run(),
  },
  {
    id: 'h1',
    label: 'Heading 1',
    description: 'Large section heading',
    icon: <Heading1 className="w-4 h-4" />,
    run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    id: 'h2',
    label: 'Heading 2',
    description: 'Medium subsection heading',
    icon: <Heading2 className="w-4 h-4" />,
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    id: 'quote',
    label: 'Blockquote',
    description: 'Indented italic quotation',
    icon: <Quote className="w-4 h-4" />,
    run: (e) => e.chain().focus().toggleBlockquote().run(),
  },
  {
    id: 'ul',
    label: 'Bullet List',
    description: 'Unordered list',
    icon: <List className="w-4 h-4" />,
    run: (e) => e.chain().focus().toggleBulletList().run(),
  },
  {
    id: 'ol',
    label: 'Numbered List',
    description: 'Ordered list',
    icon: <ListOrdered className="w-4 h-4" />,
    run: (e) => e.chain().focus().toggleOrderedList().run(),
  },
];

interface LiveChapterCardProps {
  bookTitle: string;
  chapter: Chapter;
  settings: BookSettings;
  isMobile: boolean;
  pageWidthPx: number;
  pageHeightPx: number;
  usableHeightPx: number;
  padTop: number;
  padBottom: number;
  padLeft: number;
  padRight: number;
  scaledFontSize: number;
  startingPageNumber: number;
  autoFocus: boolean;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onEditorReady: (editor: Editor | null) => void;
  onContentChange: (content: TiptapNode) => void;
  onUpdateChapterMeta: (patch: Partial<Pick<Chapter, 'label' | 'title'>>) => void;
  onPageStats: (stats: { chapterPages: number; currentPage: number }) => void;
  onAddComment: (excerpt: string) => void;
  onSlashOpen: (pos: { top: number; left: number }) => void;
  onSlashClose: () => void;
}

const LiveChapterCard: React.FC<LiveChapterCardProps> = ({
  bookTitle,
  chapter,
  settings,
  isMobile,
  pageWidthPx,
  pageHeightPx,
  usableHeightPx,
  padTop,
  padBottom,
  padLeft,
  padRight,
  scaledFontSize,
  startingPageNumber,
  autoFocus,
  scrollRef,
  onEditorReady,
  onContentChange,
  onUpdateChapterMeta,
  onPageStats,
  onAddComment,
  onSlashOpen,
  onSlashClose,
}) => {
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerHeight, setHeaderHeight] = useState(110);
  const [lastPageNum, setLastPageNum] = useState(startingPageNumber);

  const handleStats = useMemo(
    () => (stats: { chapterPages: number; currentPage: number }) => {
      setLastPageNum(startingPageNumber + Math.max(0, stats.chapterPages - 1));
      onPageStats(stats);
    },
    [onPageStats, startingPageNumber]
  );

  const optionsRef = useRef({
    enabled: settings.autoPageBreaks,
    usableHeightPx,
    marginTopPx: padTop,
    marginBottomPx: padBottom,
    gapPx: VISUAL_PAGE_GAP_PX,
    startingPageNumber,
    headerOffsetPx: chapter.section === 'front' ? 0 : headerHeight,
    bookTitle,
    chapterTitle: chapter.section === 'front' ? '' : chapter.title,
    showRunningHeaders: settings.showRunningHeaders,
    showPageNumbers: settings.showPageNumbers && chapter.section !== 'front',
    isMobile,
    onPageStats: handleStats,
  });

  optionsRef.current = {
    enabled: settings.autoPageBreaks,
    usableHeightPx,
    marginTopPx: padTop,
    marginBottomPx: padBottom,
    gapPx: VISUAL_PAGE_GAP_PX,
    startingPageNumber,
    headerOffsetPx: chapter.section === 'front' ? 0 : headerHeight,
    bookTitle,
    chapterTitle: chapter.section === 'front' ? '' : chapter.title,
    showRunningHeaders: settings.showRunningHeaders,
    showPageNumbers: settings.showPageNumbers && chapter.section !== 'front',
    isMobile,
    onPageStats: handleStats,
  };

  const autoPaginationExt = useMemo(
    () => createAutoPaginationExtension(() => optionsRef.current),
    []
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      TextStyle,
      Color,
      FontFamily,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false, autolink: true }),
      Subscript,
      Superscript,
      Typography,
      Placeholder.configure({
        placeholder: 'Begin writing your chapter… (Type / for commands, Ctrl+Enter for a page break)',
      }),
      PageBreak,
      SceneBreak,
      autoPaginationExt,
    ],
    content: chapter.content,
    editorProps: {
      attributes: {
        class: 'qp-editor-prose',
        spellcheck: 'true',
      },
      handleKeyDown: (view, event) => {
        if (event.key === '/' && !event.ctrlKey && !event.metaKey) {
          const { from } = view.state.selection;
          const $pos = view.state.doc.resolve(from);
          const before = $pos.parent.textBetween(0, $pos.parentOffset);
          if (before === '' || before.endsWith(' ')) {
            const coords = view.coordsAtPos(from);
            onSlashOpen({
              top: Math.max(64, Math.min(window.innerHeight - 385, coords.bottom + 8)),
              left: Math.min(window.innerWidth - 260, Math.max(16, coords.left)),
            });
          }
        } else if (event.key === 'Escape') {
          onSlashClose();
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onContentChange(ed.getJSON() as TiptapNode);

      if (settings.typewriterMode && scrollRef.current) {
        try {
          const coords = ed.view.coordsAtPos(ed.state.selection.from);
          const scroller = scrollRef.current;
          const rect = scroller.getBoundingClientRect();
          const targetY = rect.top + rect.height * 0.45;
          const delta = coords.top - targetY;
          if (Math.abs(delta) > 36) {
            scroller.scrollBy({ top: delta, behavior: 'smooth' });
          }
        } catch {
          // ignore transient selection errors
        }
      }
    },
  });

  useEffect(() => {
    onEditorReady(editor);
    if (editor && autoFocus) {
      requestAnimationFrame(() => {
        if (!editor.isDestroyed) editor.commands.focus();
      });
    }
    return () => onEditorReady(null);
  }, [editor, onEditorReady, autoFocus]);

  // Measure chapter header height for exact page 1 pagination offset
  useEffect(() => {
    if (!headerRef.current) {
      setHeaderHeight(0);
      return;
    }
    setHeaderHeight(headerRef.current.getBoundingClientRect().height + 24);
  }, [chapter.label, chapter.title, chapter.section, settings.zoom, isMobile]);

  // Re-trigger pagination when layout/typography settings change
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const t = setTimeout(() => {
      if (!editor.isDestroyed) {
        editor.view.dispatch(editor.state.tr.setMeta('recomputePages', Date.now()));
      }
    }, 60);
    return () => clearTimeout(t);
  }, [
    editor,
    settings.autoPageBreaks,
    settings.fontFamily,
    settings.fontSize,
    settings.lineHeight,
    settings.trimSize,
    settings.zoom,
    settings.firstLineIndent,
    settings.dropCap,
    startingPageNumber,
    headerHeight,
    isMobile,
  ]);

  const fontCss = getFontCss(settings.fontFamily);

  return (
    <section
      data-chapter-id={chapter.id}
      className="qp-paper-card relative z-10 shrink-0 rounded-none md:rounded-[2px] transition-colors w-full md:w-auto md:scroll-mt-6 flex flex-col"
      style={
        {
          width: isMobile ? '100%' : `${pageWidthPx}px`,
          maxWidth: isMobile ? '100%' : 'calc(100vw - 32px)',
          minHeight: isMobile ? 'auto' : `${pageHeightPx}px`,
          paddingTop: `${padTop}px`,
          paddingBottom: `${padBottom}px`,
          paddingLeft: `${padLeft}px`,
          paddingRight: `${padRight}px`,
          fontFamily: fontCss,
          fontSize: `${scaledFontSize}px`,
          lineHeight: isMobile ? Math.max(1.68, settings.lineHeight) : settings.lineHeight,
          '--qp-pad-x': `${padLeft}px`,
          '--qp-pad-left': `${padLeft}px`,
          '--qp-pad-right': `${padRight}px`,
        } as React.CSSProperties
      }
    >
      <div className="flex-1 qp-margin-guide">
        {chapter.section !== 'front' && (
          <div
            ref={headerRef}
            className="text-center select-text"
            style={{
              paddingTop: 0,
              marginBottom: isMobile ? '22px' : '26px',
            }}
          >
            <input
              value={chapter.label}
              onChange={(e) => onUpdateChapterMeta({ label: e.target.value })}
              className="w-full text-center bg-transparent outline-none uppercase tracking-[0.2em]"
              style={{
                fontSize: '0.72em',
                color: 'var(--qp-text-muted)',
                fontFamily: fontCss,
              }}
              placeholder="Chapter 1"
            />
            <textarea
              rows={1}
              value={chapter.title}
              onChange={(e) => {
                onUpdateChapterMeta({ title: e.target.value.replace(/\n/g, ' ') });
                e.currentTarget.style.height = 'auto';
                e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
              }}
              ref={(el) => {
                if (el) {
                  el.style.height = 'auto';
                  el.style.height = `${el.scrollHeight}px`;
                }
              }}
              className="w-full text-center bg-transparent outline-none font-medium mt-1.5 resize-none overflow-hidden break-words"
              style={{
                fontSize: isMobile ? '1.48em' : '1.78em',
                lineHeight: 1.2,
                color: 'var(--qp-text)',
                fontFamily: fontCss,
              }}
              placeholder="Chapter Title"
            />
            <div
              className="mx-auto mt-4"
              style={{ width: '44px', height: '1px', background: 'var(--qp-border)' }}
            />
          </div>
        )}

        <div
          className={`${settings.firstLineIndent ? 'qp-indent' : ''} ${
            settings.dropCap && chapter.section !== 'front' ? 'qp-drop-cap' : ''
          }`}
        >
          {editor && (
            <>
              <FloatingToolbar editor={editor} onAddComment={onAddComment} />
              <EditorContent editor={editor} />
            </>
          )}
        </div>
      </div>

      {/* Real bottom page number (folio) on the final page of this chapter */}
      {settings.showPageNumbers && chapter.section !== 'front' && (
        <div
          className="text-center select-none pointer-events-none"
          style={{
            paddingTop: '20px',
            marginBottom: `-${Math.round(padBottom * 0.56)}px`,
          }}
        >
          <span className="qp-live-folio">{lastPageNum}</span>
        </div>
      )}
    </section>
  );
};

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  bookId,
  bookTitle,
  chapters,
  activeChapter,
  settings,
  startingPageNumber,
  focusMode,
  scrollRequest,
  onEditorReady,
  onContentChange,
  onUpdateChapterMeta,
  onPageStats,
  onAddComment,
  onSelectChapterInline,
  onVisibleChapterChange,
}) => {
  const isMobile = useIsMobile();
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeEditorRef = useRef<Editor | null>(null);
  const shouldAutoFocusRef = useRef(false);
  const [slashMenu, setSlashMenu] = useState<{ open: boolean; top: number; left: number }>({
    open: false,
    top: 0,
    left: 0,
  });

  const sortedChapters = useMemo(
    () => [...chapters].sort((a, b) => a.order - b.order),
    [chapters]
  );

  const geometry = useMemo(
    () => getPageGeometry(settings, settings.zoom / 100),
    [settings]
  );

  const scaledFontSize = Math.round(
    (isMobile ? Math.max(16, Math.min(20, settings.fontSize)) : settings.fontSize) *
      (settings.zoom / 100)
  );
  const padLeft = isMobile ? 20 : geometry.marginLeftPx;
  const padRight = isMobile ? 20 : geometry.marginRightPx;
  const padTop = isMobile ? 24 : geometry.marginTopPx;
  const padBottom = isMobile ? 38 : geometry.marginBottomPx;
  // On mobile, size each live book sheet cleanly so almost one full page fits on screen with Page N+1 peeking below!
  const mobileUsableH =
    typeof window !== 'undefined' ? Math.max(420, Math.min(540, Math.round(window.innerHeight * 0.62))) : 490;
  const usableHeightPx = isMobile ? mobileUsableH : geometry.usableHeightPx;

  const handleEditorReady = useMemo(
    () => (ed: Editor | null) => {
      activeEditorRef.current = ed;
      onEditorReady(ed);
    },
    [onEditorReady]
  );

  // Instant accurate jump when user clicks a chapter in the Sidebar or Find & Replace
  useEffect(() => {
    if (!scrollRequest || !scrollRef.current) return;
    shouldAutoFocusRef.current = false;
    let raf2: number | null = null;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const target = scrollRef.current?.querySelector(
          `[data-chapter-id="${scrollRequest.chapterId}"]`
        );
        if (target instanceof HTMLElement && scrollRef.current) {
          const root = scrollRef.current;
          const topOffset = isMobile ? 0 : 24;
          const targetTop =
            target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - topOffset;
          root.scrollTo({ top: Math.max(0, targetTop), behavior: 'auto' });
        }
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2 !== null) cancelAnimationFrame(raf2);
    };
  }, [scrollRequest, isMobile]);

  // Reset scroll to top only when switching to a completely different book
  const prevBookRef = useRef(bookId);
  useEffect(() => {
    if (prevBookRef.current !== bookId) {
      prevBookRef.current = bookId;
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    }
  }, [bookId]);

  // Scroll-spy: gently highlight whichever chapter is currently most visible in the viewport
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;

    const ratioMap = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.chapterId;
          if (!id) continue;
          if (entry.isIntersecting) ratioMap.set(id, entry.intersectionRatio);
          else ratioMap.delete(id);
        }
        // Pick the chapter closest to the top of the visible viewport among intersecting ones
        const rootTop = root.getBoundingClientRect().top;
        let bestId: string | null = null;
        let bestDist = Infinity;
        for (const id of ratioMap.keys()) {
          const el = root.querySelector(`[data-chapter-id="${id}"]`);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const dist = Math.abs(rect.top - rootTop - 60);
          if (rect.bottom > rootTop + 80 && dist < bestDist) {
            bestDist = dist;
            bestId = id;
          }
        }
        if (bestId) onVisibleChapterChange(bestId);
      },
      {
        root,
        threshold: [0, 0.1, 0.25, 0.5],
      }
    );

    const sections = root.querySelectorAll('[data-chapter-id]');
    sections.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [sortedChapters, activeChapter.id, onVisibleChapterChange]);

  // Close slash menu on outside click
  useEffect(() => {
    if (!slashMenu.open) return;
    const close = () => setSlashMenu((s) => ({ ...s, open: false }));
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [slashMenu.open]);

  const executeSlash = (item: SlashItem) => {
    const editor = activeEditorRef.current;
    if (!editor) return;
    const { from } = editor.state.selection;
    const before = editor.state.doc.textBetween(Math.max(0, from - 1), from);
    if (before === '/') {
      editor.chain().focus().deleteRange({ from: from - 1, to: from }).run();
    }
    item.run(editor);
    setSlashMenu((s) => ({ ...s, open: false }));
  };

  // Precompute starting page numbers per chapter for visual continuity
  const pageStartMap = useMemo(() => {
    const map = new Map<string, number>();
    let cursor = 1;
    for (const ch of sortedChapters) {
      map.set(ch.id, cursor);
      cursor += Math.max(
        estimatePagesFromWords(ch.wordCount, settings.trimSize),
        ch.pageBreakCount + 1
      );
    }
    return map;
  }, [sortedChapters, settings.trimSize]);

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto overflow-x-hidden md:overflow-x-auto px-2.5 md:px-8 pt-1 md:py-8 block"
      style={{ background: 'var(--qp-canvas)' }}
    >
      <div
        className={`w-full md:w-fit mx-auto flex flex-col items-center gap-3 md:gap-8 ${focusMode ? 'md:mt-2' : ''}`}
        style={{ paddingBottom: settings.typewriterMode ? '45vh' : isMobile ? '104px' : '120px' }}
      >
        {sortedChapters.map((ch, idx) => {
          const isActive = ch.id === activeChapter.id;
          const chStartPage = isActive
            ? startingPageNumber
            : pageStartMap.get(ch.id) ?? 1;

          return (
            <React.Fragment key={ch.id}>
              {idx > 0 && (
                <div
                  className="w-full shrink-0 flex items-center justify-center gap-3 py-1.5 md:py-0 px-2 md:px-0 select-none"
                  style={{
                    background: 'transparent',
                    width: isMobile ? '100%' : `${geometry.pageWidthPx}px`,
                    maxWidth: '100%',
                  }}
                  aria-hidden="true"
                >
                  <span
                    className="hidden md:block flex-1 border-t border-dashed"
                    style={{ borderColor: 'var(--qp-page-line)' }}
                  />
                  <span
                    className="text-[10.5px] font-medium tracking-[0.08em] uppercase whitespace-nowrap"
                    style={{ color: 'var(--qp-text-muted)' }}
                  >
                    {ch.section === 'front' ? ch.label : `${ch.label}  •  Page ${chStartPage}`}
                  </span>
                  <span
                    className="hidden md:block flex-1 border-t border-dashed"
                    style={{ borderColor: 'var(--qp-page-line)' }}
                  />
                </div>
              )}

              {isActive ? (
                <LiveChapterCard
                  key={`${bookId}:${ch.id}`}
                  bookTitle={bookTitle}
                  chapter={ch}
                  settings={settings}
                  isMobile={isMobile}
                  pageWidthPx={geometry.pageWidthPx}
                  pageHeightPx={geometry.pageHeightPx}
                  usableHeightPx={usableHeightPx}
                  padTop={padTop}
                  padBottom={padBottom}
                  padLeft={padLeft}
                  padRight={padRight}
                  scaledFontSize={scaledFontSize}
                  startingPageNumber={startingPageNumber}
                  autoFocus={shouldAutoFocusRef.current}
                  scrollRef={scrollRef}
                  onEditorReady={handleEditorReady}
                  onContentChange={(c) => onContentChange(ch.id, c)}
                  onUpdateChapterMeta={(patch) => onUpdateChapterMeta(ch.id, patch)}
                  onPageStats={onPageStats}
                  onAddComment={onAddComment}
                  onSlashOpen={(pos) => setSlashMenu({ open: true, ...pos })}
                  onSlashClose={() => setSlashMenu((s) => (s.open ? { ...s, open: false } : s))}
                />
              ) : (
                <ChapterReadSection
                  chapter={ch}
                  settings={settings}
                  isMobile={isMobile}
                  pageWidthPx={geometry.pageWidthPx}
                  pageHeightPx={geometry.pageHeightPx}
                  padTop={padTop}
                  padBottom={padBottom}
                  padLeft={padLeft}
                  padRight={padRight}
                  scaledFontSize={scaledFontSize}
                  pageNumber={chStartPage}
                  onActivate={() => {
                    shouldAutoFocusRef.current = true;
                    onSelectChapterInline(ch.id);
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Slash Command Popover */}
      {slashMenu.open && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-50 w-60 rounded-xl border shadow-2xl py-1.5 overflow-hidden"
          style={{
            top: slashMenu.top,
            left: slashMenu.left,
            background: 'var(--qp-surface)',
            borderColor: 'var(--qp-border)',
          }}
        >
          <div
            className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--qp-text-muted)' }}
          >
            Insert Block
          </div>
          {SLASH_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => executeSlash(item)}
              className="w-full px-3 py-1.5 flex items-center gap-2.5 text-left hover:bg-[var(--qp-sidebar-hover)] cursor-pointer transition-colors"
            >
              <span
                className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 border"
                style={{
                  background: 'var(--qp-sidebar)',
                  borderColor: 'var(--qp-border)',
                  color: 'var(--qp-text-secondary)',
                }}
              >
                {item.icon}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-medium" style={{ color: 'var(--qp-text)' }}>
                  {item.label}
                </div>
                <div className="text-[10.5px] truncate" style={{ color: 'var(--qp-text-muted)' }}>
                  {item.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
