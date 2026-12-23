import { db } from '../../db';
import type { BackupPayload, Book, BookNote, Chapter, ChapterComment, Snapshot } from '../../types';
import { downloadBlob, sanitizeFilename } from '../download';

export async function exportBookBackupJson(book: Book): Promise<void> {
  const [chapters, notes, snapshots, comments] = await Promise.all([
    db.chapters.where('bookId').equals(book.id).toArray(),
    db.notes.where('bookId').equals(book.id).toArray(),
    db.snapshots.where('bookId').equals(book.id).toArray(),
    db.comments.where('bookId').equals(book.id).toArray(),
  ]);

  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    book,
    chapters: chapters.sort((a, b) => a.order - b.order),
    notes,
    snapshots,
    comments,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  downloadBlob(blob, `${sanitizeFilename(book.title)}-backup.json`);
}

export async function importBookBackupJson(file: File): Promise<Book> {
  const raw = await file.text();
  const parsed = JSON.parse(raw) as Partial<BackupPayload>;
  if (!parsed.book || !Array.isArray(parsed.chapters)) {
    throw new Error('Invalid QuillPage backup file.');
  }

  const now = Date.now();
  const newBookId = `book_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const chapterIdMap = new Map<string, string>();

  const book: Book = {
    ...parsed.book,
    id: newBookId,
    title: `${parsed.book.title} (Restored)`,
    updatedAt: now,
  };

  const chapters: Chapter[] = parsed.chapters.map((ch, idx) => {
    const cid = `ch_${now.toString(36)}_${idx}_${Math.random().toString(36).slice(2, 5)}`;
    chapterIdMap.set(ch.id, cid);
    return { ...ch, id: cid, bookId: newBookId, order: idx };
  });

  const notes: BookNote[] = (parsed.notes ?? []).map((n, idx) => ({
    ...n,
    id: `note_${now.toString(36)}_${idx}`,
    bookId: newBookId,
  }));

  const snapshots: Snapshot[] = (parsed.snapshots ?? [])
    .filter((s) => chapterIdMap.has(s.chapterId))
    .map((s, idx) => ({
      ...s,
      id: `snap_${now.toString(36)}_${idx}`,
      bookId: newBookId,
      chapterId: chapterIdMap.get(s.chapterId)!,
    }));

  const comments: ChapterComment[] = (parsed.comments ?? [])
    .filter((c) => chapterIdMap.has(c.chapterId))
    .map((c, idx) => ({
      ...c,
      id: `cmt_${now.toString(36)}_${idx}`,
      bookId: newBookId,
      chapterId: chapterIdMap.get(c.chapterId)!,
    }));

  await db.transaction(
    'rw',
    [db.books, db.chapters, db.notes, db.snapshots, db.comments],
    async () => {
      await db.books.put(book);
      if (chapters.length) await db.chapters.bulkPut(chapters);
      if (notes.length) await db.notes.bulkPut(notes);
      if (snapshots.length) await db.snapshots.bulkPut(snapshots);
      if (comments.length) await db.comments.bulkPut(comments);
    }
  );

  return book;
}
