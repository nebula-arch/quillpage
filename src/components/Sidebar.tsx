import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  FileText,
  GripVertical,
  History,
  MessageSquare,
  Plus,
  RotateCcw,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { STATUS_OPTIONS } from '../constants';
import type { Book, BookNote, Chapter, ChapterComment, ChapterStatus, Snapshot } from '../types';

type SidebarTab = 'chapters' | 'notes' | 'history';

interface SidebarProps {
  books: Book[];
  activeBook: Book;
  chapters: Chapter[];
  activeChapterId: string | null;
  notes: BookNote[];
  snapshots: Snapshot[];
  comments: ChapterComment[];
  open: boolean;
  onSelectBook: (bookId: string) => void;
  onCreateBook: () => void;
  onSelectChapter: (chapterId: string) => void;
  onAddChapter: () => void;
  onDeleteChapter: (chapterId: string) => void;
  onUpdateChapterStatus: (chapterId: string, status: ChapterStatus) => void;
  onReorderChapters: (fromIndex: number, toIndex: number) => void;
  onAddNote: (note: { title: string; category: BookNote['category']; body: string }) => void;
  onUpdateNote: (id: string, patch: Partial<BookNote>) => void;
  onDeleteNote: (id: string) => void;
  onCreateSnapshot: (name: string) => void;
  onRestoreSnapshot: (snapshot: Snapshot) => void;
  onDeleteSnapshot: (id: string) => void;
  onDeleteComment: (id: string) => void;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  books,
  activeBook,
  chapters,
  activeChapterId,
  notes,
  snapshots,
  comments,
  open,
  onSelectBook,
  onCreateBook,
  onSelectChapter,
  onAddChapter,
  onDeleteChapter,
  onUpdateChapterStatus,
  onReorderChapters,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onCreateSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onDeleteComment,
  onCloseMobile,
}) => {
  const [tab, setTab] = useState<SidebarTab>('chapters');
  const [bookMenuOpen, setBookMenuOpen] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteCategory, setNewNoteCategory] = useState<BookNote['category']>('character');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [snapName, setSnapName] = useState('');

  if (!open) return null;

  const sortedChapters = [...chapters].sort((a, b) => a.order - b.order);
  const activeChapterSnapshots = snapshots
    .filter((s) => s.chapterId === activeChapterId)
    .sort((a, b) => b.createdAt - a.createdAt);
  const activeChapterComments = comments
    .filter((c) => c.chapterId === activeChapterId)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        onClick={onCloseMobile}
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] z-30 md:hidden"
        aria-hidden="true"
      />
      <aside
        className="fixed inset-y-0 left-0 z-40 w-[84vw] max-w-xs md:static md:w-64 md:max-w-none shrink-0 border-r flex flex-col h-full overflow-hidden select-none shadow-2xl md:shadow-none"
        style={{
          background: 'var(--qp-sidebar)',
          borderColor: 'var(--qp-border)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        {/* Book Switcher */}
        <div
          className="p-2.5 border-b relative flex items-center gap-1"
          style={{
            borderColor: 'var(--qp-border)',
            paddingTop: 'max(0.625rem, env(safe-area-inset-top, 0px))',
          }}
        >
          <button
            onClick={() => setBookMenuOpen((v) => !v)}
            className="flex-1 min-w-0 px-2.5 py-2 rounded-lg flex items-center justify-between hover:bg-[var(--qp-sidebar-hover)] cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 shrink-0" style={{ color: 'var(--qp-accent)' }} />
              <div className="text-left min-w-0">
                <div className="text-xs font-semibold truncate" style={{ color: 'var(--qp-text)' }}>
                  {activeBook.title}
                </div>
                <div className="text-[10.5px] truncate" style={{ color: 'var(--qp-text-muted)' }}>
                  {books.length} {books.length === 1 ? 'book' : 'books'} • {sortedChapters.length} sections
                </div>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-60" />
          </button>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center shrink-0 hover:bg-[var(--qp-sidebar-hover)] cursor-pointer"
              style={{ color: 'var(--qp-text-secondary)' }}
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}

        {bookMenuOpen && (
          <div
            className="absolute left-2.5 right-2.5 top-full mt-1 rounded-lg border shadow-xl py-1 z-40"
            style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
          >
            {books.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  onSelectBook(b.id);
                  setBookMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-[var(--qp-sidebar-hover)] flex items-center justify-between cursor-pointer"
                style={{
                  color: b.id === activeBook.id ? 'var(--qp-accent)' : 'var(--qp-text)',
                  fontWeight: b.id === activeBook.id ? 600 : 400,
                }}
              >
                <span className="truncate">{b.title}</span>
                {b.id === activeBook.id && <span className="text-[10px]">Active</span>}
              </button>
            ))}
            <div className="my-1 border-t" style={{ borderColor: 'var(--qp-border)' }} />
            <button
              onClick={() => {
                setBookMenuOpen(false);
                onCreateBook();
              }}
              className="w-full text-left px-3 py-1.5 text-xs font-medium hover:bg-[var(--qp-sidebar-hover)] flex items-center gap-1.5 cursor-pointer"
              style={{ color: 'var(--qp-accent)' }}
            >
              <Plus className="w-3.5 h-3.5" />
              New Book
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div
        className="flex border-b px-2 pt-2 gap-1 shrink-0"
        style={{ borderColor: 'var(--qp-border)' }}
      >
        {(
          [
            { id: 'chapters', label: 'Chapters', icon: FileText },
            { id: 'notes', label: 'Notes', icon: StickyNote },
            { id: 'history', label: 'History', icon: History },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex-1 pb-2 pt-1 text-xs font-medium flex items-center justify-center gap-1 border-b-2 cursor-pointer transition-colors"
              style={{
                borderColor: active ? 'var(--qp-accent)' : 'transparent',
                color: active ? 'var(--qp-text)' : 'var(--qp-text-muted)',
              }}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {tab === 'chapters' && (
          <>
            {sortedChapters.map((ch, idx) => {
              const isActive = ch.id === activeChapterId;
              const statusMeta = STATUS_OPTIONS.find((s) => s.id === ch.status) ?? STATUS_OPTIONS[1];
              const isDragTarget = dragOverIndex === idx && dragIndex !== idx;

              return (
                <div
                  key={ch.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverIndex(idx);
                  }}
                  onDragLeave={() => setDragOverIndex(null)}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      onReorderChapters(dragIndex, idx);
                    }
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  onClick={() => {
                    onSelectChapter(ch.id);
                    if (window.innerWidth < 768) onCloseMobile?.();
                  }}
                  className="group rounded-lg px-2 py-2.5 md:py-2 cursor-pointer transition-colors relative"
                  style={{
                    background: isActive ? 'var(--qp-sidebar-active)' : 'transparent',
                    borderTop: isDragTarget ? '2px solid var(--qp-accent)' : '2px solid transparent',
                  }}
                >
                  <div className="flex items-start gap-1.5">
                    <GripVertical className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-0 group-hover:opacity-50 cursor-grab" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ background: statusMeta.color }}
                          title={`Status: ${statusMeta.label}`}
                        />
                        <span
                          className="text-[12.5px] font-medium truncate"
                          style={{ color: isActive ? 'var(--qp-text)' : 'var(--qp-text-secondary)' }}
                        >
                          {ch.section === 'front' ? ch.label : `${ch.label}: ${ch.title}`}
                        </span>
                      </div>
                      <div
                        className="mt-0.5 pl-3 flex items-center justify-between text-[10.5px]"
                        style={{ color: 'var(--qp-text-muted)' }}
                      >
                        <span className="tabular-nums">
                          {ch.wordCount.toLocaleString()} words
                          {ch.pageBreakCount > 0 ? ` • ${ch.pageBreakCount} brk` : ''}
                        </span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <select
                            value={ch.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              onUpdateChapterStatus(ch.id, e.target.value as ChapterStatus)
                            }
                            className="text-[10px] rounded px-1 py-0.5 border cursor-pointer"
                            style={{
                              background: 'var(--qp-surface)',
                              borderColor: 'var(--qp-border)',
                              color: 'var(--qp-text-secondary)',
                            }}
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                          {sortedChapters.length > 1 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteChapter(ch.id);
                              }}
                              className="p-0.5 rounded hover:text-red-500 cursor-pointer"
                              title="Delete chapter"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              onClick={onAddChapter}
              className="w-full mt-2 py-2 px-3 rounded-lg text-xs font-medium flex items-center gap-2 hover:bg-[var(--qp-sidebar-hover)] cursor-pointer transition-colors"
              style={{ color: 'var(--qp-text-secondary)' }}
            >
              <Plus className="w-3.5 h-3.5" />
              New Chapter
            </button>

            {activeChapterComments.length > 0 && (
              <div className="mt-4 pt-3 border-t" style={{ borderColor: 'var(--qp-border)' }}>
                <div
                  className="px-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: 'var(--qp-text-muted)' }}
                >
                  <MessageSquare className="w-3 h-3" />
                  Margin Notes ({activeChapterComments.length})
                </div>
                <div className="space-y-1.5">
                  {activeChapterComments.map((c) => (
                    <div
                      key={c.id}
                      className="p-2 rounded-lg border text-[11.5px]"
                      style={{
                        background: 'var(--qp-surface)',
                        borderColor: 'var(--qp-border)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="italic line-clamp-2" style={{ color: 'var(--qp-text-muted)' }}>
                          “{c.excerpt}”
                        </div>
                        <button
                          onClick={() => onDeleteComment(c.id)}
                          className="opacity-50 hover:opacity-100 hover:text-red-500 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="mt-1" style={{ color: 'var(--qp-text)' }}>
                        {c.note}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'notes' && (
          <div className="space-y-2.5 p-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newNoteTitle.trim()) return;
                onAddNote({ title: newNoteTitle.trim(), category: newNoteCategory, body: '' });
                setNewNoteTitle('');
              }}
              className="space-y-1.5 p-2 rounded-lg border"
              style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
            >
              <input
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder="New character, place, or idea…"
                className="w-full text-xs px-2 py-1.5 rounded border outline-none"
                style={{
                  background: 'var(--qp-sidebar)',
                  borderColor: 'var(--qp-border)',
                  color: 'var(--qp-text)',
                }}
              />
              <div className="flex items-center gap-1.5">
                <select
                  value={newNoteCategory}
                  onChange={(e) => setNewNoteCategory(e.target.value as BookNote['category'])}
                  className="flex-1 text-[11px] px-1.5 py-1 rounded border"
                  style={{
                    background: 'var(--qp-sidebar)',
                    borderColor: 'var(--qp-border)',
                    color: 'var(--qp-text)',
                  }}
                >
                  <option value="character">Character</option>
                  <option value="location">Location</option>
                  <option value="plot">Plot</option>
                  <option value="research">Research</option>
                  <option value="general">General</option>
                </select>
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer"
                  style={{ background: 'var(--qp-accent)', color: 'var(--qp-accent-text)' }}
                >
                  Add
                </button>
              </div>
            </form>

            {notes.length === 0 ? (
              <div className="text-center py-6 text-xs" style={{ color: 'var(--qp-text-muted)' }}>
                Keep character sheets, world-building, and plot notes here.
              </div>
            ) : (
              notes.map((n) => (
                <div
                  key={n.id}
                  className="p-2.5 rounded-lg border space-y-1.5"
                  style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate" style={{ color: 'var(--qp-text)' }}>
                      {n.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded capitalize"
                        style={{ background: 'var(--qp-badge-bg)', color: 'var(--qp-badge-text)' }}
                      >
                        {n.category}
                      </span>
                      <button
                        onClick={() => onDeleteNote(n.id)}
                        className="p-0.5 opacity-50 hover:opacity-100 hover:text-red-500 cursor-pointer"
                        title="Delete note"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <textarea
                    value={n.body}
                    rows={editingNoteId === n.id ? 5 : 3}
                    onFocus={() => setEditingNoteId(n.id)}
                    onBlur={() => setEditingNoteId(null)}
                    onChange={(e) => onUpdateNote(n.id, { body: e.target.value })}
                    placeholder="Write details…"
                    className="w-full text-[11.5px] leading-relaxed bg-transparent resize-none outline-none"
                    style={{ color: 'var(--qp-text-secondary)' }}
                  />
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2.5 p-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onCreateSnapshot(
                  snapName.trim() || `Checkpoint (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`
                );
                setSnapName('');
              }}
              className="p-2 rounded-lg border space-y-1.5"
              style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
            >
              <div className="text-[11px] font-medium" style={{ color: 'var(--qp-text-secondary)' }}>
                Save a snapshot of this chapter
              </div>
              <div className="flex gap-1.5">
                <input
                  value={snapName}
                  onChange={(e) => setSnapName(e.target.value)}
                  placeholder="Draft name…"
                  className="flex-1 min-w-0 text-xs px-2 py-1 rounded border outline-none"
                  style={{
                    background: 'var(--qp-sidebar)',
                    borderColor: 'var(--qp-border)',
                    color: 'var(--qp-text)',
                  }}
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer shrink-0"
                  style={{ background: 'var(--qp-accent)', color: 'var(--qp-accent-text)' }}
                >
                  Save
                </button>
              </div>
            </form>

            {activeChapterSnapshots.length === 0 ? (
              <div className="text-center py-6 text-xs" style={{ color: 'var(--qp-text-muted)' }}>
                No snapshots yet. Save checkpoints before major edits so you can roll back anytime.
              </div>
            ) : (
              activeChapterSnapshots.map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 rounded-lg border"
                  style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate" style={{ color: 'var(--qp-text)' }}>
                        {s.name}
                      </div>
                      <div className="text-[10.5px] mt-0.5" style={{ color: 'var(--qp-text-muted)' }}>
                        {s.wordCount.toLocaleString()} words •{' '}
                        {new Date(s.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteSnapshot(s.id)}
                      className="p-1 opacity-50 hover:opacity-100 hover:text-red-500 cursor-pointer"
                      title="Delete snapshot"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => onRestoreSnapshot(s)}
                    className="mt-2 w-full py-1 rounded border text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer hover:bg-[var(--qp-sidebar-hover)]"
                    style={{ borderColor: 'var(--qp-border)', color: 'var(--qp-accent)' }}
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restore this version
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      </aside>
    </>
  );
};
