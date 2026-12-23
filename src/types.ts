export type ThemeMode = 'light' | 'sepia' | 'dark';

export type ChapterStatus = 'outline' | 'draft' | 'revised' | 'final';

export type ChapterSection = 'front' | 'body' | 'back';

export type TrimSizeId = '6x9' | '5.5x8.5' | 'a5' | 'a4' | 'letter';

export type FontFamilyId =
  | 'EB Garamond'
  | 'Lora'
  | 'Merriweather'
  | 'Georgia'
  | 'Inter'
  | 'JetBrains Mono';

export type ExportFormat = 'pdf' | 'docx' | 'epub' | 'markdown' | 'txt';

export interface TiptapNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: Array<{
    type: string;
    attrs?: Record<string, unknown>;
  }>;
}

export interface BookSettings {
  theme: ThemeMode;
  fontFamily: FontFamilyId;
  fontSize: number; // pt/px in editor (e.g. 16-20)
  lineHeight: number; // e.g. 1.65
  firstLineIndent: boolean;
  dropCap: boolean;
  trimSize: TrimSizeId;
  marginTopIn: number;
  marginBottomIn: number;
  marginLeftIn: number;
  marginRightIn: number;
  autoPageBreaks: boolean;
  dailyWordGoal: number;
  typewriterMode: boolean;
  zoom: number; // 75..150
  showRunningHeaders: boolean;
  showPageNumbers: boolean;
  startChaptersOnNewPage: boolean;
  includeToc: boolean;
}

export interface Book {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  createdAt: number;
  updatedAt: number;
  settings: BookSettings;
}

export interface Chapter {
  id: string;
  bookId: string;
  title: string;
  label: string; // e.g. "Chapter 1", "Front Matter", "Prologue"
  section: ChapterSection;
  status: ChapterStatus;
  order: number;
  content: TiptapNode;
  wordCount: number;
  charCount: number;
  pageBreakCount: number;
  updatedAt: number;
  createdAt: number;
}

export interface Snapshot {
  id: string;
  bookId: string;
  chapterId: string;
  name: string;
  wordCount: number;
  content: TiptapNode;
  createdAt: number;
}

export interface BookNote {
  id: string;
  bookId: string;
  title: string;
  category: 'character' | 'location' | 'plot' | 'research' | 'general';
  body: string;
  updatedAt: number;
  createdAt: number;
}

export interface DailyProgress {
  date: string; // YYYY-MM-DD
  wordsWritten: number;
}

export interface TrimSizePreset {
  id: TrimSizeId;
  label: string;
  description: string;
  widthIn: number;
  heightIn: number;
}

export interface ChapterComment {
  id: string;
  bookId: string;
  chapterId: string;
  excerpt: string;
  note: string;
  createdAt: number;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  book: Book;
  chapters: Chapter[];
  notes: BookNote[];
  snapshots: Snapshot[];
  comments: ChapterComment[];
}

export interface EditorStats {
  chapterWords: number;
  chapterChars: number;
  chapterCharsNoSpaces: number;
  bookWords: number;
  bookChars: number;
  currentPage: number;
  totalPages: number;
  chapterPages: number;
  readingTimeMin: number;
}
