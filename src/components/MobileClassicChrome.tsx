import React, { useEffect, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  ArrowUp,
  List,
  ListOrdered,
  Menu,
  Minus,
  MoreHorizontal,
  Plus,
  Redo2,
  Search,
  Settings,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { HIGHLIGHT_COLORS } from '../constants';
import type { BookSettings, ThemeMode } from '../types';

interface MobileClassicTopBarProps {
  chapterShortLabel: string;
  chapterWords: number;
  bookWords: number;
  currentPage: number;
  totalPages: number;
  settings: BookSettings;
  saveState: 'saved' | 'saving';
  onOpenSidebar: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onToggleAutoBreaks: () => void;
  onToggleFocus: () => void;
  onZoomChange: (zoom: number) => void;
}

export const MobileClassicTopBar: React.FC<MobileClassicTopBarProps> = ({
  chapterShortLabel,
  chapterWords,
  bookWords,
  currentPage,
  totalPages,
  settings,
  saveState,
  onOpenSidebar,
  onOpenSearch,
  onOpenSettings,
  onOpenExport,
  onChangeTheme,
  onToggleAutoBreaks,
  onToggleFocus,
  onZoomChange,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <header
        className="md:hidden shrink-0 px-3 pb-2 flex items-center justify-between gap-2 z-20"
        style={{
          background: 'var(--qp-canvas)',
          paddingTop: 'max(0.65rem, env(safe-area-inset-top, 0px))',
        }}
      >
        <button
          onClick={onOpenSidebar}
          aria-label="Open chapters"
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
          style={{
            background: 'color-mix(in srgb, var(--qp-surface) 82%, transparent)',
            color: 'var(--qp-text)',
            boxShadow: '0 2px 8px rgba(28, 25, 23, 0.06)',
            border: '1px solid color-mix(in srgb, var(--qp-border) 70%, transparent)',
          }}
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenSidebar}
          className="min-w-0 px-3 py-1 rounded-full text-[12.5px] font-medium truncate cursor-pointer"
          style={{ color: 'var(--qp-text-secondary)' }}
        >
          <span style={{ color: 'var(--qp-text)' }}>{chapterShortLabel}</span>
          <span className="opacity-45 mx-1.5">·</span>
          <span className="tabular-nums">{chapterWords.toLocaleString()}w</span>
        </button>

        <button
          onClick={() => setMoreOpen(true)}
          aria-label="More options"
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform"
          style={{
            background: 'color-mix(in srgb, var(--qp-surface) 82%, transparent)',
            color: 'var(--qp-text)',
            boxShadow: '0 2px 8px rgba(28, 25, 23, 0.06)',
            border: '1px solid color-mix(in srgb, var(--qp-border) 70%, transparent)',
          }}
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </header>

      {/* Clean "More" Bottom Sheet (hides all secondary complexity) */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-black/35 backdrop-blur-[1px]"
          />
          <div
            className="relative rounded-t-3xl px-5 pt-3 pb-6 border-t shadow-2xl space-y-4"
            style={{
              background: 'var(--qp-surface)',
              borderColor: 'var(--qp-border)',
              paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))',
            }}
          >
            <div className="w-10 h-1 rounded-full mx-auto opacity-30" style={{ background: 'var(--qp-text-muted)' }} />

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold" style={{ color: 'var(--qp-text)' }}>
                  Book Options
                </div>
                <div className="text-xs tabular-nums" style={{ color: 'var(--qp-text-muted)' }}>
                  {saveState === 'saving' ? 'Saving…' : 'Saved locally'} · {bookWords.toLocaleString()} words · p. {currentPage}/{totalPages}
                </div>
              </div>
              <button
                onClick={() => setMoreOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
                style={{ background: 'var(--qp-sidebar)', color: 'var(--qp-text-secondary)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Theme Pills */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--qp-text-muted)' }}>
                Paper Theme
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'light', label: 'Paper', bg: '#fcfaf5', fg: '#1f1b16' },
                    { id: 'sepia', label: 'Sepia', bg: '#f6ecda', fg: '#3a2b1d' },
                    { id: 'dark', label: 'Dark', bg: '#1a1a1f', fg: '#ece7df' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onChangeTheme(t.id)}
                    className="py-2 rounded-xl text-xs font-medium cursor-pointer border-2 transition-all"
                    style={{
                      background: t.bg,
                      color: t.fg,
                      borderColor: settings.theme === t.id ? 'var(--qp-accent)' : 'var(--qp-border)',
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Size & Auto Pages */}
            <div className="flex items-center justify-between gap-3 py-1">
              <span className="text-xs font-medium" style={{ color: 'var(--qp-text-secondary)' }}>
                Page Zoom
              </span>
              <div
                className="flex items-center gap-2 px-2 py-1 rounded-full border"
                style={{ borderColor: 'var(--qp-border)', background: 'var(--qp-sidebar)' }}
              >
                <button
                  onClick={() => onZoomChange(Math.max(80, settings.zoom - 10))}
                  className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-xs font-medium tabular-nums">
                  {settings.zoom}%
                </span>
                <button
                  onClick={() => onZoomChange(Math.min(130, settings.zoom + 10))}
                  className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 py-1">
              <span className="text-xs font-medium" style={{ color: 'var(--qp-text-secondary)' }}>
                Live Auto Pages
              </span>
              <button
                onClick={onToggleAutoBreaks}
                className="px-3 py-1 rounded-full text-xs font-semibold cursor-pointer"
                style={{
                  background: settings.autoPageBreaks ? 'var(--qp-accent)' : 'var(--qp-badge-bg)',
                  color: settings.autoPageBreaks ? 'var(--qp-accent-text)' : 'var(--qp-text-secondary)',
                }}
              >
                {settings.autoPageBreaks ? 'On' : 'Off'}
              </button>
            </div>

            {/* Secondary Actions */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t" style={{ borderColor: 'var(--qp-border)' }}>
              <button
                onClick={() => {
                  setMoreOpen(false);
                  onOpenSearch();
                }}
                className="py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ borderColor: 'var(--qp-border)', background: 'var(--qp-sidebar)' }}
              >
                <Search className="w-3.5 h-3.5" />
                Find & Replace
              </button>
              <button
                onClick={() => {
                  setMoreOpen(false);
                  onToggleFocus();
                }}
                className="py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ borderColor: 'var(--qp-border)', background: 'var(--qp-sidebar)' }}
              >
                Focus Mode
              </button>
              <button
                onClick={() => {
                  setMoreOpen(false);
                  onOpenSettings();
                }}
                className="py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ borderColor: 'var(--qp-border)', background: 'var(--qp-sidebar)' }}
              >
                <Settings className="w-3.5 h-3.5" />
                Settings & Backup
              </button>
              <button
                onClick={() => {
                  setMoreOpen(false);
                  onOpenExport();
                }}
                className="py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ background: 'var(--qp-accent)', color: 'var(--qp-accent-text)' }}
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Export Book
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

interface MobileClassicDockProps {
  editor: Editor | null;
  onOpenExport: () => void;
}

export const MobileClassicDock: React.FC<MobileClassicDockProps> = ({ editor, onOpenExport }) => {
  const [aaOpen, setAaOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aaOpen) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setAaOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [aaOpen]);

  const itemBtn = (active?: boolean) =>
    `w-9 h-9 rounded-full flex items-center justify-center text-[13px] cursor-pointer active:scale-95 transition-all ${
      active
        ? 'bg-[var(--qp-sidebar-active)] text-[var(--qp-accent)]'
        : 'text-[var(--qp-text-secondary)]'
    }`;

  return (
    <div
      ref={dockRef}
      className="md:hidden fixed inset-x-3 z-20 flex flex-col items-center pointer-events-none"
      style={{ bottom: 'max(14px, env(safe-area-inset-bottom, 0px))' }}
    >
      {/* Compact Aa Style Popover */}
      {aaOpen && (
        <div
          className="pointer-events-auto mb-2.5 w-full max-w-sm rounded-2xl border shadow-2xl p-3 space-y-2.5"
          style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
        >
          <div className="flex items-center justify-between gap-1">
            {[
              { label: 'Body', active: editor?.isActive('paragraph'), run: () => editor?.chain().focus().setParagraph().run() },
              { label: 'H1', active: editor?.isActive('heading', { level: 1 }), run: () => editor?.chain().focus().toggleHeading({ level: 1 }).run() },
              { label: 'H2', active: editor?.isActive('heading', { level: 2 }), run: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
              { label: 'H3', active: editor?.isActive('heading', { level: 3 }), run: () => editor?.chain().focus().toggleHeading({ level: 3 }).run() },
            ].map((h) => (
              <button
                key={h.label}
                onClick={h.run}
                className="flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  background: h.active ? 'var(--qp-accent)' : 'var(--qp-sidebar)',
                  color: h.active ? 'var(--qp-accent-text)' : 'var(--qp-text-secondary)',
                }}
              >
                {h.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-1">
            <button onClick={() => editor?.chain().focus().undo().run()} className={itemBtn(false)} aria-label="Undo">
              <Undo2 className="w-4 h-4" />
            </button>
            <button onClick={() => editor?.chain().focus().redo().run()} className={itemBtn(false)} aria-label="Redo">
              <Redo2 className="w-4 h-4" />
            </button>
            <button onClick={() => editor?.chain().focus().setTextAlign('left').run()} className={itemBtn(editor?.isActive({ textAlign: 'left' }))} aria-label="Align left">
              <AlignLeft className="w-4 h-4" />
            </button>
            <button onClick={() => editor?.chain().focus().setTextAlign('center').run()} className={itemBtn(editor?.isActive({ textAlign: 'center' }))} aria-label="Align center">
              <AlignCenter className="w-4 h-4" />
            </button>
            <button onClick={() => editor?.chain().focus().setTextAlign('justify').run()} className={itemBtn(editor?.isActive({ textAlign: 'justify' }))} aria-label="Justify">
              <AlignJustify className="w-4 h-4" />
            </button>
            <button onClick={() => editor?.chain().focus().toggleBulletList().run()} className={itemBtn(editor?.isActive('bulletList'))} aria-label="Bullet list">
              <List className="w-4 h-4" />
            </button>
            <button onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={itemBtn(editor?.isActive('orderedList'))} aria-label="Numbered list">
              <ListOrdered className="w-4 h-4" />
            </button>
            <button onClick={() => editor?.chain().focus().setSceneBreak().run()} className={itemBtn(false)} aria-label="Scene break">
              <Sparkles className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between pt-1.5 border-t" style={{ borderColor: 'var(--qp-border)' }}>
            <span className="text-[11px] font-medium" style={{ color: 'var(--qp-text-muted)' }}>
              Highlight
            </span>
            <div className="flex items-center gap-2">
              {HIGHLIGHT_COLORS.slice(0, 4).map((c) => (
                <button
                  key={c.name}
                  onClick={() => editor?.chain().focus().toggleHighlight({ color: c.value }).run()}
                  className="w-5 h-5 rounded-full border cursor-pointer"
                  style={{ background: c.value, borderColor: 'rgba(0,0,0,0.12)' }}
                  aria-label={`Highlight ${c.name}`}
                />
              ))}
              <button
                onClick={() => editor?.chain().focus().unsetHighlight().run()}
                className="text-[11px] px-1.5 py-0.5 rounded cursor-pointer"
                style={{ color: 'var(--qp-text-secondary)', background: 'var(--qp-sidebar)' }}
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Floating Classic Paper Pill Dock */}
      <div
        className="pointer-events-auto w-full max-w-sm px-2 py-1.5 rounded-full flex items-center justify-between"
        style={{
          background: 'var(--qp-surface)',
          border: '1px solid color-mix(in srgb, var(--qp-border) 85%, transparent)',
          boxShadow: '0 10px 30px rgba(28, 25, 23, 0.16), 0 2px 6px rgba(28, 25, 23, 0.06)',
        }}
      >
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={`${itemBtn(editor?.isActive('bold'))} font-serif font-bold text-[15px]`}
            aria-label="Bold"
          >
            B
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={`${itemBtn(editor?.isActive('italic'))} font-serif italic text-[15px]`}
            aria-label="Italic"
          >
            I
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
            className={`${itemBtn(editor?.isActive('underline'))} font-serif underline text-[14px]`}
            aria-label="Underline"
          >
            U
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            className={`${itemBtn(editor?.isActive('blockquote'))} font-serif text-[15px]`}
            aria-label="Quote"
          >
            “”
          </button>
          <button
            onClick={() => editor?.chain().focus().setPageBreak().run()}
            className="h-9 px-2.5 rounded-full flex items-center justify-center text-[11px] font-semibold cursor-pointer active:scale-95 transition-all"
            style={{ background: 'var(--qp-sidebar)', color: 'var(--qp-text-secondary)' }}
            aria-label="Insert page break"
          >
            +Pg
          </button>
          <button
            onClick={() => setAaOpen((v) => !v)}
            className={`${itemBtn(aaOpen)} font-medium text-[12.5px]`}
            aria-label="More formatting"
          >
            Aa
          </button>
        </div>

        <button
          onClick={onOpenExport}
          aria-label="Export and preview book"
          className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform shrink-0"
          style={{
            background: 'var(--qp-accent)',
            color: 'var(--qp-accent-text)',
            boxShadow: '0 4px 12px rgba(30, 58, 95, 0.25)',
          }}
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
