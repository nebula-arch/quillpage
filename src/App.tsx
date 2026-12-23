import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { createBookRecord, createEmptyDoc, db, ensureSeeded, makeId } from './db';
import type {
  Book,
  BookNote,
  BookSettings,
  Chapter,
  ChapterComment,
  ChapterStatus,
  EditorStats,
  Snapshot,
  ThemeMode,
  TiptapNode,
} from './types';
import { countTextMetrics, estimatePagesFromWords, todayKey } from './utils/wordCount';
import { importBookBackupJson } from './utils/export/backup';
import { TopToolbar } from './components/TopToolbar';
import { MobileClassicDock, MobileClassicTopBar } from './components/MobileClassicChrome';
import { Sidebar } from './components/Sidebar';
import { EditorCanvas } from './components/EditorCanvas';
import { StatusBar } from './components/StatusBar';
import { FindReplaceModal } from './components/FindReplaceModal';
import { PrintPreviewModal } from './components/PrintPreviewModal';
import { SettingsModal } from './components/SettingsModal';

function replaceInNode(
  node: TiptapNode,
  search: string,
  replacement: string,
  caseSensitive: boolean
): { node: TiptapNode; count: number } {
  if (node.type === 'text' && typeof node.text === 'string') {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
    const matches = node.text.match(regex);
    if (!matches) return { node, count: 0 };
    return {
      node: { ...node, text: node.text.replace(regex, replacement) },
      count: matches.length,
    };
  }
  if (!node.content) return { node, count: 0 };
  let total = 0;
  const nextContent = node.content.map((child) => {
    const res = replaceInNode(child, search, replacement, caseSensitive);
    total += res.count;
    return res.node;
  });
  return { node: { ...node, content: nextContent }, count: total };
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [activeBookId, setActiveBookId] = useState<string>('');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [visibleChapterId, setVisibleChapterId] = useState<string | null>(null);
  const [scrollRequest, setScrollRequest] = useState<{ chapterId: string; nonce: number } | null>(null);
  const [notes, setNotes] = useState<BookNote[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [comments, setComments] = useState<ChapterComment[]>([]);
  const [dailyWords, setDailyWords] = useState(0);

  const [editor, setEditor] = useState<Editor | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [focusMode, setFocusMode] = useState(false);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');

  const [searchOpen, setSearchOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [livePageInfo, setLivePageInfo] = useState<{ chapterPages: number; currentPage: number }>({
    chapterPages: 1,
    currentPage: 1,
  });

  const saveTimerRef = useRef<number | null>(null);
  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) ?? books[0] ?? null,
    [books, activeBookId]
  );
  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeChapterId) ?? chapters[0] ?? null,
    [chapters, activeChapterId]
  );

  // Load initial data from IndexedDB
  useEffect(() => {
    (async () => {
      const seededBooks = await ensureSeeded();
      setBooks(seededBooks);
      setActiveBookId(seededBooks[0].id);
      const todayProg = await db.progress.get(todayKey());
      setDailyWords(todayProg?.wordsWritten ?? 0);
      setReady(true);
    })();
  }, []);

  // Load chapters, notes, snapshots, comments whenever activeBookId changes
  useEffect(() => {
    if (!activeBookId) return;
    (async () => {
      const [chs, nts, snaps, cmts] = await Promise.all([
        db.chapters.where('bookId').equals(activeBookId).toArray(),
        db.notes.where('bookId').equals(activeBookId).toArray(),
        db.snapshots.where('bookId').equals(activeBookId).toArray(),
        db.comments.where('bookId').equals(activeBookId).toArray(),
      ]);
      const sorted = chs.sort((a, b) => a.order - b.order);
      setChapters(sorted);
      const initialId = sorted[0]?.id ?? null;
      setActiveChapterId(initialId);
      setVisibleChapterId(initialId);
      setScrollRequest(null);
      setNotes(nts.sort((a, b) => b.updatedAt - a.updatedAt));
      setSnapshots(snaps);
      setComments(cmts);
    })();
  }, [activeBookId]);

  // Apply theme attribute to document root
  useEffect(() => {
    if (activeBook) {
      document.documentElement.setAttribute('data-theme', activeBook.settings.theme);
    }
  }, [activeBook]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFocusMode((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setSearchOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setExportOpen(true);
      } else if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (exportOpen) setExportOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else if (focusMode) setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode, searchOpen, exportOpen, settingsOpen]);

  const updateBook = useCallback(
    async (patch: Partial<Book>) => {
      if (!activeBook) return;
      const updated: Book = { ...activeBook, ...patch, updatedAt: Date.now() };
      setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      await db.books.put(updated);
    },
    [activeBook]
  );

  const updateSettings = useCallback(
    async (patch: Partial<BookSettings>) => {
      if (!activeBook) return;
      const updated: Book = {
        ...activeBook,
        settings: { ...activeBook.settings, ...patch },
        updatedAt: Date.now(),
      };
      setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      await db.books.put(updated);
    },
    [activeBook]
  );

  const handleContentChange = useCallback(
    (chapterId: string, content: TiptapNode) => {
      const target = chapters.find((c) => c.id === chapterId);
      if (!target) return;
      const metrics = countTextMetrics(content);
      const wordDelta = metrics.words - target.wordCount;
      const updatedChapter: Chapter = {
        ...target,
        content,
        wordCount: metrics.words,
        charCount: metrics.chars,
        pageBreakCount: metrics.pageBreaks,
        updatedAt: Date.now(),
      };

      setChapters((prev) => prev.map((c) => (c.id === updatedChapter.id ? updatedChapter : c)));
      setSaveState('saving');

      if (wordDelta > 0) {
        setDailyWords((prev) => {
          const next = prev + wordDelta;
          void db.progress.put({ date: todayKey(), wordsWritten: next });
          return next;
        });
      }

      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(async () => {
        await db.chapters.put(updatedChapter);
        if (activeBook) {
          await db.books.update(activeBook.id, { updatedAt: Date.now() });
        }
        setSaveState('saved');
      }, 280);
    },
    [chapters, activeBook]
  );

  const handleUpdateChapterMeta = useCallback(
    (chapterId: string, patch: Partial<Pick<Chapter, 'label' | 'title'>>) => {
      const target = chapters.find((c) => c.id === chapterId);
      if (!target) return;
      const updated = { ...target, ...patch, updatedAt: Date.now() };
      setChapters((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      void db.chapters.put(updated);
    },
    [chapters]
  );

  const handleJumpToChapter = useCallback((chapterId: string) => {
    setActiveChapterId(chapterId);
    setVisibleChapterId(chapterId);
    setScrollRequest({ chapterId, nonce: Date.now() });
  }, []);

  const handleAddChapter = async () => {
    if (!activeBook) return;
    const bodyCount = chapters.filter((c) => c.section === 'body').length;
    const now = Date.now();
    const newCh: Chapter = {
      id: makeId('ch'),
      bookId: activeBook.id,
      label: `Chapter ${bodyCount + 1}`,
      title: 'Untitled Chapter',
      section: 'body',
      status: 'draft',
      order: chapters.length,
      content: createEmptyDoc(),
      wordCount: 0,
      charCount: 0,
      pageBreakCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    await db.chapters.put(newCh);
    setChapters((prev) => [...prev, newCh]);
    handleJumpToChapter(newCh.id);
  };

  const handleDeleteChapter = async (chapterId: string) => {
    if (chapters.length <= 1) return;
    const target = chapters.find((c) => c.id === chapterId);
    if (!target) return;
    if (!window.confirm(`Delete "${target.label}: ${target.title}"? This cannot be undone.`)) return;

    await db.chapters.delete(chapterId);
    const remaining = chapters
      .filter((c) => c.id !== chapterId)
      .map((c, idx) => ({ ...c, order: idx }));
    await db.chapters.bulkPut(remaining);
    setChapters(remaining);
    if (activeChapterId === chapterId) {
      setActiveChapterId(remaining[0]?.id ?? null);
    }
    if (visibleChapterId === chapterId) {
      setVisibleChapterId(remaining[0]?.id ?? null);
    }
  };

  const handleUpdateChapterStatus = async (chapterId: string, status: ChapterStatus) => {
    const existing = chapters.find((c) => c.id === chapterId);
    if (!existing) return;
    const updated: Chapter = { ...existing, status, updatedAt: Date.now() };
    setChapters((prev) => prev.map((c) => (c.id === chapterId ? updated : c)));
    await db.chapters.put(updated);
  };

  const handleReorderChapters = async (fromIdx: number, toIdx: number) => {
    const sorted = [...chapters].sort((a, b) => a.order - b.order);
    const [moved] = sorted.splice(fromIdx, 1);
    sorted.splice(toIdx, 0, moved);
    const reordered = sorted.map((c, idx) => ({ ...c, order: idx }));
    setChapters(reordered);
    await db.chapters.bulkPut(reordered);
  };

  const handleCreateBook = async () => {
    const title = window.prompt('Enter a title for your new book:');
    if (!title?.trim()) return;
    const author = window.prompt('Author name:', activeBook?.author ?? 'Author') ?? 'Author';
    const { book } = await createBookRecord(title, author);
    setBooks((prev) => [book, ...prev]);
    setActiveBookId(book.id);
  };

  const handleAddNote = async (note: { title: string; category: BookNote['category']; body: string }) => {
    if (!activeBook) return;
    const now = Date.now();
    const record: BookNote = {
      id: makeId('note'),
      bookId: activeBook.id,
      ...note,
      createdAt: now,
      updatedAt: now,
    };
    await db.notes.put(record);
    setNotes((prev) => [record, ...prev]);
  };

  const handleUpdateNote = async (id: string, patch: Partial<BookNote>) => {
    const now = Date.now();
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: now } : n)));
    await db.notes.update(id, { ...patch, updatedAt: now });
  };

  const handleDeleteNote = async (id: string) => {
    await db.notes.delete(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleCreateSnapshot = async (name: string) => {
    if (!activeBook || !activeChapter) return;
    const snap: Snapshot = {
      id: makeId('snap'),
      bookId: activeBook.id,
      chapterId: activeChapter.id,
      name,
      wordCount: activeChapter.wordCount,
      content: JSON.parse(JSON.stringify(activeChapter.content)) as TiptapNode,
      createdAt: Date.now(),
    };
    await db.snapshots.put(snap);
    setSnapshots((prev) => [snap, ...prev]);
  };

  const handleRestoreSnapshot = async (snapshot: Snapshot) => {
    if (!activeChapter || snapshot.chapterId !== activeChapter.id) return;
    if (!window.confirm(`Restore "${snapshot.name}"? Your current draft will be replaced.`)) return;
    const metrics = countTextMetrics(snapshot.content);
    const updated: Chapter = {
      ...activeChapter,
      content: snapshot.content,
      wordCount: metrics.words,
      charCount: metrics.chars,
      pageBreakCount: metrics.pageBreaks,
      updatedAt: Date.now(),
    };
    await db.chapters.put(updated);
    setChapters((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    editor?.commands.setContent(snapshot.content, false);
  };

  const handleDeleteSnapshot = async (id: string) => {
    await db.snapshots.delete(id);
    setSnapshots((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddComment = async (excerpt: string) => {
    if (!activeBook || !activeChapter) return;
    const note = window.prompt(`Margin note for “${excerpt.slice(0, 60)}${excerpt.length > 60 ? '…' : ''}”:`);
    if (!note?.trim()) return;
    const record: ChapterComment = {
      id: makeId('cmt'),
      bookId: activeBook.id,
      chapterId: activeChapter.id,
      excerpt,
      note: note.trim(),
      createdAt: Date.now(),
    };
    await db.comments.put(record);
    setComments((prev) => [record, ...prev]);
  };

  const handleDeleteComment = async (id: string) => {
    await db.comments.delete(id);
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const handleReplaceAllInBook = (search: string, replacement: string, caseSensitive: boolean): number => {
    let totalReplaced = 0;
    const updatedChapters = chapters.map((ch) => {
      const res = replaceInNode(ch.content, search, replacement, caseSensitive);
      if (res.count === 0) return ch;
      totalReplaced += res.count;
      const metrics = countTextMetrics(res.node);
      return {
        ...ch,
        content: res.node,
        wordCount: metrics.words,
        charCount: metrics.chars,
        pageBreakCount: metrics.pageBreaks,
        updatedAt: Date.now(),
      };
    });

    if (totalReplaced > 0) {
      setChapters(updatedChapters);
      void db.chapters.bulkPut(updatedChapters);
      const updatedActive = updatedChapters.find((c) => c.id === activeChapterId);
      if (updatedActive && editor) {
        editor.commands.setContent(updatedActive.content, false);
      }
    }
    return totalReplaced;
  };

  const handleImportBackup = async (file: File) => {
    try {
      const importedBook = await importBookBackupJson(file);
      setBooks((prev) => [importedBook, ...prev]);
      setActiveBookId(importedBook.id);
      setSettingsOpen(false);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to import backup.');
    }
  };

  // Compute starting page number for the active chapter and total book stats
  const stats = useMemo<EditorStats>(() => {
    if (!activeBook || !activeChapter) {
      return {
        chapterWords: 0,
        chapterChars: 0,
        chapterCharsNoSpaces: 0,
        bookWords: 0,
        bookChars: 0,
        currentPage: 1,
        totalPages: 1,
        chapterPages: 1,
        readingTimeMin: 0,
      };
    }

    const sorted = [...chapters].sort((a, b) => a.order - b.order);
    let bookWords = 0;
    let bookChars = 0;
    let pagesBefore = 0;
    let totalPages = 0;

    for (const ch of sorted) {
      bookWords += ch.wordCount;
      bookChars += ch.charCount;
      const estPages =
        ch.id === activeChapter.id
          ? Math.max(1, livePageInfo.chapterPages)
          : Math.max(estimatePagesFromWords(ch.wordCount, activeBook.settings.trimSize), ch.pageBreakCount + 1);
      if (ch.order < activeChapter.order) pagesBefore += estPages;
      totalPages += estPages;
    }

    const metrics = countTextMetrics(activeChapter.content);
    return {
      chapterWords: metrics.words,
      chapterChars: metrics.chars,
      chapterCharsNoSpaces: metrics.charsNoSpaces,
      bookWords,
      bookChars,
      currentPage: Math.min(totalPages, Math.max(1, livePageInfo.currentPage)),
      totalPages: Math.max(1, totalPages),
      chapterPages: livePageInfo.chapterPages,
      readingTimeMin: metrics.readingTimeMin,
    };
  }, [activeBook, activeChapter, chapters, livePageInfo]);

  const startingPageNumber = useMemo(() => {
    if (!activeBook || !activeChapter) return 1;
    const sorted = [...chapters].sort((a, b) => a.order - b.order);
    let before = 0;
    for (const ch of sorted) {
      if (ch.order >= activeChapter.order) break;
      before += Math.max(
        estimatePagesFromWords(ch.wordCount, activeBook.settings.trimSize),
        ch.pageBreakCount + 1
      );
    }
    return before + 1;
  }, [activeBook, activeChapter, chapters]);

  if (!ready || !activeBook || !activeChapter) {
    return (
      <div className="h-screen flex items-center justify-center text-sm" style={{ color: 'var(--qp-text-muted)' }}>
        Opening your QuillPage library…
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-screen flex flex-col overflow-hidden">
      {/* Classic Paper Minimal Top Bar (mobile only) */}
      {!focusMode && (
        <MobileClassicTopBar
          chapterShortLabel={(() => {
            const shown = chapters.find((c) => c.id === visibleChapterId) ?? activeChapter;
            return shown.label;
          })()}
          chapterWords={
            (chapters.find((c) => c.id === visibleChapterId) ?? activeChapter).wordCount
          }
          bookWords={stats.bookWords}
          currentPage={stats.currentPage}
          totalPages={stats.totalPages}
          settings={activeBook.settings}
          saveState={saveState}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenExport={() => setExportOpen(true)}
          onChangeTheme={(theme: ThemeMode) => void updateSettings({ theme })}
          onToggleAutoBreaks={() =>
            void updateSettings({ autoPageBreaks: !activeBook.settings.autoPageBreaks })
          }
          onToggleFocus={() => setFocusMode((v) => !v)}
          onZoomChange={(zoom) => void updateSettings({ zoom })}
        />
      )}

      {/* Desktop Top Toolbar (and Focus Mode bar on all viewports) */}
      <div className={focusMode ? 'block shrink-0' : 'hidden md:block shrink-0'}>
        <TopToolbar
          editor={editor}
          bookTitle={activeBook.title}
          settings={activeBook.settings}
          focusMode={focusMode}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          onToggleFocus={() => setFocusMode((v) => !v)}
          onChangeTheme={(theme: ThemeMode) => void updateSettings({ theme })}
          onOpenExport={() => setExportOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleAutoBreaks={() =>
            void updateSettings({ autoPageBreaks: !activeBook.settings.autoPageBreaks })
          }
          dailyWords={dailyWords}
          chapterLabel={(() => {
            const shown = chapters.find((c) => c.id === visibleChapterId) ?? activeChapter;
            return shown.section === 'front' ? shown.label : `${shown.label}: ${shown.title}`;
          })()}
        />
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0">
        {!focusMode && (
          <Sidebar
            books={books}
            activeBook={activeBook}
            chapters={chapters}
            activeChapterId={visibleChapterId ?? activeChapter.id}
            notes={notes}
            snapshots={snapshots}
            comments={comments}
            open={sidebarOpen}
            onSelectBook={(id) => setActiveBookId(id)}
            onCreateBook={() => void handleCreateBook()}
            onSelectChapter={handleJumpToChapter}
            onAddChapter={() => void handleAddChapter()}
            onDeleteChapter={(id) => void handleDeleteChapter(id)}
            onUpdateChapterStatus={(id, status) => void handleUpdateChapterStatus(id, status)}
            onReorderChapters={(from, to) => void handleReorderChapters(from, to)}
            onAddNote={(n) => void handleAddNote(n)}
            onUpdateNote={(id, p) => void handleUpdateNote(id, p)}
            onDeleteNote={(id) => void handleDeleteNote(id)}
            onCreateSnapshot={(name) => void handleCreateSnapshot(name)}
            onRestoreSnapshot={(s) => void handleRestoreSnapshot(s)}
            onDeleteSnapshot={(id) => void handleDeleteSnapshot(id)}
            onDeleteComment={(id) => void handleDeleteComment(id)}
            onCloseMobile={() => setSidebarOpen(false)}
          />
        )}

        <EditorCanvas
          bookId={activeBook.id}
          bookTitle={activeBook.title}
          chapters={chapters}
          activeChapter={activeChapter}
          settings={activeBook.settings}
          startingPageNumber={startingPageNumber}
          focusMode={focusMode}
          scrollRequest={scrollRequest}
          onEditorReady={setEditor}
          onContentChange={handleContentChange}
          onUpdateChapterMeta={handleUpdateChapterMeta}
          onPageStats={setLivePageInfo}
          onAddComment={(excerpt) => void handleAddComment(excerpt)}
          onSelectChapterInline={(id) => {
            setActiveChapterId(id);
            setVisibleChapterId(id);
          }}
          onVisibleChapterChange={(id) => setVisibleChapterId(id)}
        />
      </div>

      {/* Desktop Status Bar (hidden on mobile — counts live in the minimal Classic Paper top bar & folios) */}
      <div className="hidden md:block shrink-0">
        <StatusBar
          saveState={saveState}
          stats={stats}
          zoom={activeBook.settings.zoom}
          typewriterMode={activeBook.settings.typewriterMode}
          autoPageBreaks={activeBook.settings.autoPageBreaks}
          dailyWords={dailyWords}
          dailyGoal={activeBook.settings.dailyWordGoal}
          onZoomChange={(zoom) => void updateSettings({ zoom })}
          onToggleTypewriter={() =>
            void updateSettings({ typewriterMode: !activeBook.settings.typewriterMode })
          }
        />
      </div>

      {/* Classic Paper Floating Bottom Pill Dock (mobile only) */}
      {!focusMode && (
        <MobileClassicDock editor={editor} onOpenExport={() => setExportOpen(true)} />
      )}

      <FindReplaceModal
        open={searchOpen}
        chapters={chapters}
        activeChapterId={activeChapter.id}
        onClose={() => setSearchOpen(false)}
        onJumpToChapter={handleJumpToChapter}
        onReplaceAllInBook={handleReplaceAllInBook}
      />

      <PrintPreviewModal
        open={exportOpen}
        book={activeBook}
        chapters={chapters}
        totalWords={stats.bookWords}
        onClose={() => setExportOpen(false)}
        onUpdateSettings={(p) => void updateSettings(p)}
      />

      <SettingsModal
        open={settingsOpen}
        book={activeBook}
        onClose={() => setSettingsOpen(false)}
        onUpdateBook={(p) => void updateBook(p)}
        onUpdateSettings={(p) => void updateSettings(p)}
        onImportBackup={(f) => void handleImportBackup(f)}
      />
    </div>
  );
}
