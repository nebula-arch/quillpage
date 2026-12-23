import React, { useState, useRef, useEffect } from 'react';
import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowRight,
  Bold,
  ChevronDown,
  Feather,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Moon,
  Palette,
  PanelLeft,
  Quote,
  Redo2,
  Search,
  SeparatorHorizontal,
  Settings,
  Sparkles,
  Strikethrough,
  Sun,
  Underline,
  Undo2,
  BookOpen,
} from 'lucide-react';
import { HIGHLIGHT_COLORS, TEXT_COLORS } from '../constants';
import type { BookSettings, ThemeMode } from '../types';

interface TopToolbarProps {
  editor: Editor | null;
  bookTitle: string;
  settings: BookSettings;
  focusMode: boolean;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onToggleFocus: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onOpenExport: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onToggleAutoBreaks: () => void;
  dailyWords: number;
  chapterLabel: string;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  editor,
  bookTitle,
  settings,
  focusMode,
  sidebarOpen,
  onToggleSidebar,
  onToggleFocus,
  onChangeTheme,
  onOpenExport,
  onOpenSearch,
  onOpenSettings,
  onToggleAutoBreaks,
  dailyWords,
  chapterLabel,
}) => {
  const [openMenu, setOpenMenu] = useState<'heading' | 'color' | 'highlight' | 'theme' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const currentHeadingLabel = () => {
    if (!editor) return 'Normal';
    if (editor.isActive('heading', { level: 1 })) return 'Heading 1';
    if (editor.isActive('heading', { level: 2 })) return 'Heading 2';
    if (editor.isActive('heading', { level: 3 })) return 'Heading 3';
    return 'Normal';
  };

  const goalPct = Math.min(100, Math.round((dailyWords / Math.max(1, settings.dailyWordGoal)) * 100));

  const btn = (active?: boolean, extra = '') =>
    `h-8 min-w-8 px-1.5 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
      active
        ? 'bg-[var(--qp-sidebar-active)] text-[var(--qp-accent)]'
        : 'text-[var(--qp-text-secondary)] hover:bg-[var(--qp-sidebar-hover)] hover:text-[var(--qp-text)]'
    } ${extra}`;

  if (focusMode) {
    return (
      <header
        className="h-12 px-4 flex items-center justify-between border-b shrink-0 transition-opacity opacity-70 hover:opacity-100"
        style={{
          background: 'var(--qp-surface)',
          borderColor: 'var(--qp-border)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-sm font-medium truncate" style={{ color: 'var(--qp-text-secondary)' }}>
            {chapterLabel}
          </span>
        </div>

        <div
          className="px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2 relative overflow-hidden"
          style={{ background: 'var(--qp-badge-bg)', color: 'var(--qp-text)' }}
          title={`Daily writing goal: ${dailyWords.toLocaleString()} / ${settings.dailyWordGoal.toLocaleString()} words`}
        >
          <div
            className="absolute inset-y-0 left-0 opacity-25 transition-all"
            style={{ width: `${goalPct}%`, background: 'var(--qp-accent)' }}
          />
          <span className="relative z-10 tabular-nums">
            <strong>{dailyWords.toLocaleString()}</strong> / {settings.dailyWordGoal.toLocaleString()} today
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() =>
              onChangeTheme(settings.theme === 'dark' ? 'light' : settings.theme === 'light' ? 'sepia' : 'dark')
            }
            className={btn(false)}
            title="Cycle theme (Light / Sepia / Dark)"
          >
            {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleFocus}
            className="h-8 px-2.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            style={{ background: 'var(--qp-sidebar-hover)', color: 'var(--qp-text)' }}
            title="Exit Focus Mode (Esc)"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Exit Focus
          </button>
        </div>
      </header>
    );
  }

  return (
    <header
      ref={menuRef}
      className="flex flex-col md:flex-row md:h-14 md:px-3 md:items-center md:justify-between md:gap-2 border-b shrink-0 z-20"
      style={{
        background: 'var(--qp-surface)',
        borderColor: 'var(--qp-border)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      {/* Row 1 (mobile) / Left+Right shell (desktop via contents) */}
      <div className="h-12 px-2.5 md:h-auto md:px-0 flex items-center justify-between gap-2 md:contents">
        {/* Left Brand + Sidebar Toggle */}
        <div className="flex items-center gap-2 min-w-0 md:shrink-0">
          <button
            onClick={onToggleSidebar}
            className={btn(sidebarOpen, 'h-9 w-9 md:h-8 md:w-8')}
            title="Toggle Sidebar"
            aria-label="Toggle Sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 pr-1 min-w-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'var(--qp-accent)', color: 'var(--qp-accent-text)' }}
            >
              <Feather className="w-4 h-4" />
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-[13px] md:text-sm font-semibold tracking-tight truncate" style={{ color: 'var(--qp-text)' }}>
                <span className="md:hidden">{bookTitle}</span>
                <span className="hidden md:inline">QuillPage</span>
              </div>
              <div
                className="text-[10.5px] md:text-[11px] max-w-[140px] truncate"
                style={{ color: 'var(--qp-text-muted)' }}
                title={bookTitle}
              >
                <span className="md:hidden">{chapterLabel}</span>
                <span className="hidden md:inline">{bookTitle}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Actions (stays pinned on mobile row 1, order-3 on desktop) */}
        <div className="flex items-center gap-1 md:gap-1.5 shrink-0 md:order-3">
          <button onClick={onOpenSearch} className={btn(false, 'h-9 w-9 md:h-8 md:w-8')} title="Find & Replace (Ctrl+F)">
            <Search className="w-4 h-4" />
          </button>
          <button onClick={onOpenSettings} className={btn(false, 'h-9 w-9 md:h-8 md:w-8')} title="Book & Page Settings">
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleFocus}
            className="hidden sm:inline-flex h-8 px-2 rounded-md text-xs font-medium items-center gap-1.5 cursor-pointer hover:bg-[var(--qp-sidebar-hover)]"
            style={{ color: 'var(--qp-text-secondary)' }}
            title="Distraction-Free Focus Mode"
          >
            <Maximize2 className="w-4 h-4" />
            <span className="hidden xl:inline">Focus</span>
          </button>

          {/* Theme Cycle / Menu */}
          <div className="relative">
            <button
              onClick={() => setOpenMenu(openMenu === 'theme' ? null : 'theme')}
              className={btn(false, 'h-9 w-9 md:h-8 md:w-8')}
              title="Switch Theme (Light / Sepia / Dark)"
            >
              {settings.theme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : settings.theme === 'sepia' ? (
                <BookOpen className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
            {openMenu === 'theme' && (
              <div
                className="absolute right-0 mt-1.5 w-40 rounded-lg border shadow-lg py-1 z-50"
                style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
              >
                {(
                  [
                    { id: 'light', label: 'Light / Paper', dot: '#ffffff' },
                    { id: 'sepia', label: 'Warm Sepia', dot: '#faf3e6' },
                    { id: 'dark', label: 'Dark Mode', dot: '#1f1f24' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onChangeTheme(t.id);
                      setOpenMenu(null);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 md:py-1.5 text-xs font-medium hover:bg-[var(--qp-sidebar-hover)] cursor-pointer"
                    style={{
                      color: settings.theme === t.id ? 'var(--qp-accent)' : 'var(--qp-text)',
                    }}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border"
                      style={{ background: t.dot, borderColor: 'var(--qp-border)' }}
                    />
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={onOpenExport}
            className="h-8 px-2.5 md:px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1 md:gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
            style={{
              background: 'var(--qp-accent)',
              color: 'var(--qp-accent-text)',
            }}
            title="Print Preview & Export (PDF, EPUB, DOCX, Markdown)"
          >
            <span className="hidden sm:inline">Export</span>
            <span className="sm:hidden">PDF</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center Formatting Toolbar (Row 2 scrollable strip on mobile, order-2 inline on desktop) */}
      <div
        className="flex items-center gap-1 md:gap-0.5 overflow-x-auto no-scrollbar h-11 md:h-auto px-2.5 md:px-1 py-1 border-t md:border-t-0 md:order-2 md:min-w-0"
        style={{ borderColor: 'var(--qp-border)' }}
      >
        <button
          onClick={() => editor?.chain().focus().undo().run()}
          disabled={!editor?.can().undo()}
          className={btn(false, 'disabled:opacity-30')}
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().redo().run()}
          disabled={!editor?.can().redo()}
          className={btn(false, 'disabled:opacity-30')}
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="w-px h-5 mx-1.5" style={{ background: 'var(--qp-border)' }} />

        {/* Heading Dropdown */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'heading' ? null : 'heading')}
            className="h-8 px-2.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            style={{
              borderColor: 'var(--qp-border)',
              color: 'var(--qp-text)',
              background: 'var(--qp-surface)',
            }}
            title="Paragraph style"
          >
            <span>{currentHeadingLabel()}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </button>
          {openMenu === 'heading' && (
            <div
              className="fixed left-3 top-[102px] md:absolute md:left-0 md:top-auto md:mt-1.5 w-44 md:w-40 rounded-lg border shadow-xl py-1 z-50"
              style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
            >
              {[
                { label: 'Normal text', action: () => editor?.chain().focus().setParagraph().run(), cls: 'text-sm' },
                { label: 'Heading 1', action: () => editor?.chain().focus().toggleHeading({ level: 1 }).run(), cls: 'text-base font-semibold' },
                { label: 'Heading 2', action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(), cls: 'text-sm font-semibold' },
                { label: 'Heading 3', action: () => editor?.chain().focus().toggleHeading({ level: 3 }).run(), cls: 'text-xs font-semibold uppercase tracking-wide' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    item.action();
                    setOpenMenu(null);
                  }}
                  className={`w-full text-left px-3 py-1.5 hover:bg-[var(--qp-sidebar-hover)] cursor-pointer ${item.cls}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-5 mx-1.5" style={{ background: 'var(--qp-border)' }} />

        <button
          onClick={() => editor?.chain().focus().toggleBold().run()}
          className={btn(editor?.isActive('bold'))}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={btn(editor?.isActive('italic'))}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          className={btn(editor?.isActive('underline'))}
          title="Underline (Ctrl+U)"
        >
          <Underline className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().toggleStrike().run()}
          className={btn(editor?.isActive('strike'))}
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        {/* Text Color */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'color' ? null : 'color')}
            className={btn(false)}
            title="Text color"
          >
            <Palette className="w-4 h-4" />
          </button>
          {openMenu === 'color' && (
            <div
              className="fixed left-3 top-[102px] md:absolute md:left-0 md:top-auto md:mt-1.5 p-2 rounded-lg border shadow-xl flex items-center gap-1.5 z-50"
              style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
            >
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.name}
                  title={c.name}
                  onClick={() => {
                    if (!c.value) editor?.chain().focus().unsetColor().run();
                    else editor?.chain().focus().setColor(c.value).run();
                    setOpenMenu(null);
                  }}
                  className="w-6 h-6 rounded-full border cursor-pointer hover:scale-110 transition-transform"
                  style={{
                    background: c.value || 'var(--qp-text)',
                    borderColor: 'var(--qp-border)',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Highlight */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu(openMenu === 'highlight' ? null : 'highlight')}
            className={btn(editor?.isActive('highlight'))}
            title="Highlight"
          >
            <Highlighter className="w-4 h-4" />
          </button>
          {openMenu === 'highlight' && (
            <div
              className="fixed left-3 top-[102px] md:absolute md:left-0 md:top-auto md:mt-1.5 p-2 rounded-lg border shadow-xl flex items-center gap-1.5 z-50"
              style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
            >
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.name}
                  title={c.name}
                  onClick={() => {
                    editor?.chain().focus().toggleHighlight({ color: c.value }).run();
                    setOpenMenu(null);
                  }}
                  className="w-6 h-6 rounded-full border cursor-pointer hover:scale-110 transition-transform"
                  style={{ background: c.value, borderColor: 'rgba(0,0,0,0.12)' }}
                />
              ))}
              <button
                onClick={() => {
                  editor?.chain().focus().unsetHighlight().run();
                  setOpenMenu(null);
                }}
                className="text-[11px] px-1.5 py-0.5 rounded hover:bg-[var(--qp-sidebar-hover)] cursor-pointer"
                style={{ color: 'var(--qp-text-secondary)' }}
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="w-px h-5 mx-1.5" style={{ background: 'var(--qp-border)' }} />

        <button
          onClick={() => editor?.chain().focus().setTextAlign('left').run()}
          className={btn(editor?.isActive({ textAlign: 'left' }))}
          title="Align Left"
        >
          <AlignLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().setTextAlign('center').run()}
          className={btn(editor?.isActive({ textAlign: 'center' }))}
          title="Align Center"
        >
          <AlignCenter className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().setTextAlign('right').run()}
          className={btn(editor?.isActive({ textAlign: 'right' }))}
          title="Align Right"
        >
          <AlignRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().setTextAlign('justify').run()}
          className={btn(editor?.isActive({ textAlign: 'justify' }))}
          title="Justify"
        >
          <AlignJustify className="w-4 h-4" />
        </button>

        <div className="w-px h-5 mx-1.5" style={{ background: 'var(--qp-border)' }} />

        <button
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={btn(editor?.isActive('bulletList'))}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          className={btn(editor?.isActive('orderedList'))}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          className={btn(editor?.isActive('blockquote'))}
          title="Blockquote"
        >
          <Quote className="w-4 h-4" />
        </button>

        <div className="w-px h-5 mx-1.5" style={{ background: 'var(--qp-border)' }} />

        <button
          onClick={() => editor?.chain().focus().setSceneBreak().run()}
          className={btn(false)}
          title="Insert Scene Break (✦ ✦ ✦)"
        >
          <Sparkles className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor?.chain().focus().setPageBreak().run()}
          className="h-8 px-2 rounded-md inline-flex items-center gap-1 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors hover:bg-[var(--qp-sidebar-hover)]"
          style={{ color: 'var(--qp-text-secondary)' }}
          title="Insert Manual Page Break (Ctrl+Enter)"
        >
          <SeparatorHorizontal className="w-4 h-4" />
          <span className="hidden xl:inline">Page Break</span>
        </button>
        <button
          onClick={onToggleAutoBreaks}
          className={`h-7 px-2 rounded-full text-[11px] font-medium cursor-pointer whitespace-nowrap border transition-colors shrink-0 ${
            settings.autoPageBreaks ? '' : 'opacity-60'
          }`}
          style={{
            borderColor: settings.autoPageBreaks ? 'var(--qp-accent)' : 'var(--qp-border)',
            color: settings.autoPageBreaks ? 'var(--qp-accent)' : 'var(--qp-text-muted)',
            background: settings.autoPageBreaks
              ? 'color-mix(in srgb, var(--qp-accent) 10%, transparent)'
              : 'transparent',
          }}
          title="Toggle Automatic Page Breaks while typing"
        >
          Auto Pages: {settings.autoPageBreaks ? 'On' : 'Off'}
        </button>
      </div>
    </header>
  );
};
