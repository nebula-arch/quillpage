import { DEFAULT_SETTINGS } from '../constants';
import type { Book, BookNote, Chapter } from '../types';
import { countTextMetrics } from '../utils/wordCount';
import { AI_BOOK_PART_1 } from './aiBookPart1';
import { AI_BOOK_PART_2 } from './aiBookPart2';
import { PROSE_CONTINUATIONS } from './aiProseContinuations';

export const AI_APOCALYPSE_BOOK_ID = 'book_ai_apocalypse';
export const AI_BOOK_EDITION_SUBTITLE = 'How to Survive the AI Apocalypse and Use It to Stay Ahead';

export function buildAiApocalypseBookData() {
  const now = Date.now();
  const book: Book = {
    id: AI_APOCALYPSE_BOOK_ID,
    title: 'Outthinking the Machine',
    subtitle: AI_BOOK_EDITION_SUBTITLE,
    author: 'QuillPage Press',
    createdAt: now,
    updatedAt: now + 1000, // newest so it opens as the active book by default
    settings: {
      ...DEFAULT_SETTINGS,
      trimSize: '6x9',
      fontFamily: 'EB Garamond',
      fontSize: 17,
      lineHeight: 1.62,
      firstLineIndent: true,
      marginTopIn: 0.74,
      marginBottomIn: 0.74,
      marginLeftIn: 0.74,
      marginRightIn: 0.74,
      autoPageBreaks: true,
      dropCap: true,
      includeToc: true,
      showPageNumbers: true,
      showRunningHeaders: true,
      startChaptersOnNewPage: true,
    },
  };

  const raw = [...AI_BOOK_PART_1, ...AI_BOOK_PART_2];
  const chapters: Chapter[] = raw.map((ch, idx) => {
    const extra = PROSE_CONTINUATIONS[ch.id] ?? [];
    const mergedContent =
      extra.length > 0
        ? { type: 'doc', content: [...(ch.content.content ?? []), ...extra] }
        : ch.content;
    const metrics = countTextMetrics(mergedContent);
    return {
      id: ch.id,
      bookId: AI_APOCALYPSE_BOOK_ID,
      label: ch.label,
      title: ch.title,
      section: ch.section,
      status: ch.status,
      order: idx,
      content: mergedContent,
      wordCount: metrics.words,
      charCount: metrics.chars,
      pageBreakCount: metrics.pageBreaks,
      createdAt: now - (raw.length - idx) * 60000,
      updatedAt: now,
    };
  });

  const notes: BookNote[] = [
    {
      id: 'ai_note_thesis',
      bookId: AI_APOCALYPSE_BOOK_ID,
      title: 'Core Thesis',
      category: 'plot',
      body: 'When the cost of producing answers collapses to near zero, the value of judgment, taste, accountability, context, and extraordinary questions skyrockets.',
      createdAt: now - 4000,
      updatedAt: now,
    },
    {
      id: 'ai_note_centaur',
      bookId: AI_APOCALYPSE_BOOK_ID,
      title: 'Centaur Model (Kasparov)',
      category: 'research',
      body: 'Freestyle chess insight: human-machine teams with disciplined workflow beat both unassisted grandmasters and raw supercomputers.',
      createdAt: now - 3000,
      updatedAt: now,
    },
    {
      id: 'ai_note_stoics',
      bookId: AI_APOCALYPSE_BOOK_ID,
      title: 'Philosophical Anchors',
      category: 'research',
      body: 'Heraclitus (flux), Seneca (imagination vs reality), Marcus Aurelius (control of mind), Epictetus (agency & few wants), Lao Tzu (wisdom & enough), Simone Weil (attention), Hannah Arendt (thought & action).',
      createdAt: now - 2000,
      updatedAt: now,
    },
  ];

  return { book, chapters, notes };
}
